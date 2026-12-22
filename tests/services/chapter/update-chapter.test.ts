import CustomNotFoundError from '../../../src/errors/custom-not-found-error';
import { Prisma } from '../../../generated/prisma/client';
import { chapterService } from '../../../src/services/chapter.service';
import mockUpdatedChapter from '../../fixtures/dtos/chapter/update-chapter-dto';
import { prisma } from '../../../src/lib/prisma';

jest.mock('../../../src/lib/prisma', () => ({
  prisma: {
    chapter: {
      update: jest.fn(),
    },
  },
}));

const prismaMock = jest.mocked(prisma);

beforeEach(() => jest.clearAllMocks());

describe('updateChapter', () => {
  test('chapter with ID successfully returned', async () => {
    prismaMock.chapter.update.mockResolvedValue(mockUpdatedChapter);

    const result = await chapterService.updateChapter(
      '00000000-0000-0000-0000-000000000000',
      'CHAPTER I - UPDATED',
    );

    expect(result).toEqual(mockUpdatedChapter);
    expect(prismaMock.chapter.update).toHaveBeenCalledWith({
      where: { id: '00000000-0000-0000-0000-000000000000' },
      data: { title: 'CHAPTER I - UPDATED' },
    });
  });

  test('chapter with ID does not exist', async () => {
    prismaMock.chapter.update.mockImplementation(() => {
      throw new Prisma.PrismaClientKnownRequestError(
        'Invalid `prisma.chapter.update()` invocation',
        { code: 'P2025', clientVersion: '7.10.1' },
      );
    });

    await expect(
      chapterService.updateChapter(
        '00000000-0000-0000-0000-000000000000',
        'CHAPTER I - UPDATED',
      ),
    ).rejects.toThrow(CustomNotFoundError);

    expect(prismaMock.chapter.update).toHaveBeenCalledWith({
      where: { id: '00000000-0000-0000-0000-000000000000' },
      data: { title: 'CHAPTER I - UPDATED' },
    });
  });
});
