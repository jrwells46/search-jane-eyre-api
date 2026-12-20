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
