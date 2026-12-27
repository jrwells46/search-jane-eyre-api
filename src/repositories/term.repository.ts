import type { DbClient } from '../types/prisma';
import { prisma } from '../lib/prisma';

export const termRepository = {
  async countByCategoryId(categoryId: string | null, db: DbClient = prisma) {
    return await db.term.count({
      where: { categoryId: categoryId ?? undefined },
    });
  },
};
