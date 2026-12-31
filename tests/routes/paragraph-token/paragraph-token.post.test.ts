import CustomBadRequestError from '../../../src/errors/custom-bad-request.error';
import CustomNotFoundError from '../../../src/errors/custom-not-found-error';
import { api } from '../../helpers/request';
import { convertDates } from '../../helpers/convert-dates';
import mockCreatedTokens from '../../fixtures/query-results/paragraph-token/create-many';
import mockRestoredTokens from '../../fixtures/query-results/paragraph-token/delete-all-in-paragraph';
import { paragraphTokenService } from '../../../src/services/paragraph-token.service';

jest.mock('../../../src/services/paragraph-token.service');

const mockedService = jest.mocked(paragraphTokenService);

beforeEach(() => jest.clearAllMocks());

describe('POST /paragraph-tokens/:id/tokenize', () => {
  test('calls paragraphTokenService.tokenize and returns paragraphTokens', async () => {
    mockedService.tokenize.mockResolvedValue(mockCreatedTokens.termInMiddle);

    const response = await api.auth
      .post('/paragraph-tokens/00000000-0000-0000-0000-000000000000/tokenize')
      .send({ termId: '11111111-1111-4111-8111-111111111111', matchIndex: 0 });
    expect(response.status).toBe(201);
    expect(response.body).toEqual(convertDates(mockCreatedTokens.termInMiddle));
    expect(paragraphTokenService.tokenize).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      '11111111-1111-4111-8111-111111111111',
      0,
    );
  });

  test('fails on invalid paragraph token ID', async () => {
    const response = await api.auth
      .post('/paragraph-tokens/00000000-0000-0000-0000-00000000000/tokenize')
      .send({ termId: '11111111-1111-4111-8111-111111111111', matchIndex: 0 });
    expect(response.status).toBe(400);
    expect(paragraphTokenService.tokenize).not.toHaveBeenCalled();
  });

  test('fails on missing termId', async () => {
    const response = await api.auth
      .post('/paragraph-tokens/00000000-0000-0000-0000-000000000000/tokenize')
      .send({ matchIndex: 0 });
    expect(response.status).toBe(400);
    expect(paragraphTokenService.tokenize).not.toHaveBeenCalled();
  });

  test('fails on missing matchIndex', async () => {
    const response = await api.auth
      .post('/paragraph-tokens/00000000-0000-0000-0000-000000000000/tokenize')
      .send({ termId: '11111111-1111-4111-8111-111111111111' });
    expect(response.status).toBe(400);
    expect(paragraphTokenService.tokenize).not.toHaveBeenCalled();
  });

  test('fails on invalid termId', async () => {
    const response = await api.auth
      .post('/paragraph-tokens/00000000-0000-0000-0000-000000000000/tokenize')
      .send({ termId: '11111111-1111-4111-8111-11111111111', matchIndex: 0 });
    expect(response.status).toBe(400);
    expect(paragraphTokenService.tokenize).not.toHaveBeenCalled();
  });

  test('fails on invalid matchIndex (negative integer)', async () => {
    const response = await api.auth
      .post('/paragraph-tokens/00000000-0000-0000-0000-000000000000/tokenize')
      .send({ termId: '11111111-1111-4111-8111-111111111111', matchIndex: -1 });
    expect(response.status).toBe(400);
    expect(paragraphTokenService.tokenize).not.toHaveBeenCalled();
  });

  test('fails on invalid matchIndex (non-integer)', async () => {
    const response = await api.auth
      .post('/paragraph-tokens/00000000-0000-0000-0000-000000000000/tokenize')
      .send({
        termId: '11111111-1111-4111-8111-111111111111',
        matchIndex: 'zero',
      });
    expect(response.status).toBe(400);
    expect(paragraphTokenService.tokenize).not.toHaveBeenCalled();
  });

  test('fails when service returns NonFoundError', async () => {
    mockedService.tokenize.mockImplementation(() => {
      throw new CustomNotFoundError();
    });

    const response = await api.auth
      .post('/paragraph-tokens/00000000-0000-0000-0000-000000000000/tokenize')
      .send({ termId: '11111111-1111-4111-8111-111111111111', matchIndex: 0 });
    expect(response.status).toBe(404);
    expect(paragraphTokenService.tokenize).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      '11111111-1111-4111-8111-111111111111',
      0,
    );
  });

  test('fails when service returns BadRequestError', async () => {
    mockedService.tokenize.mockImplementation(() => {
      throw new CustomBadRequestError();
    });

    const response = await api.auth
      .post('/paragraph-tokens/00000000-0000-0000-0000-000000000000/tokenize')
      .send({ termId: '11111111-1111-4111-8111-111111111111', matchIndex: 0 });
    expect(response.status).toBe(400);
    expect(paragraphTokenService.tokenize).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      '11111111-1111-4111-8111-111111111111',
      0,
    );
  });

  test('fails on unknown properties in body', async () => {
    const response = await api.auth
      .post('/paragraph-tokens/00000000-0000-0000-0000-000000000000/tokenize')
      .send({
        termId: '11111111-1111-4111-8111-111111111111',
        matchIndex: 0,
        additionalProperty: 'additional property',
      });
    expect(response.status).toBe(400);
    expect(paragraphTokenService.tokenize).not.toHaveBeenCalled();
  });
});

describe('POST /paragraph-tokens/:id/detokenize', () => {
  test('calls paragraphTokenService.detokenize and returns paragraphTokens', async () => {
    mockedService.detokenize.mockResolvedValue(mockRestoredTokens.termInMiddle);

    const response = await api.auth.post(
      '/paragraph-tokens/00000000-0000-0000-0000-000000000000/detokenize',
    );
    expect(response.status).toBe(201);
    expect(response.body).toEqual(
      convertDates(mockRestoredTokens.termInMiddle),
    );
    expect(paragraphTokenService.detokenize).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
    );
  });

  test('fails on invalid paragraph token ID', async () => {
    const response = await api.auth.post(
      '/paragraph-tokens/00000000-0000-0000-0000-00000000000/detokenize',
    );
    expect(response.status).toBe(400);
    expect(paragraphTokenService.detokenize).not.toHaveBeenCalled();
  });

  test('fails on paragraph token ID that cannot be found', async () => {
    mockedService.detokenize.mockImplementation(() => {
      throw new CustomNotFoundError();
    });

    const response = await api.auth.post(
      '/paragraph-tokens/00000000-0000-0000-0000-000000000000/detokenize',
    );
    expect(response.status).toBe(404);
    expect(paragraphTokenService.detokenize).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
    );
  });

  test('fails on paragraph token not associated to a termId', async () => {
    mockedService.detokenize.mockImplementation(() => {
      throw new CustomBadRequestError();
    });

    const response = await api.auth.post(
      '/paragraph-tokens/00000000-0000-0000-0000-000000000000/detokenize',
    );
    expect(response.status).toBe(400);
    expect(paragraphTokenService.detokenize).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
    );
  });

  test('fails on unknown properties in body', async () => {
    const response = await api.auth
      .post('/paragraph-tokens/00000000-0000-0000-0000-000000000000/detokenize')
      .send({ additionalProperty: 'additional property' });
    expect(response.status).toBe(400);
    expect(paragraphTokenService.tokenize).not.toHaveBeenCalled();
  });
});
