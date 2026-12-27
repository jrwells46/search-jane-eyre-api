import CustomBadRequestError from '../../../src/errors/custom-bad-request.error';
import CustomNotFoundError from '../../../src/errors/custom-not-found-error';
import { Prisma } from '../../../generated/prisma/client';
import { categoryService } from '../../../src/services/category.service';
import mockCreatedCategories from '../../fixtures/query-results/category/create';
import { prisma } from '../../../src/lib/prisma';

jest.mock('../../../src/lib/prisma', () => ({
  prisma: {
    category: {
      create: jest.fn(),
    },
    term: {
      count: jest.fn(),
    },
    $transaction: jest.fn(),
  },
}));

const prismaMock = jest.mocked(prisma);

beforeEach(() => jest.clearAllMocks());

describe('createCategory', () => {
  test('root category successfully created', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.term.count.mockResolvedValue(0);
    prismaMock.category.create.mockResolvedValue(mockCreatedCategories[0]);

    const result = await categoryService.createCategory('People', null);

    expect(result).toEqual(mockCreatedCategories[0]);
    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.term.count).toHaveBeenCalledWith({
      where: { categoryId: undefined },
    });
    expect(prismaMock.category.create).toHaveBeenCalledWith({
      data: {
        name: 'People',
        parentId: undefined,
      },
    });
  });

  test('child category successfully created', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.term.count.mockResolvedValue(0);
    prismaMock.category.create.mockResolvedValue(mockCreatedCategories[1]);

    const result = await categoryService.createCategory(
      'Characters',
      '00000000-0000-0000-0000-000000000000',
    );

    expect(result).toEqual(mockCreatedCategories[1]);
    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.term.count).toHaveBeenCalledWith({
      where: { categoryId: '00000000-0000-0000-0000-000000000000' },
    });
    expect(prismaMock.category.create).toHaveBeenCalledWith({
      data: {
        name: 'Characters',
        parentId: '00000000-0000-0000-0000-000000000000',
      },
    });
  });

  test('category with parent ID does not exist', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.term.count.mockResolvedValue(0);
    prismaMock.category.create.mockImplementation(() => {
      throw new Prisma.PrismaClientKnownRequestError(
        'Invalid `prisma.category.create()` invocation',
        { code: 'P2003', clientVersion: '7.10.1' },
      );
    });

    await expect(
      categoryService.createCategory(
        'Characters',
        '00000000-0000-0000-0000-000000000000',
      ),
    ).rejects.toThrow(CustomNotFoundError);

    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.term.count).toHaveBeenCalledWith({
      where: { categoryId: '00000000-0000-0000-0000-000000000000' },
    });
    expect(prismaMock.category.create).toHaveBeenCalledWith({
      data: {
        name: 'Characters',
        parentId: '00000000-0000-0000-0000-000000000000',
      },
    });
  });

  test('category with parent ID has terms associated to it', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.term.count.mockResolvedValue(1);

    await expect(
      categoryService.createCategory(
        'Characters',
        '00000000-0000-0000-0000-000000000000',
      ),
    ).rejects.toThrow(CustomBadRequestError);

    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.term.count).toHaveBeenCalledWith({
      where: { categoryId: '00000000-0000-0000-0000-000000000000' },
    });
    expect(prismaMock.category.create).not.toHaveBeenCalledWith();
  });

  test('category with same name and parent ID exists', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.term.count.mockResolvedValue(0);
    prismaMock.category.create.mockImplementation(() => {
      throw new Prisma.PrismaClientKnownRequestError(
        'Invalid `prisma.category.create()` invocation',
        { code: 'P2002', clientVersion: '7.10.1' },
      );
    });

    await expect(
      categoryService.createCategory(
        'Characters',
        '00000000-0000-0000-0000-000000000000',
      ),
    ).rejects.toThrow(CustomBadRequestError);

    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.term.count).toHaveBeenCalledWith({
      where: { categoryId: '00000000-0000-0000-0000-000000000000' },
    });
    expect(prismaMock.category.create).toHaveBeenCalledWith({
      data: {
        name: 'Characters',
        parentId: '00000000-0000-0000-0000-000000000000',
      },
    });
  });
});
