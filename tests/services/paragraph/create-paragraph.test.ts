import CustomNotFoundError from '../../../src/errors/custom-not-found-error';
import { Prisma } from '../../../generated/prisma/client';
import mockCreatedParagraph from '../../fixtures/query-results/paragraphs/create';
import mockParagraphText from '../../fixtures/jane-eyre-paragraph';
import { paragraphService } from '../../../src/services/paragraph.service';
import { prisma } from '../../../src/lib/prisma';

jest.mock('../../../src/lib/prisma', () => ({
  prisma: {
    paragraph: {
      count: jest.fn(),
      create: jest.fn(),
    },
    $transaction: jest.fn(),
  },
}));

const prismaMock = jest.mocked(prisma);

beforeEach(() => jest.clearAllMocks());

describe('createParagraph', () => {
  test('paragraph and paragraph token successfully created', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.paragraph.count.mockResolvedValue(2);
    prismaMock.paragraph.create.mockResolvedValue(mockCreatedParagraph);

    const result = await paragraphService.createParagraph(
      '00000000-0000-0000-0000-000000000000',
      mockParagraphText,
      false,
    );

    expect(result).toEqual(mockCreatedParagraph);
    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.paragraph.count).toHaveBeenCalledWith({
      where: { chapterId: '00000000-0000-0000-0000-000000000000' },
    });
    expect(prismaMock.paragraph.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          chapterId: '00000000-0000-0000-0000-000000000000',
          index: 2,
          isVerse: false,
          paragraphTokens: {
            create: expect.objectContaining({ text: mockParagraphText }),
          },
        }),
      }),
    );
  });

  test('chapter ID does not exist', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.paragraph.count.mockImplementation(() => {
      throw new Prisma.PrismaClientKnownRequestError(
        'Invalid `prisma.paragraph.create()` invocation',
        { code: 'P2003', clientVersion: '7.10.1' },
      );
    });

    await expect(
      paragraphService.createParagraph(
        '00000000-0000-0000-0000-000000000000',
        mockParagraphText,
        false,
      ),
    ).rejects.toThrow(CustomNotFoundError);

    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.paragraph.count).toHaveBeenCalledWith({
      where: { chapterId: '00000000-0000-0000-0000-000000000000' },
    });
    expect(prismaMock.paragraph.create).not.toHaveBeenCalled();
  });

  test('isVerse is set correctly when true', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.paragraph.count.mockResolvedValue(2);

    await paragraphService.createParagraph(
      '00000000-0000-0000-0000-000000000000',
      mockParagraphText,
      true,
    );

    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.paragraph.count).toHaveBeenCalledWith({
      where: { chapterId: '00000000-0000-0000-0000-000000000000' },
    });
    expect(prismaMock.paragraph.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ isVerse: true }),
      }),
    );
  });

  test('wordCount is set correctly', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.paragraph.count.mockResolvedValue(2);

    await paragraphService.createParagraph(
      '00000000-0000-0000-0000-000000000000',
      mockParagraphText,
      false,
    );

    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.paragraph.count).toHaveBeenCalledWith({
      where: { chapterId: '00000000-0000-0000-0000-000000000000' },
    });
    expect(prismaMock.paragraph.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ wordCount: 10 }),
      }),
    );
  });
});
