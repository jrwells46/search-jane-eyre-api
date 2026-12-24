import type { DbClient } from '../types/prisma';
import { prisma } from '../lib/prisma';

export const paragraphTokenRepository = {
  async getAllText(db: DbClient = prisma) {
    return await db.paragraphToken.findMany({ select: { text: true } });
  },
};
