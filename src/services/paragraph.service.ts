import type { CreateParagraphDto } from '../dtos/paragraph.dto.js';
import CustomBadRequestError from '../errors/custom-bad-request.error';
import CustomNotFoundError from '../errors/custom-not-found-error';
import { Direction } from '../enums/paragraph.enums';
import { Prisma } from '../../generated/prisma/client';
import type { ReorderParagraphDto } from '../dtos/paragraph.dto';
import { paragraphRepository } from '../repositories/paragraph.repository';
import { prisma } from '../lib/prisma';

export const paragraphService = {
  getWordCount(text: string) {
    return text
      .trim()
      .replaceAll(/[^a-zA-Z0-9 —]/gu, '')
      .replaceAll('——', '__')
      .replace(/—$/u, '')
      .split(/[ —]/u).length;
  },

  async createParagraph(
    chapterId: string,
    text: string,
    isVerse: boolean,
  ): Promise<CreateParagraphDto> {
    return await prisma.$transaction(async (tx) => {
      try {
        const paragraphData = {
          chapterId,
          index: await paragraphRepository.getCount(chapterId, tx),
          text,
          wordCount: this.getWordCount(text),
          isVerse,
        };

        return await paragraphRepository.create(paragraphData, tx);
      } catch (error) {
        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === 'P2003'
        ) {
          throw new CustomNotFoundError(
            `Chapter with id ${chapterId} not found`,
          );
        }
        throw error;
      }
    });
  },

  async reorderParagraph(
    chapterId: string,
    id: string,
    direction: Direction,
  ): Promise<ReorderParagraphDto> {
    return await prisma.$transaction(async (tx) => {
      const paragraphs = await paragraphRepository.getAdjacent(
        chapterId,
        id,
        direction,
        tx,
      );

      if (paragraphs.length === 0) {
        throw new CustomNotFoundError(
          `Paragraph with chapterId ${chapterId} and id ${id} not found`,
        );
      }

      if (paragraphs.length === 1 && direction === Direction.Up) {
        throw new CustomBadRequestError(
          'First paragraph in list cannot be reordered UP',
        );
      }

      if (paragraphs.length === 1 && direction === Direction.Down) {
        throw new CustomBadRequestError(
          'Last paragraph in list cannot be reordered DOWN',
        );
      }

      return await paragraphRepository.reorder(
        paragraphs[0].id,
        paragraphs[1].id,
        tx,
      );
    });
  },

  async deleteParagraph(chapterId: string, id: string): Promise<void> {
    await prisma.$transaction(async (tx) => {
      try {
        const paragraph = await paragraphRepository.delete(chapterId, id, tx);
        await paragraphRepository.shiftByIndex(chapterId, paragraph.index, tx);
      } catch (error) {
        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === 'P2025'
        ) {
          throw new CustomNotFoundError(
            `Paragraph with chapterId ${chapterId} and id ${id} not found`,
          );
        }
        throw error;
      }
    });
  },
};
