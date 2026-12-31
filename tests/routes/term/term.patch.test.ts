import CustomBadRequestError from '../../../src/errors/custom-bad-request.error';
import CustomNotFoundError from '../../../src/errors/custom-not-found-error';
import { api } from '../../helpers/request';
import { convertDates } from '../../helpers/convert-dates';
import mockUpdatedTerm from '../../fixtures/query-results/term/update';
import { termService } from '../../../src/services/term.service';

jest.mock('../../../src/services/term.service');

const mockedService = jest.mocked(termService);

beforeEach(() => jest.clearAllMocks());

describe('PATCH /terms/:id', () => {
  test('calls termService.updateTerm and returns term', async () => {
    mockedService.updateTerm.mockResolvedValue(mockUpdatedTerm);

    const response = await api.auth
      .patch('/terms/00000000-0000-0000-0000-000000000000')
      .send({ categoryId: '11111111-1111-4111-8111-111111111111' });
    expect(response.status).toBe(201);
    expect(response.body).toEqual(convertDates(mockUpdatedTerm));
    expect(termService.updateTerm).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      '11111111-1111-4111-8111-111111111111',
    );
  });

  test('fails on invalid termId', async () => {
    const response = await api.auth
      .patch('/terms/00000000-0000-0000-0000-00000000000')
      .send({ categoryId: '11111111-1111-4111-8111-111111111111' });
    expect(response.status).toBe(400);
    expect(termService.updateTerm).not.toHaveBeenCalled();
  });

  test('fails on missing categoryId', async () => {
    const response = await api.auth.patch(
      '/terms/00000000-0000-0000-0000-000000000000',
    );
    expect(response.status).toBe(400);
    expect(termService.updateTerm).not.toHaveBeenCalled();
  });

  test('fails on invalid categoryId', async () => {
    const response = await api.auth
      .patch('/terms/00000000-0000-0000-0000-000000000000')
      .send({ categoryId: '11111111-1111-4111-8111-11111111111' });
    expect(response.status).toBe(400);
    expect(termService.updateTerm).not.toHaveBeenCalled();
  });

  test('fails when service throws NotFoundError', async () => {
    mockedService.updateTerm.mockImplementation(() => {
      throw new CustomNotFoundError();
    });

    const response = await api.auth
      .patch('/terms/00000000-0000-0000-0000-000000000000')
      .send({ categoryId: '11111111-1111-4111-8111-111111111111' });
    expect(response.status).toBe(404);
    expect(termService.updateTerm).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      '11111111-1111-4111-8111-111111111111',
    );
  });

  test('fails when service throws BadRequestError', async () => {
    mockedService.updateTerm.mockImplementation(() => {
      throw new CustomBadRequestError();
    });

    const response = await api.auth
      .patch('/terms/00000000-0000-0000-0000-000000000000')
      .send({ categoryId: '11111111-1111-4111-8111-111111111111' });
    expect(response.status).toBe(400);
    expect(termService.updateTerm).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      '11111111-1111-4111-8111-111111111111',
    );
  });

  test('fails on text in body', async () => {
    const response = await api.auth
      .patch('/terms/00000000-0000-0000-0000-000000000000')
      .send({
        categoryId: '11111111-1111-4111-8111-111111111111',
        text: 'Jane Eyre',
      });
    expect(response.status).toBe(400);
    expect(termService.updateTerm).not.toHaveBeenCalled();
  });

  test('fails on unknown properties in body', async () => {
    const response = await api.auth
      .patch('/terms/00000000-0000-0000-0000-000000000000')
      .send({
        categoryId: '11111111-1111-4111-8111-111111111111',
        additionalProperty: 'additional property',
      });
    expect(response.status).toBe(400);
    expect(termService.updateTerm).not.toHaveBeenCalled();
  });
});
