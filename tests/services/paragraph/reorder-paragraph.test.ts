import CustomBadRequestError from '../../../src/errors/custom-bad-request.error';
import CustomNotFoundError from '../../../src/errors/custom-not-found-error';
import { Direction } from '../../../src/enums/paragraph.enums';
import mockParagraphs from '../../fixtures/query-results/paragraph/get-adjacent';
import mockReorderedParagraphs from '../../fixtures/query-results/paragraph/reorder';
import { paragraphService } from '../../../src/services/paragraph.service';
import { prisma } from '../../../src/lib/prisma';

jest.mock('../../../src/lib/prisma', () => ({
  prisma: {
    paragraph: {
      findMany: jest.fn(),
    },
    $queryRaw: jest.fn(),
    $transaction: jest.fn(),
  },
}));

const prismaMock = jest.mocked(prisma);

beforeEach(() => jest.clearAllMocks());

describe('reorderParagraph', () => {
  test('paragraph successfully reordered UP', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.paragraph.findMany.mockResolvedValue(mockParagraphs);
    prismaMock.$queryRaw.mockResolvedValue(mockReorderedParagraphs);

    const result = await paragraphService.reorderParagraph(
      '00000000-0000-0000-0000-000000000000',
      '00000000-0000-0000-0000-000000000002',
      Direction.Up,
    );

    expect(result).toEqual(mockReorderedParagraphs);
    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.paragraph.findMany).toHaveBeenCalledWith({
      take: -2,
      where: { chapterId: '00000000-0000-0000-0000-000000000000' },
      cursor: { id: '00000000-0000-0000-0000-000000000002' },
      select: { id: true },
      orderBy: [{ index: 'asc' }, { id: 'asc' }],
    });
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
  });

  test('paragraph successfully reordered DOWN', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.paragraph.findMany.mockResolvedValue(mockParagraphs);
    prismaMock.$queryRaw.mockResolvedValue(mockReorderedParagraphs);

    const result = await paragraphService.reorderParagraph(
      '00000000-0000-0000-0000-000000000000',
      '00000000-0000-0000-0000-000000000001',
      Direction.Down,
    );

    expect(result).toEqual(mockReorderedParagraphs);
    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.paragraph.findMany).toHaveBeenCalledWith({
      take: 2,
      where: { chapterId: '00000000-0000-0000-0000-000000000000' },
      cursor: { id: '00000000-0000-0000-0000-000000000001' },
      select: { id: true },
      orderBy: [{ index: 'asc' }, { id: 'asc' }],
    });
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
  });

  test('attempt to reorder first paragraph UP', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.paragraph.findMany.mockResolvedValue(mockParagraphs.slice(0, 1));

    await expect(
      paragraphService.reorderParagraph(
        '00000000-0000-0000-0000-000000000000',
        '00000000-0000-0000-0000-000000000001',
        Direction.Up,
      ),
    ).rejects.toThrow(CustomBadRequestError);

    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.paragraph.findMany).toHaveBeenCalledWith({
      take: -2,
      where: { chapterId: '00000000-0000-0000-0000-000000000000' },
      cursor: { id: '00000000-0000-0000-0000-000000000001' },
      select: { id: true },
      orderBy: [{ index: 'asc' }, { id: 'asc' }],
    });
    expect(prismaMock.$queryRaw).not.toHaveBeenCalled();
  });

  test('attempt to reorder last paragraph DOWN', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.paragraph.findMany.mockResolvedValue(mockParagraphs.slice(-1));

    await expect(
      paragraphService.reorderParagraph(
        '00000000-0000-0000-0000-000000000000',
        '00000000-0000-0000-0000-000000000002',
        Direction.Down,
      ),
    ).rejects.toThrow(CustomBadRequestError);

    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.paragraph.findMany).toHaveBeenCalledWith({
      take: 2,
      where: { chapterId: '00000000-0000-0000-0000-000000000000' },
      cursor: { id: '00000000-0000-0000-0000-000000000002' },
      select: { id: true },
      orderBy: [{ index: 'asc' }, { id: 'asc' }],
    });
    expect(prismaMock.$queryRaw).not.toHaveBeenCalled();
  });

  test('paragraph with ID and chapter ID does not exist', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.paragraph.findMany.mockResolvedValue([]);

    await expect(
      paragraphService.reorderParagraph(
        '00000000-0000-0000-0000-000000000000',
        '00000000-0000-0000-0000-000000000000',
        Direction.Up,
      ),
    ).rejects.toThrow(CustomNotFoundError);

    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.paragraph.findMany).toHaveBeenCalledWith({
      take: -2,
      where: { chapterId: '00000000-0000-0000-0000-000000000000' },
      cursor: { id: '00000000-0000-0000-0000-000000000000' },
      select: { id: true },
      orderBy: [{ index: 'asc' }, { id: 'asc' }],
    });
    expect(prismaMock.$queryRaw).not.toHaveBeenCalled();
  });
});
