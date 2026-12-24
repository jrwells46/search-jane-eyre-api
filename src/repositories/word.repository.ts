import type { DbClient } from '../types/prisma';
import { prisma } from '../lib/prisma';

export const wordRepository = {
  async getAllText(db: DbClient = prisma) {
    return await db.word.findMany({ select: { text: true } });
  },

  async insert(words: string[], db: DbClient = prisma) {
    return await db.word.createManyAndReturn({
      data: words.map((word) => ({ text: word })),
    });
  },
};
