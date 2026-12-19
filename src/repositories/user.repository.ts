import { prisma } from '../lib/prisma';

export const userRepository = {
  async getByUsername(username: string) {
    return await prisma.user.findUnique({ where: { username } });
  },
};
