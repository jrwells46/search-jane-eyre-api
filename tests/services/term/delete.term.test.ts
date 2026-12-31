import CustomBadRequestError from '../../../src/errors/custom-bad-request.error';
import CustomNotFoundError from '../../../src/errors/custom-not-found-error';
import { Prisma } from '../../../generated/prisma/client';
import mockCreatedTerm from '../../fixtures/query-results/term/create';
import { prisma } from '../../../src/lib/prisma';
import { termService } from '../../../src/services/term.service';

jest.mock('../../../src/lib/prisma', () => ({
  prisma: {
    term: {
      delete: jest.fn(),
    },
  },
}));

const prismaMock = jest.mocked(prisma);

beforeEach(() => jest.clearAllMocks());

describe('deleteTerm', () => {
  test('term with ID successfully deleted', async () => {
    prismaMock.term.delete.mockResolvedValue(mockCreatedTerm);

    await termService.deleteTerm('00000000-0000-0000-0000-000000000000');

    expect(prismaMock.term.delete).toHaveBeenCalledWith({
      where: { id: '00000000-0000-0000-0000-000000000000' },
    });
  });

  test('term with ID does not exist', async () => {
    prismaMock.term.delete.mockImplementation(() => {
      throw new Prisma.PrismaClientKnownRequestError(
        'Invalid `prisma.category.delete()` invocation',
        { code: 'P2025', clientVersion: '7.10.1' },
      );
    });

    await expect(
      termService.deleteTerm('00000000-0000-0000-0000-000000000000'),
    ).rejects.toThrow(CustomNotFoundError);

    expect(prismaMock.term.delete).toHaveBeenCalledWith({
      where: { id: '00000000-0000-0000-0000-000000000000' },
    });
  });

  test('term must not be associated to paragraph tokens', async () => {
    prismaMock.term.delete.mockImplementation(() => {
      throw new Prisma.PrismaClientKnownRequestError(
        'Invalid `prisma.category.delete()` invocation',
        { code: 'P2003', clientVersion: '7.10.1' },
      );
    });

    await expect(
      termService.deleteTerm('00000000-0000-0000-0000-000000000000'),
    ).rejects.toThrow(CustomBadRequestError);

    expect(prismaMock.term.delete).toHaveBeenCalledWith({
      where: { id: '00000000-0000-0000-0000-000000000000' },
    });
  });
});
