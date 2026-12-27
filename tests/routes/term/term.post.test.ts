import CustomBadRequestError from '../../../src/errors/custom-bad-request.error';
import CustomNotFoundError from '../../../src/errors/custom-not-found-error';
import { api } from '../../helpers/request';
import { convertDates } from '../../helpers/convert-dates';
import mockCreatedTerm from '../../fixtures/query-results/term/create';
import { termService } from '../../../src/services/term.service';

jest.mock('../../../src/services/term.service');

const mockedService = jest.mocked(termService);

beforeEach(() => jest.clearAllMocks());

describe('POST /terms', () => {
  test('calls termService.createTerm and returns term', async () => {
    mockedService.createTerm.mockResolvedValue(mockCreatedTerm);

    const response = await api.auth.post('/terms').send({
      categoryId: '00000000-0000-0000-0000-000000000000',
      text: 'Jane Eyre',
    });
    expect(response.status).toBe(201);
    expect(response.body).toEqual(convertDates(mockCreatedTerm));
    expect(termService.createTerm).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      'Jane Eyre',
    );
  });

  test('fails on missing categoryId', async () => {
    const response = await api.auth.post('/terms').send({ text: 'Jane Eyre' });
    expect(response.status).toBe(400);
    expect(termService.createTerm).not.toHaveBeenCalled();
  });

  test('fails on missing text', async () => {
    const response = await api.auth
      .post('/terms')
      .send({ categoryId: '00000000-0000-0000-0000-000000000000' });
    expect(response.status).toBe(400);
    expect(termService.createTerm).not.toHaveBeenCalled();
  });

  test('fails on invalid categoryId', async () => {
    const response = await api.auth.post('/terms').send({
      categoryId: '00000000-0000-0000-0000-00000000000',
      text: 'Jane Eyre',
    });
    expect(response.status).toBe(400);
    expect(termService.createTerm).not.toHaveBeenCalled();
  });

  test('fails when category does not exist', async () => {
    mockedService.createTerm.mockImplementation(() => {
      throw new CustomNotFoundError();
    });

    const response = await api.auth.post('/terms').send({
      categoryId: '00000000-0000-0000-0000-000000000000',
      text: 'Jane Eyre',
    });
    expect(response.status).toBe(404);
    expect(termService.createTerm).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      'Jane Eyre',
    );
  });

  test('fails when service method throws BadRequestError', async () => {
    mockedService.createTerm.mockImplementation(() => {
      throw new CustomBadRequestError();
    });

    const response = await api.auth.post('/terms').send({
      categoryId: '00000000-0000-0000-0000-000000000000',
      text: 'Jane Eyre',
    });
    expect(response.status).toBe(400);
    expect(termService.createTerm).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      'Jane Eyre',
    );
  });

  test('fails on unknown properties in body', async () => {
    const response = await api.auth.post('/terms').send({
      categoryId: '00000000-0000-0000-0000-000000000000',
      text: 'Jane Eyre',
      additionalProperty: 'additional property',
    });
    expect(response.status).toBe(400);
    expect(termService.createTerm).not.toHaveBeenCalled();
  });
});
