import { api } from '../../helpers/request';
import { convertDates } from '../../helpers/convert-dates';
import mockCreatedWords from '../../fixtures/query-results/word/insert';
import mockPrunedWords from '../../fixtures/query-results/word/delete';
import { wordService } from '../../../src/services/word.service';

jest.mock('../../../src/services/word.service');

const mockedService = jest.mocked(wordService);

beforeEach(() => jest.clearAllMocks());

describe('POST /words/generate', () => {
  test('calls wordService.generateWords and returns words', async () => {
    mockedService.generateWords.mockResolvedValue(mockCreatedWords);

    const response = await api.auth.post('/words/generate').send({ batch: 10 });
    expect(response.status).toBe(201);
    expect(response.body).toEqual(convertDates(mockCreatedWords));
    expect(wordService.generateWords).toHaveBeenCalledWith(10);
  });

  test('fails on missing batch', async () => {
    const response = await api.auth.post('/words/generate').send({});
    expect(response.status).toBe(400);
    expect(wordService.generateWords).not.toHaveBeenCalled();
  });

  test('fails on invalid batch (zero)', async () => {
    const response = await api.auth.post('/words/generate').send({ batch: 0 });
    expect(response.status).toBe(400);
    expect(wordService.generateWords).not.toHaveBeenCalled();
  });

  test('fails on invalid batch (negative integer)', async () => {
    const response = await api.auth.post('/words/generate').send({ batch: -1 });
    expect(response.status).toBe(400);
    expect(wordService.generateWords).not.toHaveBeenCalled();
  });

  test('fails on unknown properties in body', async () => {
    const response = await api.auth
      .post('/words/generate')
      .send({ batch: 10, additionalProperty: 'additional property' });
    expect(response.status).toBe(400);
    expect(wordService.generateWords).not.toHaveBeenCalled();
  });
});

describe('POST /words/prune', () => {
  test('calls wordService.prune and returns words', async () => {
    mockedService.pruneWords.mockResolvedValue(mockPrunedWords);

    const response = await api.auth.post('/words/prune').send({ batch: 10 });
    expect(response.status).toBe(201);
    expect(response.body).toEqual(convertDates(mockPrunedWords));
    expect(wordService.pruneWords).toHaveBeenCalledWith(10);
  });

  test('fails on missing batch', async () => {
    const response = await api.auth.post('/words/prune').send({});
    expect(response.status).toBe(400);
    expect(wordService.pruneWords).not.toHaveBeenCalled();
  });

  test('fails on invalid batch (zero)', async () => {
    const response = await api.auth.post('/words/prune').send({ batch: 0 });
    expect(response.status).toBe(400);
    expect(wordService.pruneWords).not.toHaveBeenCalled();
  });

  test('fails on invalid batch (negative integer)', async () => {
    const response = await api.auth.post('/words/prune').send({ batch: -1 });
    expect(response.status).toBe(400);
    expect(wordService.pruneWords).not.toHaveBeenCalled();
  });

  test('fails on unknown properties in body', async () => {
    const response = await api.auth
      .post('/words/prune')
      .send({ batch: 10, additionalProperty: 'additional property' });
    expect(response.status).toBe(400);
    expect(wordService.pruneWords).not.toHaveBeenCalled();
  });
});
