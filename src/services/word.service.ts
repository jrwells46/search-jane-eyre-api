import type { GenerateWordsDto } from '../dtos/word.dto';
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

export const wordService = {
  async generateWords(batch: number): Promise<GenerateWordsDto> {
    return await prisma.$transaction(async (tx) => {
      const paragraphTokens = await paragraphTokenRepository.getAllText(tx);

      const allWords = paragraphTokens
        .map((paragraphToken) => paragraphToken.text)
        .map((paragraph) => paragraph.toUpperCase())
        // Preserve words containing punctuation defined in .env variable
        .map((paragraph) => preservePunctuation(paragraph))
        // Preserve apostrophes between two "word characters"
        .map((paragraph) =>
          paragraph.replaceAll(/\b’\b/gu, APOSTROPHE_PLACEHOLDER),
        )
        // Preserve words "censored" by two consecutive em-dashes
        .map((paragraph) => paragraph.replaceAll('——', '__'))
        // Remove all non-preserved punctuation (besides hyphens and em-dashes)
        .map((paragraph) => paragraph.replaceAll(/[^\w\p{L}\s£&—-]/gu, ''))
        // Remove delimiter characters from beginning and end
        .map((paragraph) => paragraph.replaceAll(/^—|—$/gu, '').trim())
        // Restore placeholders with original punctuation
        .map((paragraph) => paragraph.replaceAll(APOSTROPHE_PLACEHOLDER, '’'))
        .map((paragraph) => paragraph.replaceAll(PERIOD_PLACEHOLDER, '.'))
        // Split paragraphs into words by whitespace and em-dash delimiters
        .flatMap((paragraph) => paragraph.split(/[\s—]/u))
        // Restore double underscore placeholders back to double em-dashes
        .map((word) => word.replace('__', '——'));

      const existingWords = await wordRepository.getAllText(tx);

      const existingWordList = new Set(existingWords.map((word) => word.text));

      const wordsToInsert = [...new Set(allWords)]
        .filter(Boolean)
        .filter((word) => !existingWordList.has(word))
        .toSorted()
        .slice(0, batch);

      if (wordsToInsert.length === 0) {
        return [];
      }

      return await wordRepository.insert(wordsToInsert, tx);
    });
  },
};
