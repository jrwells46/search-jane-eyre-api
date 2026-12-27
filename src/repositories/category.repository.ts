import type { DbClient } from '../types/prisma';
import { prisma } from '../lib/prisma';

export const categoryRepository = {
  async countByParentId(parentId: string, db: DbClient = prisma) {
    return await db.category.count({ where: { parentId } });
  },

  async create(name: string, parentId: string | null, db: DbClient = prisma) {
    return await db.category.create({
      data: {
        name,
        parentId: parentId ?? undefined,
      },
    });
  },
};
