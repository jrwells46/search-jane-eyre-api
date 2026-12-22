import type { DbClient } from '../types/prisma';
import { prisma } from '../lib/prisma';

export const userRepository = {
  async getByUsername(username: string, db: DbClient = prisma) {
    return await db.user.findUnique({ where: { username } });
  },
};
