import CustomBadRequestError from '../../../src/errors/custom-bad-request.error';
import CustomNotFoundError from '../../../src/errors/custom-not-found-error';
import { Prisma } from '../../../generated/prisma/client';
import mockCreatedTerm from '../../fixtures/query-results/term/create';
import { prisma } from '../../../src/lib/prisma';
import { termService } from '../../../src/services/term.service';

jest.mock('../../../src/lib/prisma', () => ({
  prisma: {
    category: {
      count: jest.fn(),
    },
    term: {
      create: jest.fn(),
    },
    $transaction: jest.fn(),
  },
}));

const prismaMock = jest.mocked(prisma);

beforeEach(() => jest.clearAllMocks());

describe('createTerm', () => {
  test('term successfully created', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.category.count.mockResolvedValue(0);
    prismaMock.term.create.mockResolvedValue(mockCreatedTerm);

    const result = await termService.createTerm(
      '00000000-0000-0000-0000-000000000000',
      'Jane Eyre',
    );

    expect(result).toEqual(mockCreatedTerm);
    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.category.count).toHaveBeenCalledWith({
      where: { parentId: '00000000-0000-0000-0000-000000000000' },
    });
    expect(prismaMock.term.create).toHaveBeenCalledWith({
      data: {
        categoryId: '00000000-0000-0000-0000-000000000000',
        text: 'Jane Eyre',
      },
    });
  });

  test('category does not exist', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.category.count.mockResolvedValue(0);
    prismaMock.term.create.mockImplementation(() => {
      throw new Prisma.PrismaClientKnownRequestError(
        'Invalid `prisma.category.create()` invocation',
        { code: 'P2003', clientVersion: '7.10.1' },
      );
    });

    await expect(
      termService.createTerm(
        '00000000-0000-0000-0000-000000000000',
        'Jane Eyre',
      ),
    ).rejects.toThrow(CustomNotFoundError);

    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.category.count).toHaveBeenCalledWith({
      where: { parentId: '00000000-0000-0000-0000-000000000000' },
    });
    expect(prismaMock.term.create).toHaveBeenCalledWith({
      data: {
        categoryId: '00000000-0000-0000-0000-000000000000',
        text: 'Jane Eyre',
      },
    });
  });

  test('category has child categories associated to it', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.category.count.mockResolvedValue(1);

    await expect(
      termService.createTerm(
        '00000000-0000-0000-0000-000000000000',
        'JaneEyre',
      ),
    ).rejects.toThrow(CustomBadRequestError);

    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.category.count).toHaveBeenCalledWith({
      where: { parentId: '00000000-0000-0000-0000-000000000000' },
    });
    expect(prismaMock.term.create).not.toHaveBeenCalledWith();
  });

  test('term with same categoryId and text already exists', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.category.count.mockResolvedValue(0);
    prismaMock.term.create.mockImplementation(() => {
      throw new Prisma.PrismaClientKnownRequestError(
        'Invalid `prisma.category.create()` invocation',
        { code: 'P2002', clientVersion: '7.10.1' },
      );
    });

    await expect(
      termService.createTerm(
        '00000000-0000-0000-0000-000000000000',
        'Jane Eyre',
      ),
    ).rejects.toThrow(CustomBadRequestError);

    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.category.count).toHaveBeenCalledWith({
      where: { parentId: '00000000-0000-0000-0000-000000000000' },
    });
    expect(prismaMock.term.create).toHaveBeenCalledWith({
      data: {
        categoryId: '00000000-0000-0000-0000-000000000000',
        text: 'Jane Eyre',
      },
    });
  });
});
