import CustomBadRequestError from '../../../src/errors/custom-bad-request.error';
import CustomNotFoundError from '../../../src/errors/custom-not-found-error';
import { Direction } from '../../../src/enums/chapter.enums';
import { chapterService } from '../../../src/services/chapter.service';
import mockChapters from '../../fixtures/dtos/chapter/get-chapters-dto';
import mockReorderedChapters from '../../fixtures/dtos/chapter/reorder-chapter-dto';
import { prisma } from '../../../src/lib/prisma';

jest.mock('../../../src/lib/prisma', () => ({
  prisma: {
    chapter: {
      findMany: jest.fn(),
    },
    $queryRaw: jest.fn(),
    $transaction: jest.fn(),
  },
}));

const prismaMock = jest.mocked(prisma);

beforeEach(() => jest.clearAllMocks());

describe('reorderChapter', () => {
  test('chapter successfully reordered UP', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.chapter.findMany.mockResolvedValue(mockChapters);
    prismaMock.$queryRaw.mockResolvedValue(mockReorderedChapters);

    const result = await chapterService.reorderChapter(
      '00000000-0000-0000-0000-000000000002',
      Direction.Up,
    );

    expect(result).toEqual(mockReorderedChapters);
    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.chapter.findMany).toHaveBeenCalledWith({
      take: -2,
      cursor: { id: '00000000-0000-0000-0000-000000000002' },
      select: { id: true },
      orderBy: [{ index: 'asc' }, { id: 'asc' }],
    });
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
  });

  test('chapter successfully reordered DOWN', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.chapter.findMany.mockResolvedValue(mockChapters);
    prismaMock.$queryRaw.mockResolvedValue(mockReorderedChapters);

    const result = await chapterService.reorderChapter(
      '00000000-0000-0000-0000-000000000001',
      Direction.Down,
    );

    expect(result).toEqual(mockReorderedChapters);
    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.chapter.findMany).toHaveBeenCalledWith({
      take: 2,
      cursor: { id: '00000000-0000-0000-0000-000000000001' },
      select: { id: true },
      orderBy: [{ index: 'asc' }, { id: 'asc' }],
    });
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
  });

  test('attempt to reorder first chapter UP', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.chapter.findMany.mockResolvedValue(mockChapters.slice(0, 1));

    await expect(
      chapterService.reorderChapter(
        '00000000-0000-0000-0000-000000000001',
        Direction.Up,
      ),
    ).rejects.toThrow(CustomBadRequestError);

    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.chapter.findMany).toHaveBeenCalledWith({
      take: -2,
      cursor: { id: '00000000-0000-0000-0000-000000000001' },
      select: { id: true },
      orderBy: [{ index: 'asc' }, { id: 'asc' }],
    });
    expect(prismaMock.$queryRaw).not.toHaveBeenCalled();
  });

  test('attempt to reorder last chapter DOWN', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.chapter.findMany.mockResolvedValue(mockChapters.slice(1));

    await expect(
      chapterService.reorderChapter(
        '00000000-0000-0000-0000-000000000002',
        Direction.Down,
      ),
    ).rejects.toThrow(CustomBadRequestError);

    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.chapter.findMany).toHaveBeenCalledWith({
      take: 2,
      cursor: { id: '00000000-0000-0000-0000-000000000002' },
      select: { id: true },
      orderBy: [{ index: 'asc' }, { id: 'asc' }],
    });
    expect(prismaMock.$queryRaw).not.toHaveBeenCalled();
  });

  test('chapter with ID does not exist', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.chapter.findMany.mockResolvedValue([]);

    await expect(
      chapterService.reorderChapter(
        '00000000-0000-0000-0000-000000000000',
        Direction.Up,
      ),
    ).rejects.toThrow(CustomNotFoundError);

    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.chapter.findMany).toHaveBeenCalledWith({
      take: -2,
      cursor: { id: '00000000-0000-0000-0000-000000000000' },
      select: { id: true },
      orderBy: [{ index: 'asc' }, { id: 'asc' }],
    });
    expect(prismaMock.$queryRaw).not.toHaveBeenCalled();
  });
});
