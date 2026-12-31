import CustomBadRequestError from '../../../src/errors/custom-bad-request.error';
import CustomNotFoundError from '../../../src/errors/custom-not-found-error';
import mockCreatedTokens from '../../fixtures/query-results/paragraph-token/create-many';
import mockRestoredTokens from '../../fixtures/query-results/paragraph-token/delete-all-in-paragraph';
import { paragraphTokenService } from '../../../src/services/paragraph-token.service';
import { prisma } from '../../../src/lib/prisma';

jest.mock('../../../src/lib/prisma', () => ({
  prisma: {
    paragraphToken: {
      createManyAndReturn: jest.fn(),
    },
    $queryRaw: jest.fn(),
    $transaction: jest.fn(),
  },
}));

const prismaMock = jest.mocked(prisma);

beforeEach(() => jest.clearAllMocks());

describe('detokenize', () => {
  test('detokenize with tokens before and after', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.$queryRaw.mockResolvedValue(mockCreatedTokens.termInMiddle);
    prismaMock.paragraphToken.createManyAndReturn.mockResolvedValue(
      mockRestoredTokens.termInMiddle,
    );

    const result = await paragraphTokenService.detokenize(
      '00000000-0000-0000-0000-000000000004',
    );

    expect(result).toEqual(mockRestoredTokens.termInMiddle);
    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
    expect(prismaMock.paragraphToken.createManyAndReturn).toHaveBeenCalledWith({
      data: mockRestoredTokens.termInMiddle.map((tokenData) => ({
        paragraphId: tokenData.paragraphId,
        index: tokenData.index,
        text: tokenData.text,
        termId: tokenData.termId,
      })),
    });
  });

  test('detokenize with token before only', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.$queryRaw.mockResolvedValue(mockCreatedTokens.termAtEnd);
    prismaMock.paragraphToken.createManyAndReturn.mockResolvedValue(
      mockRestoredTokens.termAtBoundaries,
    );

    const result = await paragraphTokenService.detokenize(
      '00000000-0000-0000-0000-000000000002',
    );

    expect(result).toEqual(mockRestoredTokens.termAtBoundaries);
    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
    expect(prismaMock.paragraphToken.createManyAndReturn).toHaveBeenCalledWith({
      data: mockRestoredTokens.termAtBoundaries.map((tokenData) => ({
        paragraphId: tokenData.paragraphId,
        index: tokenData.index,
        text: tokenData.text,
        termId: tokenData.termId,
      })),
    });
  });

  test('detokenize with token after only', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.$queryRaw.mockResolvedValue(mockCreatedTokens.termAtBeginning);
    prismaMock.paragraphToken.createManyAndReturn.mockResolvedValue(
      mockRestoredTokens.termAtBoundaries,
    );

    const result = await paragraphTokenService.detokenize(
      '00000000-0000-0000-0000-000000000001',
    );

    expect(result).toEqual(mockRestoredTokens.termAtBoundaries);
    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
    expect(prismaMock.paragraphToken.createManyAndReturn).toHaveBeenCalledWith({
      data: mockRestoredTokens.termAtBoundaries.map((tokenData) => ({
        paragraphId: tokenData.paragraphId,
        index: tokenData.index,
        text: tokenData.text,
        termId: tokenData.termId,
      })),
    });
  });

  test('detokenize with no surrounding tokens', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.$queryRaw.mockResolvedValue(mockCreatedTokens.termCompleteText);
    prismaMock.paragraphToken.createManyAndReturn.mockResolvedValue(
      mockRestoredTokens.termAtBoundaries,
    );

    const result = await paragraphTokenService.detokenize(
      '00000000-0000-0000-0000-000000000001',
    );

    expect(result).toEqual(mockRestoredTokens.termAtBoundaries);
    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
    expect(prismaMock.paragraphToken.createManyAndReturn).toHaveBeenCalledWith({
      data: mockRestoredTokens.termAtBoundaries.map((tokenData) => ({
        paragraphId: tokenData.paragraphId,
        index: tokenData.index,
        text: tokenData.text,
        termId: tokenData.termId,
      })),
    });
  });

  test('fails on paragraph token ID does not exist', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.$queryRaw.mockResolvedValue([]);

    await expect(
      paragraphTokenService.detokenize('00000000-0000-0000-0000-000000000001'),
    ).rejects.toThrow(CustomNotFoundError);

    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
    expect(
      prismaMock.paragraphToken.createManyAndReturn,
    ).not.toHaveBeenCalled();
  });

  test('fails when paragraph token not assigned to a term', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.$queryRaw.mockResolvedValue(mockCreatedTokens.termInMiddle);

    await expect(
      paragraphTokenService.detokenize('00000000-0000-0000-0000-000000000001'),
    ).rejects.toThrow(CustomBadRequestError);

    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
    expect(
      prismaMock.paragraphToken.createManyAndReturn,
    ).not.toHaveBeenCalled();
  });
});
