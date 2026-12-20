import CustomNotFoundError from '../../src/errors/custom-not-found-error';
import { chapterService } from '../../src/services/chapter.service';
import mockChapter from '../fixtures/dtos/chapter/get-chapter-dto';
import mockChapterText from '../fixtures/jane-eyre-chapter-i';
import mockChapters from '../fixtures/dtos/chapter/get-chapters-dto';
import mockCreatedChapter from '../fixtures/dtos/chapter/create-chapter-dto';
import mockNormalizedParagraphs from '../fixtures/custom-queries/chapter/normalized-paragraphs';
import { prisma } from '../../src/lib/prisma';

jest.mock('../../src/lib/prisma', () => ({
  prisma: {
    chapter: {
      count: jest.fn(),
      create: jest.fn(),
      findMany: jest.fn(),
    },
    $queryRaw: jest.fn(),
    $transaction: jest.fn(),
  },
}));

const prismaMock = jest.mocked(prisma);

describe('chapter service', () => {
  describe('getAllChapters', () => {
    test('returns list of all chapters', async () => {
      prismaMock.chapter.findMany.mockResolvedValue(mockChapters);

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
    test('chapter with ID successfully returned', async () => {
      prismaMock.$queryRaw.mockResolvedValue(mockNormalizedParagraphs);

      const result = await chapterService.getChapterById(
        '00000000-0000-0000-0000-000000000001',
      );

      expect(result).toEqual(mockChapter);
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

  describe('createChapter', () => {
    test('chapter with ID successfully returned', async () => {
      prismaMock.$transaction.mockResolvedValue(mockCreatedChapter);

      const result = await chapterService.createChapter(
        'CHAPTER I',
        mockChapterText,
      );

      expect(result).toEqual(mockCreatedChapter);
      expect(prismaMock.$transaction).toHaveBeenCalled();
    });

    test('wordCount is set correctly', async () => {
      prismaMock.$transaction.mockImplementation((callback) =>
        callback(prismaMock),
      );

      await chapterService.createChapter('CHAPTER I', mockChapterText);

      const nestedParagraphs =
        prismaMock.chapter.create.mock.calls[0][0].data.paragraphs?.create;

      if (!Array.isArray(nestedParagraphs)) {
        throw new TypeError('Expected nested create to be an array');
      }

      expect(nestedParagraphs.map((paragraph) => paragraph.wordCount)).toEqual(
        mockCreatedChapter.paragraphs.map((paragraph) => paragraph.wordCount),
      );
    });

    test('isVerse boolean is set correctly', async () => {
      prismaMock.$transaction.mockImplementation((callback) =>
        callback(prismaMock),
      );

      await chapterService.createChapter('CHAPTER I', mockChapterText);

      const nestedParagraphs =
        prismaMock.chapter.create.mock.calls[0][0].data.paragraphs?.create;
      if (!Array.isArray(nestedParagraphs)) {
        throw new TypeError('Expected nested create to be an array');
      }

      expect(nestedParagraphs.map((paragraph) => paragraph.isVerse)).toEqual(
        mockCreatedChapter.paragraphs.map((paragraph) => paragraph.isVerse),
      );
    });
  });
});
