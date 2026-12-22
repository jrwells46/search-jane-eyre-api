import CustomNotFoundError from '../../../src/errors/custom-not-found-error';
import { Prisma } from '../../../generated/prisma/client';
import mockParagraph from '../../fixtures/dtos/paragraphs/delete-chapter-dto';
import { paragraphService } from '../../../src/services/paragraph.service';
import { prisma } from '../../../src/lib/prisma';

jest.mock('../../../src/lib/prisma', () => ({
  prisma: {
    paragraph: {
      delete: jest.fn(),
      updateMany: jest.fn(),
    },
    $transaction: jest.fn(),
  },
}));

const prismaMock = jest.mocked(prisma);

beforeEach(() => jest.clearAllMocks());

describe('deleteParagraphById', () => {
  test('paragraph with ID successfully deleted and subsequent chapters shifted', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.paragraph.delete.mockResolvedValue(mockParagraph);
    prismaMock.paragraph.updateMany.mockResolvedValue({ count: 2 });

    await paragraphService.deleteParagraph(
      '00000000-0000-0000-0000-000000000000',
      '00000000-0000-0000-0000-000000000001',
    );

    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.paragraph.delete).toHaveBeenCalledWith({
      where: {
        id: '00000000-0000-0000-0000-000000000001',
        chapterId: '00000000-0000-0000-0000-000000000000',
      },
    });
    expect(prismaMock.paragraph.updateMany).toHaveBeenCalledWith({
      where: {
        chapterId: '00000000-0000-0000-0000-000000000000',
        index: { gt: 0 },
      },
      data: { index: { decrement: 1 } },
    });
  });

  test('paragraph with ID and chapter ID does not exist', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.paragraph.delete.mockImplementation(() => {
      throw new Prisma.PrismaClientKnownRequestError(
        'Invalid `prisma.paragraph.delete()` invocation',
        { code: 'P2025', clientVersion: '7.10.1' },
      );
    });

    await expect(
      paragraphService.deleteParagraph(
        '00000000-0000-0000-0000-000000000000',
        '00000000-0000-0000-0000-000000000001',
      ),
    ).rejects.toThrow(CustomNotFoundError);

    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.paragraph.delete).toHaveBeenCalledWith({
      where: {
        id: '00000000-0000-0000-0000-000000000001',
        chapterId: '00000000-0000-0000-0000-000000000000',
      },
    });
    expect(prismaMock.paragraph.updateMany).not.toHaveBeenCalled();
  });
});
