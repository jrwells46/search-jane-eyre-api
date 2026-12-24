import type {
  paragraphTokenModel,
  wordModel,
} from '../../../generated/prisma/models';
import mockParagraphs from '../../fixtures/query-results/paragraph-token/get-all-text';
import mockPrunedWords from '../../fixtures/query-results/word/delete';
import mockWords from '../../fixtures/query-results/word/get-all-text';
import { prisma } from '../../../src/lib/prisma';
import { wordService } from '../../../src/services/word.service';

jest.mock('../../../src/lib/prisma', () => ({
  prisma: {
    paragraphToken: {
      findMany: jest.fn(),
    },
    word: {
      findMany: jest.fn(),
    },
    $queryRaw: jest.fn(),
    $transaction: jest.fn(),
  },
}));

const prismaMock = jest.mocked(prisma);

beforeEach(() => jest.clearAllMocks());

describe('pruneWords', () => {
  test('words successfully deleted in batch', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.paragraphToken.findMany.mockResolvedValue(
      mockParagraphs.slice(0, 2) as paragraphTokenModel[],
    );
    prismaMock.word.findMany.mockResolvedValue(mockWords as wordModel[]);
    prismaMock.$queryRaw.mockResolvedValue(mockPrunedWords);

    const result = await wordService.pruneWords(10);

    expect(result).toEqual(mockPrunedWords);
    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.paragraphToken.findMany).toHaveBeenCalledWith({
      select: { text: true },
    });
    expect(prismaMock.word.findMany).toHaveBeenCalledWith({
      select: { text: true },
    });
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
  });
});
