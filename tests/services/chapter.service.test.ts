import CustomNotFoundError from '../../src/errors/custom-not-found-error';
import type { chapterModel } from '../../generated/prisma/models';
import { chapterService } from '../../src/services/chapter.service';
import { prisma } from '../../src/lib/prisma';

jest.mock('../../src/lib/prisma', () => ({
  prisma: {
    chapter: {
      findMany: jest.fn(),
    },
    $queryRaw: jest.fn(),
  },
}));

const prismaMock = jest.mocked(prisma);

describe('chapter service', () => {
  describe('getAllChapters', () => {
    const mockChapters = [
      {
        id: '00000000-0000-0000-0000-000000000001',
        index: 0,
        title: 'Chapter One',
      },
      {
        id: '00000000-0000-0000-0000-000000000002',
        index: 1,
        title: 'Chapter Two',
      },
    ];

    test('returns list of all chapters', async () => {
      prismaMock.chapter.findMany.mockResolvedValue(
        mockChapters as chapterModel[],
      );

      const result = await chapterService.getAllChapters();

      expect(result).toBe(mockChapters);
      expect(prismaMock.chapter.findMany).toHaveBeenCalledWith({
        orderBy: {
          index: 'asc',
        },
      });
    });
  });

  describe('getChapterById', () => {
    const chapterCreatedAt = new Date();
    const mockNormalizedParagraphs = [
      {
        chapterId: '00000000-0000-0000-0000-000000000001',
        chapterIndex: 0,
        chapterTitle: 'Chapter One',
        chapterCreatedAt,
        paragraphId: '00000000-0000-0000-0000-000000000101',
        paragraphText: 'Call me Ismael',
      },
      {
        chapterId: '00000000-0000-0000-0000-000000000001',
        chapterIndex: 0,
        chapterTitle: 'Chapter One',
        chapterCreatedAt,
        paragraphId: '00000000-0000-0000-0000-000000000102',
        paragraphText: 'Some years ago - never mind how long precisely...',
      },
    ];

    test('chapter with ID successfully returned', async () => {
      prismaMock.$queryRaw.mockResolvedValue(mockNormalizedParagraphs);

      const result = await chapterService.getChapterById(
        '00000000-0000-0000-0000-000000000001',
      );

      expect(result).toEqual({
        id: mockNormalizedParagraphs[0].chapterId,
        index: mockNormalizedParagraphs[0].chapterIndex,
        title: mockNormalizedParagraphs[0].chapterTitle,
        createdAt: mockNormalizedParagraphs[0].chapterCreatedAt,
        paragraphs: [
          {
            id: mockNormalizedParagraphs[0].paragraphId,
            text: mockNormalizedParagraphs[0].paragraphText,
          },
          {
            id: mockNormalizedParagraphs[1].paragraphId,
            text: mockNormalizedParagraphs[1].paragraphText,
          },
        ],
      });
      expect(prismaMock.$queryRaw).toHaveBeenCalled();
    });

    test('chapter with ID does not exist', async () => {
      prismaMock.$queryRaw.mockResolvedValue([]);

      await expect(
        chapterService.getChapterById('00000000-0000-0000-0000-000000000002'),
      ).rejects.toThrow(CustomNotFoundError);

      expect(prismaMock.$queryRaw).toHaveBeenCalled();
    });
  });
});
