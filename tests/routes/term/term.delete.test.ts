import CustomBadRequestError from '../../../src/errors/custom-bad-request.error';
import CustomNotFoundError from '../../../src/errors/custom-not-found-error';
import { api } from '../../helpers/request';
import { termService } from '../../../src/services/term.service';

jest.mock('../../../src/services/term.service');

const mockedService = jest.mocked(termService);

beforeEach(() => jest.clearAllMocks());

describe('DELETE /terms/:id', () => {
  test('calls termService.deleteTerm and returns empty body', async () => {
    mockedService.deleteTerm.mockResolvedValue();

    const response = await api.auth.delete(
      '/terms/00000000-0000-0000-0000-000000000000',
    );
    expect(response.status).toBe(204);
    expect(response.body).toEqual({});
    expect(termService.deleteTerm).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
    );
  });

  test('fails on invalid term ID', async () => {
    const response = await api.auth.delete(
      '/terms/00000000-0000-0000-0000-00000000000',
    );
    expect(response.status).toBe(400);
    expect(termService.deleteTerm).not.toHaveBeenCalled();
  });

  test('fails when term with ID does not exist', async () => {
    mockedService.deleteTerm.mockImplementation(() => {
      throw new CustomNotFoundError();
    });

    const response = await api.auth.delete(
      '/terms/00000000-0000-0000-0000-000000000000',
    );
    expect(response.status).toBe(404);
    expect(termService.deleteTerm).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
    );
  });

  test('fails when term has paragraph tokens associated to it', async () => {
    mockedService.deleteTerm.mockImplementation(() => {
      throw new CustomBadRequestError();
    });

    const response = await api.auth.delete(
      '/terms/00000000-0000-0000-0000-000000000000',
    );
    expect(response.status).toBe(400);
    expect(termService.deleteTerm).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
    );
  });
});
