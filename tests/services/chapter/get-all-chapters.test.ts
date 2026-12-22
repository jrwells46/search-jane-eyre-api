import { chapterService } from '../../../src/services/chapter.service';
import mockChapters from '../../fixtures/query-results/chapter/get-all';
import { prisma } from '../../../src/lib/prisma';

jest.mock('../../../src/lib/prisma', () => ({
  prisma: {
    chapter: {
      findMany: jest.fn(),
    },
  },
}));

const prismaMock = jest.mocked(prisma);

beforeEach(() => jest.clearAllMocks());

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
