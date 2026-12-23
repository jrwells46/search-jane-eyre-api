import type { CreateParagraphDto } from '../dtos/paragraph.dto.js';
import CustomNotFoundError from '../errors/custom-not-found-error';
import { Prisma } from '../../generated/prisma/client';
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
