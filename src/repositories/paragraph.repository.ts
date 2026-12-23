import type { DbClient } from '../types/prisma';
import { prisma } from '../lib/prisma';

export const paragraphRepository = {
  async getCount(chapterId: string, db: DbClient = prisma) {
    return await db.paragraph.count({ where: { chapterId } });
  },

  async create(
    paragraphData: {
      chapterId: string;
      index: number;
      text: string;
      wordCount: number;
      isVerse: boolean;
    },
    db: DbClient = prisma,
  ) {
    return await db.paragraph.create({
      data: {
        chapterId: paragraphData.chapterId,
        index: paragraphData.index,
        wordCount: paragraphData.wordCount,
        isVerse: paragraphData.isVerse,
        paragraphTokens: {
          create: {
            index: 0,
            text: paragraphData.text,
          },
        },
      },
      include: {
        paragraphTokens: true,
      },
    });
  },

  async delete(chapterId: string, id: string, db: DbClient = prisma) {
    return await db.paragraph.delete({ where: { id, chapterId } });
  },

  async shiftByIndex(chapterId: string, index: number, db: DbClient = prisma) {
    await db.paragraph.updateMany({
      where: {
        chapterId,
        index: { gt: index },
      },
      data: { index: { decrement: 1 } },
    });
  },
};
