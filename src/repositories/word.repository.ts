import { Prisma, type WordStatus } from '../../generated/prisma/client';
import type { DbClient } from '../types/prisma';
import { prisma } from '../lib/prisma';
import type { wordModel } from '../../generated/prisma/models';

export const wordRepository = {
  async search(
    query: string,
    batch: number,
    status: WordStatus | null,
    db: DbClient = prisma,
  ) {
    return await db.word.findMany({
      take: batch,
      where: {
        text: { contains: query },
        ...(status && { status }),
      },
      orderBy: {
        text: 'asc',
      },
    });
  },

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

  async update(id: string, status: WordStatus, db: DbClient = prisma) {
    return await db.word.update({
      where: { id },
      data: { status },
    });
  },
};
