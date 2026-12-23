import type {
  CreateChapterDto,
  GetAllChaptersDto,
  GetChapterDto,
  ReorderChapterDto,
  UpdateChapterDto,
} from '../dtos/chapter.dto';
import CustomBadRequestError from '../errors/custom-bad-request.error';
import CustomNotFoundError from '../errors/custom-not-found-error';
import { Direction } from '../enums/chapter.enums';
import { Prisma } from '../../generated/prisma/client';
import { chapterRepository } from '../repositories/chapter.repository';
import { prisma } from '../lib/prisma';

const getWordCount = (paragraphText: string) =>
  paragraphText
    .trim()
    .replaceAll(/[^a-zA-Z0-9 —]/gu, '')
    .replaceAll('——', '__')
    .replace(/—$/u, '')
    .split(/[ —]/u).length;

export const chapterService = {
  async getAllChapters(): Promise<GetAllChaptersDto> {
    return await chapterRepository.getAll();
  },

  async getChapterById(id: string): Promise<GetChapterDto> {
    const normalizedParagraphs =
      await chapterRepository.getNormalizedParagraphs(id);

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

    return await prisma.$transaction(async (tx) => {
      const index = await chapterRepository.getCount(tx);
      return chapterRepository.create(title, index, paragraphs, tx);
    });
  },

  async updateChapter(id: string, title: string): Promise<UpdateChapterDto> {
    try {
      return await chapterRepository.update(id, title);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new CustomNotFoundError(`Chapter with id ${id} not found`);
      }
      throw error;
    }
  },

  async reorderChapter(
    id: string,
    direction: Direction,
  ): Promise<ReorderChapterDto> {
    return await prisma.$transaction(async (tx) => {
      const chapters = await chapterRepository.getAdjacent(id, direction, tx);

      if (chapters.length === 0) {
        throw new CustomNotFoundError(`Chapter with id ${id} not found`);
      }

      if (chapters.length === 1 && direction === Direction.Up) {
        throw new CustomBadRequestError(
          'First chapter in list cannot be reordered UP',
        );
      }

      if (chapters.length === 1 && direction === Direction.Down) {
        throw new CustomBadRequestError(
          'Last chapter in list cannot be reordered DOWN',
        );
      }

      return await chapterRepository.reorder(
        chapters[0].id,
        chapters[1].id,
        tx,
      );
    });
  },

  async deleteChapter(id: string): Promise<void> {
    await prisma.$transaction(async (tx) => {
      try {
        const chapter = await chapterRepository.delete(id, tx);
        await chapterRepository.shiftByIndex(chapter.index, tx);
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
          if (error.code === 'P2025') {
            throw new CustomNotFoundError(`Chapter with id ${id} not found`);
          }

          if (error.code === 'P2003') {
            throw new CustomBadRequestError(
              `Chapter with id ${id} still has underlying paragraphs`,
            );
          }
        }
        throw error;
      }
    });
  },
};
