import type { DbClient } from '../types/prisma';
import { prisma } from '../lib/prisma';

export const paragraphRepository = {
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
