import CustomBadRequestError from '../../../src/errors/custom-bad-request.error';
import CustomNotFoundError from '../../../src/errors/custom-not-found-error';
import mockCreatedTokens from '../../fixtures/query-results/paragraph-token/create-many';
import mockDeletedTokens from '../../fixtures/query-results/paragraph-token/delete-all-in-paragraph';
import mockTerms from '../../fixtures/query-results/term/get-text-by-id';
import { paragraphTokenService } from '../../../src/services/paragraph-token.service';
import { prisma } from '../../../src/lib/prisma';
import type { termModel } from '../../../generated/prisma/models';

jest.mock('../../../src/lib/prisma', () => ({
  prisma: {
    paragraphToken: {
      createManyAndReturn: jest.fn(),
    },
    term: {
      findUnique: jest.fn(),
    },
    $queryRaw: jest.fn(),
    $transaction: jest.fn(),
  },
}));

const prismaMock = jest.mocked(prisma);

beforeEach(() => jest.clearAllMocks());

describe('tokenize', () => {
  test('tokenize with term in middle of text', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.term.findUnique.mockResolvedValue(mockTerms[0] as termModel);
    prismaMock.$queryRaw.mockResolvedValue(mockDeletedTokens.termInMiddle);
    prismaMock.paragraphToken.createManyAndReturn.mockResolvedValue(
      mockCreatedTokens.termInMiddle,
    );

    const result = await paragraphTokenService.tokenize(
      '00000000-0000-0000-0000-000000000003',
      '11111111-1111-4111-8111-111111111111',
      0,
    );

    expect(result).toEqual(mockCreatedTokens.termInMiddle);
    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.term.findUnique).toHaveBeenCalledWith({
      select: { text: true },
      where: { id: '11111111-1111-4111-8111-111111111111' },
    });
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
    expect(prismaMock.paragraphToken.createManyAndReturn).toHaveBeenCalledWith({
      data: mockCreatedTokens.termInMiddle.map((tokenData) => ({
        paragraphId: tokenData.paragraphId,
        index: tokenData.index,
        text: tokenData.text,
        termId: tokenData.termId,
      })),
    });
  });

  test('tokenize with term at beginning of text', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.term.findUnique.mockResolvedValue(mockTerms[1] as termModel);
    prismaMock.$queryRaw.mockResolvedValue(mockDeletedTokens.termAtBoundaries);
    prismaMock.paragraphToken.createManyAndReturn.mockResolvedValue(
      mockCreatedTokens.termAtBeginning,
    );

    const result = await paragraphTokenService.tokenize(
      '00000000-0000-0000-0000-000000000001',
      '11111111-1111-4111-8111-111111111111',
      0,
    );

    expect(result).toEqual(mockCreatedTokens.termAtBeginning);
    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.term.findUnique).toHaveBeenCalledWith({
      select: { text: true },
      where: { id: '11111111-1111-4111-8111-111111111111' },
    });
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
    expect(prismaMock.paragraphToken.createManyAndReturn).toHaveBeenCalledWith({
      data: mockCreatedTokens.termAtBeginning.map((tokenData) => ({
        paragraphId: tokenData.paragraphId,
        index: tokenData.index,
        text: tokenData.text,
        termId: tokenData.termId,
      })),
    });
  });

  test('tokenize with term at end of text', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.term.findUnique.mockResolvedValue(mockTerms[2] as termModel);
    prismaMock.$queryRaw.mockResolvedValue(mockDeletedTokens.termAtBoundaries);
    prismaMock.paragraphToken.createManyAndReturn.mockResolvedValue(
      mockCreatedTokens.termAtEnd,
    );

    const result = await paragraphTokenService.tokenize(
      '00000000-0000-0000-0000-000000000001',
      '11111111-1111-4111-8111-111111111111',
      0,
    );

    expect(result).toEqual(mockCreatedTokens.termAtEnd);
    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.term.findUnique).toHaveBeenCalledWith({
      select: { text: true },
      where: { id: '11111111-1111-4111-8111-111111111111' },
    });
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
    expect(prismaMock.paragraphToken.createManyAndReturn).toHaveBeenCalledWith({
      data: mockCreatedTokens.termAtEnd.map((tokenData) => ({
        paragraphId: tokenData.paragraphId,
        index: tokenData.index,
        text: tokenData.text,
        termId: tokenData.termId,
      })),
    });
  });

  test('tokenize with term comprising complete text', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.term.findUnique.mockResolvedValue(mockTerms[3] as termModel);
    prismaMock.$queryRaw.mockResolvedValue(mockDeletedTokens.termAtBoundaries);
    prismaMock.paragraphToken.createManyAndReturn.mockResolvedValue(
      mockCreatedTokens.termCompleteText,
    );

    const result = await paragraphTokenService.tokenize(
      '00000000-0000-0000-0000-000000000001',
      '11111111-1111-4111-8111-111111111111',
      0,
    );

    expect(result).toEqual(mockCreatedTokens.termCompleteText);
    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.term.findUnique).toHaveBeenCalledWith({
      select: { text: true },
      where: { id: '11111111-1111-4111-8111-111111111111' },
    });
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
    expect(prismaMock.paragraphToken.createManyAndReturn).toHaveBeenCalledWith({
      data: mockCreatedTokens.termCompleteText.map((tokenData) => ({
        paragraphId: tokenData.paragraphId,
        index: tokenData.index,
        text: tokenData.text,
        termId: tokenData.termId,
      })),
    });
  });

  test('tokenize with term at non-zero index', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.term.findUnique.mockResolvedValue(mockTerms[4] as termModel);
    prismaMock.$queryRaw.mockResolvedValue(
      mockDeletedTokens.multipleTermInstances,
    );
    prismaMock.paragraphToken.createManyAndReturn.mockResolvedValue(
      mockCreatedTokens.multipleTermInstances,
    );

    const result = await paragraphTokenService.tokenize(
      '00000000-0000-0000-0000-000000000001',
      '11111111-1111-4111-8111-111111111111',
      1,
    );

    expect(result).toEqual(mockCreatedTokens.multipleTermInstances);
    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.term.findUnique).toHaveBeenCalledWith({
      select: { text: true },
      where: { id: '11111111-1111-4111-8111-111111111111' },
    });
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
    expect(prismaMock.paragraphToken.createManyAndReturn).toHaveBeenCalledWith({
      data: mockCreatedTokens.multipleTermInstances.map((tokenData) => ({
        paragraphId: tokenData.paragraphId,
        index: tokenData.index,
        text: tokenData.text,
        termId: tokenData.termId,
      })),
    });
  });

  test('fails on paragraph token ID that does not exist', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.term.findUnique.mockResolvedValue(mockTerms[0] as termModel);
    prismaMock.$queryRaw.mockResolvedValue([]);

    await expect(
      paragraphTokenService.tokenize(
        '00000000-0000-0000-0000-000000000001',
        '11111111-1111-4111-8111-111111111111',
        0,
      ),
    ).rejects.toThrow(CustomNotFoundError);

    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.term.findUnique).toHaveBeenCalledWith({
      select: { text: true },
      where: { id: '11111111-1111-4111-8111-111111111111' },
    });
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
    expect(
      prismaMock.paragraphToken.createManyAndReturn,
    ).not.toHaveBeenCalled();
  });

  test('fails on termId that does not exist', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.term.findUnique.mockResolvedValue(null);

    await expect(
      paragraphTokenService.tokenize(
        '00000000-0000-0000-0000-000000000001',
        '11111111-1111-4111-8111-111111111111',
        0,
      ),
    ).rejects.toThrow(CustomNotFoundError);

    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.term.findUnique).toHaveBeenCalledWith({
      select: { text: true },
      where: { id: '11111111-1111-4111-8111-111111111111' },
    });
    expect(prismaMock.$queryRaw).not.toHaveBeenCalled();
    expect(
      prismaMock.paragraphToken.createManyAndReturn,
    ).not.toHaveBeenCalled();
  });

  test('fails when no match at index', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.term.findUnique.mockResolvedValue(mockTerms[0] as termModel);
    prismaMock.$queryRaw.mockResolvedValue(mockDeletedTokens.termInMiddle);

    await expect(
      paragraphTokenService.tokenize(
        '00000000-0000-0000-0000-000000000003',
        '11111111-1111-4111-8111-111111111111',
        1,
      ),
    ).rejects.toThrow(CustomBadRequestError);

    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.term.findUnique).toHaveBeenCalledWith({
      select: { text: true },
      where: { id: '11111111-1111-4111-8111-111111111111' },
    });
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
    expect(
      prismaMock.paragraphToken.createManyAndReturn,
    ).not.toHaveBeenCalled();
  });

  test('fails when paragraphToken already assigned to a term', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.term.findUnique.mockResolvedValue(mockTerms[5] as termModel);
    prismaMock.$queryRaw.mockResolvedValue(mockDeletedTokens.termInMiddle);

    await expect(
      paragraphTokenService.tokenize(
        '00000000-0000-0000-0000-000000000002',
        '11111111-1111-4111-8111-111111111111',
        0,
      ),
    ).rejects.toThrow(CustomBadRequestError);

    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.term.findUnique).toHaveBeenCalledWith({
      select: { text: true },
      where: { id: '11111111-1111-4111-8111-111111111111' },
    });
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
    expect(
      prismaMock.paragraphToken.createManyAndReturn,
    ).not.toHaveBeenCalled();
  });
});
