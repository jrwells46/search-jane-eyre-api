// oxlint-disable no-console

import bcrypt from 'bcrypt';
import { prisma } from '../src/lib/prisma';

const main = async () => {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;

  if (!username) {
    throw new Error('ADMIN_USERNAME is not defined in environment variables');
  }

  if (!password) {
    throw new Error('ADMIN_PASSWORD is not defined in environment variables');
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const admin = await prisma.user.upsert({
    where: { username },
    update: {},
    create: {
      username,
      passwordHash,
    },
  });

  console.log('Seeded admin user', admin);
};

try {
  await main();
} finally {
  await prisma.$disconnect();
}
