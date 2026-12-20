import type {
  CreateChapterDto,
  GetAllChaptersDto,
  GetChapterDto,
} from '../dtos/chapter.dto';
import CustomNotFoundError from '../errors/custom-not-found-error';
import { chapterRepository } from '../repositories/chapter.repository';

const getWordCount = (paragraphText: string) =>
  paragraphText
    .trim()
    .replaceAll(/[^a-zA-Z0-9 —]/gu, '')
    .replaceAll(/——/gu, '__')
    .replace(/—$/u, '')
    .split(/[ —]/u).length;

export const chapterService = {
  async getAllChapters(): Promise<GetAllChaptersDto> {
    return await chapterRepository.getAll();
  },

  async getChapterById(id: string): Promise<GetChapterDto> {
    const normalizedParagraphs =
      await chapterRepository.getNormalizedParagraphsById(id);

    if (normalizedParagraphs.length === 0) {
      throw new CustomNotFoundError(`Chapter with id ${id} not found`);
    }

    return {
      id: normalizedParagraphs[0].chapterId,
      index: normalizedParagraphs[0].chapterIndex,
      title: normalizedParagraphs[0].chapterTitle,
      createdAt: normalizedParagraphs[0].chapterCreatedAt,
      paragraphs: normalizedParagraphs.map((normalizedParagraph) => ({
        id: normalizedParagraph.paragraphId,
        text: normalizedParagraph.paragraphText,
      })),
    };
  },

  async createChapter(title: string, text: string): Promise<CreateChapterDto> {
    const paragraphs = text
      .split('\n')
      .filter((paragraph) => paragraph.length)
      .map((paragraph) => ({
        text: paragraph.trim(),
        wordCount: getWordCount(paragraph),
        isVerse: paragraph.at(0) === ' ',
      }));

    return await chapterRepository.create(title, paragraphs);
  },
};
