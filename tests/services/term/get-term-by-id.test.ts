import CustomNotFoundError from '../../../src/errors/custom-not-found-error';
import { LinkType } from '../../../src/enums/term.enums';
import { filterMockByIndex } from '../../helpers/filter-mock-by-index';
import mockParagraphs from '../../fixtures/query-results/paragraph/get-paragraph-matches';
import mockTerm from '../../fixtures/query-results/term/get-with-paragraph-matches';
import mockTermDto from '../../fixtures/dtos/term/get-term-by-id-dto';
import type { paragraphModel } from '../../../generated/prisma/models';
import { prisma } from '../../../src/lib/prisma';
import { termService } from '../../../src/services/term.service';

jest.mock('../../../src/lib/prisma', () => ({
  prisma: {
    paragraph: {
      findMany: jest.fn(),
    },
    $queryRaw: jest.fn(),
    $transaction: jest.fn(),
  },
}));

const prismaMock = jest.mocked(prisma);

beforeEach(() => jest.clearAllMocks());

describe('getTermByid', () => {
  test('get term with link=TERM', async () => {
    const indexes = [0];
    const filteredTerm = filterMockByIndex(mockTerm)(...indexes);
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.$queryRaw.mockResolvedValue(filteredTerm);
    prismaMock.paragraph.findMany.mockResolvedValue(
      filterMockByIndex(mockParagraphs)(
        ...indexes,
      ) as unknown as paragraphModel[],
    );

    const result = await termService.getTermById(
      '00000000-0000-0000-0000-000000000000',
      LinkType.Term,
      20,
    );

    const paragraphs = filterMockByIndex(mockTermDto.paragraphs)(...indexes);
    expect(result).toEqual({ ...mockTermDto, paragraphs });
    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
    expect(prismaMock.paragraph.findMany).toHaveBeenCalledWith({
      where: { id: { in: filteredTerm.map((term) => term.paragraphId) } },
      select: {
        id: true,
        chapter: { select: { title: true } },
        paragraphTokens: {
          select: {
            id: true,
            text: true,
            termId: true,
            term: { select: { text: true } },
          },
        },
      },
    });
  });

  test('get term with link=ANY', async () => {
    const indexes = [0, 3];
    const filteredTerm = filterMockByIndex(mockTerm)(...indexes);
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.$queryRaw.mockResolvedValue(filteredTerm);
    prismaMock.paragraph.findMany.mockResolvedValue(
      filterMockByIndex(mockParagraphs)(
        ...indexes,
      ) as unknown as paragraphModel[],
    );

    const result = await termService.getTermById(
      '00000000-0000-0000-0000-000000000000',
      LinkType.Any,
      20,
    );

    const paragraphs = filterMockByIndex(mockTermDto.paragraphs)(...indexes);
    expect(result).toEqual({ ...mockTermDto, paragraphs });
    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
    expect(prismaMock.paragraph.findMany).toHaveBeenCalledWith({
      where: { id: { in: filteredTerm.map((term) => term.paragraphId) } },
      select: {
        id: true,
        chapter: { select: { title: true } },
        paragraphTokens: {
          select: {
            id: true,
            text: true,
            termId: true,
            term: { select: { text: true } },
          },
        },
      },
    });
  });

  test('get term with link=NONE', async () => {
    const indexes = [1, 2, 4];
    const filteredTerm = filterMockByIndex(mockTerm)(...indexes);
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.$queryRaw.mockResolvedValue(filteredTerm);
    prismaMock.paragraph.findMany.mockResolvedValue(
      filterMockByIndex(mockParagraphs)(
        ...indexes,
      ) as unknown as paragraphModel[],
    );

    const result = await termService.getTermById(
      '00000000-0000-0000-0000-000000000000',
      LinkType.None,
      20,
    );

    const paragraphs = filterMockByIndex(mockTermDto.paragraphs)(...indexes);
    expect(result).toEqual({ ...mockTermDto, paragraphs });
    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
    expect(prismaMock.paragraph.findMany).toHaveBeenCalledWith({
      where: { id: { in: filteredTerm.map((term) => term.paragraphId) } },
      select: {
        id: true,
        chapter: { select: { title: true } },
        paragraphTokens: {
          select: {
            id: true,
            text: true,
            termId: true,
            term: { select: { text: true } },
          },
        },
      },
    });
  });

  test('get term with link=ALL', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.$queryRaw.mockResolvedValue(mockTerm);
    prismaMock.paragraph.findMany.mockResolvedValue(
      mockParagraphs as unknown as paragraphModel[],
    );

    const result = await termService.getTermById(
      '00000000-0000-0000-0000-000000000000',
      LinkType.All,
      20,
    );

    expect(result).toEqual(mockTermDto);
    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
    expect(prismaMock.paragraph.findMany).toHaveBeenCalledWith({
      where: { id: { in: mockTerm.map((term) => term.paragraphId) } },
      select: {
        id: true,
        chapter: { select: { title: true } },
        paragraphTokens: {
          select: {
            id: true,
            text: true,
            termId: true,
            term: { select: { text: true } },
          },
        },
      },
    });
  });

  test('get term with batch', async () => {
    const filteredMockTerm = filterMockByIndex(mockTerm)(0, 1, 2);
    const filteredMockParagraphs = filterMockByIndex(mockParagraphs)(0, 1, 2);
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.$queryRaw.mockResolvedValue(filteredMockTerm);
    prismaMock.paragraph.findMany.mockResolvedValue(
      filteredMockParagraphs as unknown as paragraphModel[],
    );

    const result = await termService.getTermById(
      '00000000-0000-0000-0000-000000000000',
      LinkType.All,
      3,
    );

    expect(result).toEqual({
      ...mockTermDto,
      paragraphs: filterMockByIndex(mockTermDto.paragraphs)(0, 1, 2),
    });
    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
    expect(prismaMock.paragraph.findMany).toHaveBeenCalledWith({
      where: { id: { in: filteredMockTerm.map((term) => term.paragraphId) } },
      select: {
        id: true,
        chapter: { select: { title: true } },
        paragraphTokens: {
          select: {
            id: true,
            text: true,
            termId: true,
            term: { select: { text: true } },
          },
        },
      },
    });
  });

  test('get term with all params', async () => {
    const indexes = [0];
    const filteredTerm = filterMockByIndex(mockTerm)(...indexes);
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.$queryRaw.mockResolvedValue(filteredTerm);
    prismaMock.paragraph.findMany.mockResolvedValue(
      filterMockByIndex(mockParagraphs)(
        ...indexes,
      ) as unknown as paragraphModel[],
    );

    const result = await termService.getTermById(
      '00000000-0000-0000-0000-000000000000',
      LinkType.Any,
      1,
    );

    const paragraphs = filterMockByIndex(mockTermDto.paragraphs)(...indexes);
    expect(result).toEqual({ ...mockTermDto, paragraphs });
    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
    expect(prismaMock.paragraph.findMany).toHaveBeenCalledWith({
      where: { id: { in: filteredTerm.map((term) => term.paragraphId) } },
      select: {
        id: true,
        chapter: { select: { title: true } },
        paragraphTokens: {
          select: {
            id: true,
            text: true,
            termId: true,
            term: { select: { text: true } },
          },
        },
      },
    });
  });

  test('term with ID does not exist', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.$queryRaw.mockResolvedValue([]);

    await expect(
      termService.getTermById(
        '00000000-0000-0000-0000-000000000000',
        LinkType.All,
        20,
      ),
    ).rejects.toThrow(CustomNotFoundError);

    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
    expect(prismaMock.paragraph.findMany).not.toHaveBeenCalled();
  });
});
