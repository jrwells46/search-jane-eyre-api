import CustomUnauthorizedError from '../../../src/errors/custom-unauthorized-error';
import { authService } from '../../../src/services/auth.service';
import mockUser from '../../fixtures/query-results/user/get-by-username';
import { prisma } from '../../../src/lib/prisma';

jest.mock('../../../src/lib/prisma', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
    },
  },
}));

const prismaMock = jest.mocked(prisma);

describe('authenticateUser', () => {
  test('generates token upon receiving valid credentials', async () => {
    prismaMock.user.findUnique.mockResolvedValue(mockUser);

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
    prismaMock.user.findUnique.mockResolvedValue(mockUser);

    await expect(
      authService.authenticateUser('unknown', 'badpassword'),
    ).rejects.toThrow(CustomUnauthorizedError);

    expect(prismaMock.user.findUnique).toHaveBeenCalledWith({
      where: { username: 'username' },
    });
  });
});
