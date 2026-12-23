import CustomNotFoundError from '../../../src/errors/custom-not-found-error';
import { chapterService } from '../../../src/services/chapter.service';
import mockChapter from '../../fixtures/dtos/chapter/get-chapter-by-id-dto';
import mockNormalizedParagraphs from '../../fixtures/query-results/chapter/get-normalized-paragraphs';
import { prisma } from '../../../src/lib/prisma';

jest.mock('../../../src/lib/prisma', () => ({
  prisma: {
    $queryRaw: jest.fn(),
  },
}));

const prismaMock = jest.mocked(prisma);

beforeEach(() => jest.clearAllMocks());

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
