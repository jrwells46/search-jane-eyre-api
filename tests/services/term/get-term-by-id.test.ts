import CustomNotFoundError from '../../../src/errors/custom-not-found-error';
import { LinkType } from '../../../src/enums/term.enums';
import { filterMockByIndex } from '../../helpers/filter-mock-by-index';
import mockParagraphs from '../../fixtures/query-results/term/get-paragraph-matches';
import mockTerm from '../../fixtures/query-results/term/create';
import mockTermDto from '../../fixtures/dtos/term/get-term-by-id-dto';
import { prisma } from '../../../src/lib/prisma';
import { termService } from '../../../src/services/term.service';

jest.mock('../../../src/lib/prisma', () => ({
  prisma: {
    term: {
      findUnique: jest.fn(),
    },
    $queryRaw: jest.fn(),
    $transaction: jest.fn(),
  },
}));

const prismaMock = jest.mocked(prisma);

beforeEach(() => jest.clearAllMocks());

describe('getTermByid', () => {
  // Get term with link=TERM (deferred)
  // Get term with link=ANY (deferred)
  // Get term with link=NONE (deferred)

  test('get term with link=ALL', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.term.findUnique.mockResolvedValue(mockTerm);
    prismaMock.$queryRaw.mockResolvedValue(mockParagraphs);

    const result = await termService.getTermById(
      '00000000-0000-0000-0000-000000000000',
      LinkType.All,
      20,
    );

    expect(result).toEqual(mockTermDto);
    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.term.findUnique).toHaveBeenCalledWith({
      where: { id: '00000000-0000-0000-0000-000000000000' },
    });
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
  });

  test('get term with batch', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.term.findUnique.mockResolvedValue(mockTerm);
    prismaMock.$queryRaw.mockResolvedValue(
      filterMockByIndex(mockParagraphs)(0, 1, 2),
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
    expect(prismaMock.term.findUnique).toHaveBeenCalledWith({
      where: { id: '00000000-0000-0000-0000-000000000000' },
    });
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
  });

  // Get term with all params

  test('term with ID does not exist', async () => {
    prismaMock.$transaction.mockImplementation((cb) => cb(prismaMock));
    prismaMock.term.findUnique.mockResolvedValue(null);

    await expect(
      termService.getTermById(
        '00000000-0000-0000-0000-000000000000',
        LinkType.All,
        20,
      ),
    ).rejects.toThrow(CustomNotFoundError);

    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(prismaMock.term.findUnique).toHaveBeenCalledWith({
      where: { id: '00000000-0000-0000-0000-000000000000' },
    });
    expect(prismaMock.$queryRaw).not.toHaveBeenCalled();
  });
});
