import type {
  GenerateWordsDto,
  PruneWordsDto,
  SearchWordsDto,
  UpdateWordDto,
} from '../dtos/word.dto';
import CustomNotFoundError from '../errors/custom-not-found-error';
import type { DbClient } from '../types/prisma';
import { Prisma } from '../../generated/prisma/client';
import type { WordStatus } from '../../generated/prisma/enums';
import { paragraphTokenRepository } from '../repositories/paragraph-token.repository';
import { prisma } from '../lib/prisma';
import { wordRepository } from '../repositories/word.repository';

const APOSTROPHE_PLACEHOLDER = '_APOSTROPHE_';
const PERIOD_PLACEHOLDER = '_PERIOD_';

const preservedPunctuationWords = process.env.PRESERVED_PUNCTUATION_WORDS;

if (!preservedPunctuationWords) {
  throw new Error(
    'PRESERVED_PUNCTUATION_WORDS is not defined in environment variables',
  );
}

const preservePunctuation = (paragraph: string) => {
  let modifiedParagraph = paragraph;

  preservedPunctuationWords
    .split(',')
    .filter((word) => word.includes('’') || word.includes('.'))
    .forEach((word) => {
      const replacement = word
        .replaceAll('’', APOSTROPHE_PLACEHOLDER)
        .replaceAll('.', PERIOD_PLACEHOLDER);

      modifiedParagraph = modifiedParagraph.replaceAll(word, replacement);
    });

  return modifiedParagraph;
};

const getAllWordsFromParagraphTokens = async (db: DbClient) => {
  const paragraphTokens = await paragraphTokenRepository.getAllText(db);

  const words = paragraphTokens
    .map((paragraphToken) => paragraphToken.text)
    .map((paragraph) => paragraph.toUpperCase())
    // Preserve words containing punctuation defined in .env variable
    .map((paragraph) => preservePunctuation(paragraph))
    // Preserve apostrophes between two "word characters"
    .map((paragraph) => paragraph.replaceAll(/\b’\b/gu, APOSTROPHE_PLACEHOLDER))
    // Preserve words "censored" by two consecutive em-dashes
    .map((paragraph) => paragraph.replaceAll('——', '__'))
    // Remove most other non-preserved punctuation
    .map((paragraph) => paragraph.replaceAll(/[^\w\p{L}\s£&—-]/gu, ''))
    // Remove delimiter characters from beginning and end
    .map((paragraph) => paragraph.replaceAll(/^—|—$/gu, '').trim())
    // Restore placeholders with original punctuation
    .map((paragraph) => paragraph.replaceAll(APOSTROPHE_PLACEHOLDER, '’'))
    .map((paragraph) => paragraph.replaceAll(PERIOD_PLACEHOLDER, '.'))
    // Split paragraphs into words by whitespace and em-dash delimiters
    .flatMap((paragraph) => paragraph.split(/[\s—]/u))
    // Restore double underscore placeholders back to double em-dashes
    .map((word) => word.replace('__', '——'))
    .filter(Boolean);

  // Dedupe
  return [...new Set(words)];
};

const getExistingWordList = async (db: DbClient) => {
  const existingWords = await wordRepository.getAllText(db);

  return existingWords.map((word) => word.text);
};

const compare = (list: string[], against: string[], batch: number) => {
  const againstSet = new Set(against);

  return list
    .filter((word) => !againstSet.has(word))
    .toSorted()
    .slice(0, batch);
};

export const wordService = {
  async searchWords(
    query: string,
    batch: number,
    status: WordStatus | null,
  ): Promise<SearchWordsDto> {
    return await wordRepository.search(query, batch, status);
  },

  async generateWords(batch: number): Promise<GenerateWordsDto> {
    return await prisma.$transaction(async (tx) => {
      const wordsToInsert = compare(
        await getAllWordsFromParagraphTokens(tx),
        await getExistingWordList(tx),
        batch,
      );

      return wordsToInsert.length > 0
        ? await wordRepository.insert(wordsToInsert, tx)
        : [];
    });
  },

  async pruneWords(batch: number): Promise<PruneWordsDto> {
    return await prisma.$transaction(async (tx) => {
      const wordsToDelete = compare(
        await getExistingWordList(tx),
        await getAllWordsFromParagraphTokens(tx),
        batch,
      );

      return wordsToDelete.length > 0
        ? await wordRepository.delete(wordsToDelete, tx)
        : [];
    });
  },

  async updateWord(id: string, status: WordStatus): Promise<UpdateWordDto> {
    try {
      return await wordRepository.update(id, status);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new CustomNotFoundError(`Word with id ${id} not found`);
      }
      throw error;
    }
  },
};
