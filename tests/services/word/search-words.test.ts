import { WordStatus } from '../../../generated/prisma/enums';
import { filterMockByIndex } from '../../helpers/filter-mock-by-index';
import mockSearchedWords from '../../fixtures/query-results/word/search';
import { prisma } from '../../../src/lib/prisma';
import { wordService } from '../../../src/services/word.service';

jest.mock('../../../src/lib/prisma', () => ({
  prisma: {
    word: {
      findMany: jest.fn(),
    },
  },
}));

const prismaMock = jest.mocked(prisma);

beforeEach(() => jest.clearAllMocks());

describe('searchWords', () => {
  test('empty search', async () => {
    prismaMock.word.findMany.mockResolvedValue(mockSearchedWords);

    const result = await wordService.searchWords('', 20, null);

    expect(result).toBe(mockSearchedWords);
    expect(prismaMock.word.findMany).toHaveBeenCalledWith({
      take: 20,
      where: { text: { contains: '' } },
      orderBy: { text: 'asc' },
    });
  });

  test('search with query', async () => {
    const mockWords = filterMockByIndex(mockSearchedWords)(1, 5);
    prismaMock.word.findMany.mockResolvedValue(mockWords);

    const result = await wordService.searchWords('AC', 20, null);

    expect(result).toBe(mockWords);
    expect(prismaMock.word.findMany).toHaveBeenCalledWith({
      take: 20,
      where: { text: { contains: 'AC' } },
      orderBy: { text: 'asc' },
    });
  });

  test('search with batch', async () => {
    const mockWords = filterMockByIndex(mockSearchedWords)(0, 1, 2, 3, 4);
    prismaMock.word.findMany.mockResolvedValue(mockWords);

    const result = await wordService.searchWords('', 5, null);

    expect(result).toBe(mockWords);
    expect(prismaMock.word.findMany).toHaveBeenCalledWith({
      take: 5,
      where: { text: { contains: '' } },
      orderBy: { text: 'asc' },
    });
  });

  test('search with status NEW', async () => {
    const mockWords = filterMockByIndex(mockSearchedWords)(0, 1, 8);
    prismaMock.word.findMany.mockResolvedValue(mockWords);

    const result = await wordService.searchWords('', 20, WordStatus.NEW);

    expect(result).toBe(mockWords);
    expect(prismaMock.word.findMany).toHaveBeenCalledWith({
      take: 20,
      where: {
        text: { contains: '' },
        status: WordStatus.NEW,
      },
      orderBy: { text: 'asc' },
    });
  });

  test('search with status CATEGORIZABLE', async () => {
    const mockWords = filterMockByIndex(mockSearchedWords)(5, 7);
    prismaMock.word.findMany.mockResolvedValue(mockWords);

    const result = await wordService.searchWords(
      '',
      20,
      WordStatus.CATEGORIZABLE,
    );

    expect(result).toBe(mockWords);
    expect(prismaMock.word.findMany).toHaveBeenCalledWith({
      take: 20,
      where: {
        text: { contains: '' },
        status: WordStatus.CATEGORIZABLE,
      },
      orderBy: { text: 'asc' },
    });
  });

  test('search with status NONCATEGORIZABLE', async () => {
    const mockWords = filterMockByIndex(mockSearchedWords)(2, 3, 4, 6, 9);
    prismaMock.word.findMany.mockResolvedValue(mockWords);

    const result = await wordService.searchWords(
      '',
      20,
      WordStatus.NONCATEGORIZABLE,
    );

    expect(result).toBe(mockWords);
    expect(prismaMock.word.findMany).toHaveBeenCalledWith({
      take: 20,
      where: {
        text: { contains: '' },
        status: WordStatus.NONCATEGORIZABLE,
      },
      orderBy: { text: 'asc' },
    });
  });

  test('search with all params', async () => {
    const mockWords = filterMockByIndex(mockSearchedWords)(6);
    prismaMock.word.findMany.mockResolvedValue(mockWords);

    const result = await wordService.searchWords(
      'B',
      1,
      WordStatus.NONCATEGORIZABLE,
    );

    expect(result).toBe(mockWords);
    expect(prismaMock.word.findMany).toHaveBeenCalledWith({
      take: 1,
      where: {
        text: { contains: 'B' },
        status: WordStatus.NONCATEGORIZABLE,
      },
      orderBy: { text: 'asc' },
    });
  });
});
