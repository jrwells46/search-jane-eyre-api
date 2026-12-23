import CustomBadRequestError from '../../../src/errors/custom-bad-request.error';
import CustomNotFoundError from '../../../src/errors/custom-not-found-error';
import { Prisma } from '../../../generated/prisma/client';
import { chapterService } from '../../../src/services/chapter.service';
import mockChapter from '../../fixtures/query-results/chapter/delete';
import { prisma } from '../../../src/lib/prisma';

jest.mock('../../../src/lib/prisma', () => ({
  prisma: {
    chapter: {
      delete: jest.fn(),
      updateMany: jest.fn(),
    },
    $transaction: jest.fn(),
  },
}));

const prismaMock = jest.mocked(prisma);

beforeEach(() => jest.clearAllMocks());

describe('getChapterById', () => {
  test('chapter with ID successfully deleted and subsequent chapters shifted', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.chapter.delete.mockResolvedValue(mockChapter);
    prismaMock.chapter.updateMany.mockResolvedValue({ count: 2 });

    await chapterService.deleteChapter('00000000-0000-0000-0000-000000000000');

    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.chapter.delete).toHaveBeenCalledWith({
      where: { id: '00000000-0000-0000-0000-000000000000' },
    });
    expect(prismaMock.chapter.updateMany).toHaveBeenCalledWith({
      where: { index: { gt: 0 } },
      data: { index: { decrement: 1 } },
    });
  });

  test('chapter with ID does not exist', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.chapter.delete.mockImplementation(() => {
      throw new Prisma.PrismaClientKnownRequestError(
        'Invalid `prisma.chapter.delete()` invocation',
        { code: 'P2025', clientVersion: '7.10.1' },
      );
    });

    await expect(
      chapterService.deleteChapter('00000000-0000-0000-0000-000000000000'),
    ).rejects.toThrow(CustomNotFoundError);

    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.chapter.delete).toHaveBeenCalledWith({
      where: { id: '00000000-0000-0000-0000-000000000000' },
    });
    expect(prismaMock.chapter.updateMany).not.toHaveBeenCalled();
  });

  test('chapter must not have child paragraphs', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.chapter.delete.mockImplementation(() => {
      throw new Prisma.PrismaClientKnownRequestError(
        'Invalid `prisma.chapter.delete()` invocation',
        { code: 'P2003', clientVersion: '7.10.1' },
      );
    });

    await expect(
      chapterService.deleteChapter('00000000-0000-0000-0000-000000000000'),
    ).rejects.toThrow(CustomBadRequestError);

    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.chapter.delete).toHaveBeenCalledWith({
      where: { id: '00000000-0000-0000-0000-000000000000' },
    });
    expect(prismaMock.chapter.updateMany).not.toHaveBeenCalled();
  });
});
