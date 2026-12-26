import CustomNotFoundError from '../../../src/errors/custom-not-found-error';
import { Prisma } from '../../../generated/prisma/client';
import { WordStatus } from '../../../generated/prisma/enums';
import mockWords from '../../fixtures/query-results/word/update';
import { prisma } from '../../../src/lib/prisma';
import { wordService } from '../../../src/services/word.service';

jest.mock('../../../src/lib/prisma', () => ({
  prisma: {
    word: {
      update: jest.fn(),
    },
  },
}));

const prismaMock = jest.mocked(prisma);

beforeEach(() => jest.clearAllMocks());

describe('updateWord', () => {
  test('update word successfully to status NEW', async () => {
    prismaMock.word.update.mockResolvedValue(mockWords[0]);

    const result = await wordService.updateWord(
      '00000000-0000-0000-0000-000000000000',
      WordStatus.NEW,
    );

    expect(result).toBe(mockWords[0]);
    expect(prismaMock.word.update).toHaveBeenCalledWith({
      where: { id: '00000000-0000-0000-0000-000000000000' },
      data: { status: WordStatus.NEW },
    });
  });

  test('update word successfully to status CATEGORIZABLE', async () => {
    prismaMock.word.update.mockResolvedValue(mockWords[1]);

    const result = await wordService.updateWord(
      '00000000-0000-0000-0000-000000000000',
      WordStatus.CATEGORIZABLE,
    );

    expect(result).toBe(mockWords[1]);
    expect(prismaMock.word.update).toHaveBeenCalledWith({
      where: { id: '00000000-0000-0000-0000-000000000000' },
      data: { status: WordStatus.CATEGORIZABLE },
    });
  });

  test('update word successfully to status NONCATEGORIZABLE', async () => {
    prismaMock.word.update.mockResolvedValue(mockWords[2]);

    const result = await wordService.updateWord(
      '00000000-0000-0000-0000-000000000000',
      WordStatus.NONCATEGORIZABLE,
    );

    expect(result).toBe(mockWords[2]);
    expect(prismaMock.word.update).toHaveBeenCalledWith({
      where: { id: '00000000-0000-0000-0000-000000000000' },
      data: { status: WordStatus.NONCATEGORIZABLE },
    });
  });

  test('word with ID does not exist', async () => {
    prismaMock.word.update.mockImplementation(() => {
      throw new Prisma.PrismaClientKnownRequestError(
        'Invalid `prisma.chapter.update()` invocation',
        { code: 'P2025', clientVersion: '7.10.1' },
      );
    });

    await expect(
      wordService.updateWord(
        '00000000-0000-0000-0000-000000000000',
        WordStatus.NEW,
      ),
    ).rejects.toThrow(CustomNotFoundError);

    expect(prismaMock.word.update).toHaveBeenCalledWith({
      where: { id: '00000000-0000-0000-0000-000000000000' },
      data: { status: WordStatus.NEW },
    });
  });
});
