import CustomUnauthorizedError from '../../src/errors/custom-unauthorized-error';
import { authService } from '../../src/services/auth.service';
import { prisma } from '../../src/lib/prisma';
import type { userModel } from '../../generated/prisma/models';

jest.mock('../../src/lib/prisma', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
    },
  },
}));

const prismaMock = jest.mocked(prisma);

describe('auth service', () => {
  describe('authenticateUser', () => {
    const mockUser = {
      id: '00000000-0000-0000-0000-000000000001',
      username: 'username',
      passwordHash:
        '$2b$10$vOmwgIKBgXu1bQ/HMG2lHu8S357S/Oi3SAX2rb1YBlw0mW3NoSfl6',
    };

    test('generates token upon receiving valid credentials', async () => {
      prismaMock.user.findUnique.mockResolvedValue(mockUser as userModel);

      const result = await authService.authenticateUser('username', 'password');

      expect(result).toHaveProperty('token');
      // Must have header, payload, signature
      expect(result.token.split('.').length).toBe(3);
      expect(prismaMock.user.findUnique).toHaveBeenCalledWith({
        where: { username: 'username' },
      });
    });

    test('throws unauthorized error when username does not exist', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);

      await expect(
        authService.authenticateUser('unknown', 'password'),
      ).rejects.toThrow(CustomUnauthorizedError);

      expect(prismaMock.user.findUnique).toHaveBeenCalledWith({
        where: { username: 'username' },
      });
    });

    test('throws unauthorized error when password is incorrect', async () => {
      prismaMock.user.findUnique.mockResolvedValue(mockUser as userModel);

      await expect(
        authService.authenticateUser('unknown', 'badpassword'),
      ).rejects.toThrow(CustomUnauthorizedError);

      expect(prismaMock.user.findUnique).toHaveBeenCalledWith({
        where: { username: 'username' },
      });
    });
  });
});
