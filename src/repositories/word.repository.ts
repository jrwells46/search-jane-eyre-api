import type { DbClient } from '../types/prisma';
import { Prisma } from '../../generated/prisma/client';
import { prisma } from '../lib/prisma';
import type { wordModel } from '../../generated/prisma/models';

export const wordRepository = {
  async getAllText(db: DbClient = prisma) {
    return await db.word.findMany({ select: { text: true } });
  },

  async insert(words: string[], db: DbClient = prisma) {
    return await db.word.createManyAndReturn({
      data: words.map((word) => ({ text: word })),
    });
  },

  async delete(words: string[], db: DbClient = prisma) {
    return await db.$queryRaw<wordModel[]>`
      DELETE FROM word
      WHERE text IN (${Prisma.join(words)})
      RETURNING id, "text", "status", created_at;
    `;
  },
};
