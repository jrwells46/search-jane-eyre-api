import type {
  paragraphTokenModel,
  wordModel,
} from '../../../generated/prisma/models';
import mockCreatedWords from '../../fixtures/query-results/word/insert';
import mockParagraphs from '../../fixtures/query-results/paragraph-token/get-all-text';
import mockWords from '../../fixtures/query-results/word/get-all-text';
import { prisma } from '../../../src/lib/prisma';
import { wordService } from '../../../src/services/word.service';

jest.mock('../../../src/lib/prisma', () => ({
  prisma: {
    paragraphToken: {
      findMany: jest.fn(),
    },
    word: {
      createManyAndReturn: jest.fn(),
      findMany: jest.fn(),
    },
    $transaction: jest.fn(),
  },
}));

const prismaMock = jest.mocked(prisma);

beforeEach(() => jest.clearAllMocks());

describe('generateWords', () => {
  test('words successfully created in batch without inserting dupes', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.paragraphToken.findMany.mockResolvedValue(
      mockParagraphs as paragraphTokenModel[],
    );
    prismaMock.word.findMany.mockResolvedValue(mockWords as wordModel[]);
    prismaMock.word.createManyAndReturn.mockResolvedValue(mockCreatedWords);

    const result = await wordService.generateWords(10);

    expect(result).toEqual(mockCreatedWords);
    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.paragraphToken.findMany).toHaveBeenCalledWith({
      select: { text: true },
    });
    expect(prismaMock.word.findMany).toHaveBeenCalledWith({
      select: { text: true },
    });
    expect(prismaMock.word.createManyAndReturn).toHaveBeenCalledWith({
      data: [
        { text: 'ABOUT' },
        { text: 'ACQUIRE' },
        { text: 'AN' },
        { text: 'AND' },
        { text: 'AT' },
        { text: 'ATTRACTIVE' },
        { text: 'BE' },
        { text: 'BESSIE' },
        { text: 'BROUGHT' },
        { text: 'BUT' },
      ],
    });
  });
});
