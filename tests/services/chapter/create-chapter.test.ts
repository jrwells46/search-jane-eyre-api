import { chapterService } from '../../../src/services/chapter.service';
import mockChapterText from '../../fixtures/jane-eyre-chapter-i';
import mockCreatedChapter from '../../fixtures/dtos/chapter/create-chapter-dto';
import { prisma } from '../../../src/lib/prisma';

jest.mock('../../../src/lib/prisma', () => ({
  prisma: {
    chapter: {
      count: jest.fn(),
      create: jest.fn(),
    },
    $transaction: jest.fn(),
  },
}));

const prismaMock = jest.mocked(prisma);

beforeEach(() => jest.clearAllMocks());

describe('createChapter', () => {
  test('chapter with ID successfully returned', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.chapter.count.mockResolvedValue(0);
    prismaMock.chapter.create.mockResolvedValue(mockCreatedChapter);

    const result = await chapterService.createChapter(
      'CHAPTER I',
      mockChapterText,
    );

    expect(result).toEqual(mockCreatedChapter);
    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.chapter.count).toHaveBeenCalledWith();
    expect(prismaMock.chapter.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          title: 'CHAPTER I',
          index: 0,
        }),
      }),
    );
  });

  test('wordCount is set correctly', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));

    await chapterService.createChapter('CHAPTER I', mockChapterText);

    expect(prismaMock.chapter.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          paragraphs: {
            create: mockCreatedChapter.paragraphs.map((paragraph) =>
              expect.objectContaining({ wordCount: paragraph.wordCount }),
            ),
          },
        }),
      }),
    );
  });

  test('isVerse boolean is set correctly', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));

    await chapterService.createChapter('CHAPTER I', mockChapterText);

    expect(prismaMock.chapter.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          paragraphs: {
            create: mockCreatedChapter.paragraphs.map((paragraph) =>
              expect.objectContaining({ isVerse: paragraph.isVerse }),
            ),
          },
        }),
      }),
    );
  });
});
