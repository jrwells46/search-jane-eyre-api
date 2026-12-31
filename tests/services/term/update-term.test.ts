import CustomBadRequestError from '../../../src/errors/custom-bad-request.error';
import CustomNotFoundError from '../../../src/errors/custom-not-found-error';
import { Prisma } from '../../../generated/prisma/client';
import mockUpdatedTerm from '../../fixtures/query-results/term/update';
import { prisma } from '../../../src/lib/prisma';
import { termService } from '../../../src/services/term.service';

jest.mock('../../../src/lib/prisma', () => ({
  prisma: {
    category: {
      count: jest.fn(),
    },
    term: {
      update: jest.fn(),
    },
    $transaction: jest.fn(),
  },
}));

const prismaMock = jest.mocked(prisma);

beforeEach(() => jest.clearAllMocks());

describe('updateTerm', () => {
  test('term successfully updated', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.category.count.mockResolvedValue(0);
    prismaMock.term.update.mockResolvedValue(mockUpdatedTerm);

    const result = await termService.updateTerm(
      '00000000-0000-0000-0000-000000000000',
      '11111111-1111-4111-8111-111111111111',
    );

    expect(result).toEqual(mockUpdatedTerm);
    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.category.count).toHaveBeenCalledWith({
      where: { parentId: '11111111-1111-4111-8111-111111111111' },
    });
    expect(prismaMock.term.update).toHaveBeenCalledWith({
      where: { id: '00000000-0000-0000-0000-000000000000' },
      data: { categoryId: '11111111-1111-4111-8111-111111111111' },
    });
  });

  test('term does not exist', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.category.count.mockResolvedValue(0);
    prismaMock.term.update.mockImplementation(() => {
      throw new Prisma.PrismaClientKnownRequestError(
        'Invalid `prisma.category.update()` invocation',
        { code: 'P2025', clientVersion: '7.10.1' },
      );
    });

    await expect(
      termService.updateTerm(
        '00000000-0000-0000-0000-000000000000',
        '11111111-1111-4111-8111-111111111111',
      ),
    ).rejects.toThrow(CustomNotFoundError);

    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.category.count).toHaveBeenCalledWith({
      where: { parentId: '11111111-1111-4111-8111-111111111111' },
    });
    expect(prismaMock.term.update).toHaveBeenCalledWith({
      where: { id: '00000000-0000-0000-0000-000000000000' },
      data: { categoryId: '11111111-1111-4111-8111-111111111111' },
    });
  });

  test('category does not exist', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.category.count.mockResolvedValue(0);
    prismaMock.term.update.mockImplementation(() => {
      throw new Prisma.PrismaClientKnownRequestError(
        'Invalid `prisma.category.update()` invocation',
        { code: 'P2003', clientVersion: '7.10.1' },
      );
    });

    await expect(
      termService.updateTerm(
        '00000000-0000-0000-0000-000000000000',
        '11111111-1111-4111-8111-111111111111',
      ),
    ).rejects.toThrow(CustomNotFoundError);

    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.category.count).toHaveBeenCalledWith({
      where: { parentId: '11111111-1111-4111-8111-111111111111' },
    });
    expect(prismaMock.term.update).toHaveBeenCalledWith({
      where: { id: '00000000-0000-0000-0000-000000000000' },
      data: { categoryId: '11111111-1111-4111-8111-111111111111' },
    });
  });

  test('category has child categories associated to it', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.category.count.mockResolvedValue(1);

    await expect(
      termService.updateTerm(
        '00000000-0000-0000-0000-000000000000',
        '11111111-1111-4111-8111-111111111111',
      ),
    ).rejects.toThrow(CustomBadRequestError);

    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.category.count).toHaveBeenCalledWith({
      where: { parentId: '11111111-1111-4111-8111-111111111111' },
    });
    expect(prismaMock.term.update).not.toHaveBeenCalledWith();
  });

  test('term with same categoryId and text already exists', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.category.count.mockResolvedValue(0);
    prismaMock.term.update.mockImplementation(() => {
      throw new Prisma.PrismaClientKnownRequestError(
        'Invalid `prisma.category.update()` invocation',
        { code: 'P2002', clientVersion: '7.10.1' },
      );
    });

    await expect(
      termService.updateTerm(
        '00000000-0000-0000-0000-000000000000',
        '11111111-1111-4111-8111-111111111111',
      ),
    ).rejects.toThrow(CustomBadRequestError);

    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.category.count).toHaveBeenCalledWith({
      where: { parentId: '11111111-1111-4111-8111-111111111111' },
    });
    expect(prismaMock.term.update).toHaveBeenCalledWith({
      where: { id: '00000000-0000-0000-0000-000000000000' },
      data: { categoryId: '11111111-1111-4111-8111-111111111111' },
    });
  });
});
