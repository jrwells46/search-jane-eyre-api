import CustomNotFoundError from '../errors/custom-not-found-error';
import { Prisma } from '../../generated/prisma/client';
import { paragraphRepository } from '../repositories/paragraph.repository';
import { prisma } from '../lib/prisma';

export const paragraphService = {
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
