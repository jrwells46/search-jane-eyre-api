import { WordStatus } from '../../../generated/prisma/enums';
import { api } from '../../helpers/request';
import { convertDates } from '../../helpers/convert-dates';
import { filterMockByIndex } from '../../helpers/filter-mock-by-index';
import mockSearchedWords from '../../fixtures/query-results/word/search';
import { wordService } from '../../../src/services/word.service';

jest.mock('../../../src/services/word.service');

const mockedService = jest.mocked(wordService);

beforeEach(() => jest.clearAllMocks());

describe('GET /words', () => {
  test('calls wordService.searchWords without params and returns words', async () => {
    mockedService.searchWords.mockResolvedValue(mockSearchedWords);

    const response = await api.auth.get('/words');
    expect(response.status).toBe(200);
    expect(response.body).toEqual(convertDates(mockSearchedWords));
    expect(wordService.searchWords).toHaveBeenCalledWith('', 20, null);
  });

  test('calls wordService.searchWords with query', async () => {
    const mockWords = filterMockByIndex(mockSearchedWords)(1, 5);
    mockedService.searchWords.mockResolvedValue(mockWords);

    const response = await api.auth.get('/words').query({ query: 'ac' });
    expect(response.status).toBe(200);
    expect(response.body).toEqual(convertDates(mockWords));
    expect(wordService.searchWords).toHaveBeenCalledWith('AC', 20, null);
  });

  test('calls wordService.searchWords with batch', async () => {
    const mockWords = filterMockByIndex(mockSearchedWords)(0, 1, 2, 3, 4);
    mockedService.searchWords.mockResolvedValue(mockWords);

    const response = await api.auth.get('/words').query({ batch: '5' });
    expect(response.status).toBe(200);
    expect(response.body).toEqual(convertDates(mockWords));
    expect(wordService.searchWords).toHaveBeenCalledWith('', 5, null);
  });

  test('calls wordService.searchWords with status=NEW', async () => {
    const mockWords = filterMockByIndex(mockSearchedWords)(0, 1, 8);
    mockedService.searchWords.mockResolvedValue(mockWords);

    const response = await api.auth.get('/words').query({ status: 'NEW' });
    expect(response.status).toBe(200);
    expect(response.body).toEqual(convertDates(mockWords));
    expect(wordService.searchWords).toHaveBeenCalledWith(
      '',
      20,
      WordStatus.NEW,
    );
  });

  test('calls wordService.searchWords with status=CATEGORIZABLE', async () => {
    const mockWords = filterMockByIndex(mockSearchedWords)(5, 7);
    mockedService.searchWords.mockResolvedValue(mockWords);

    const response = await api.auth
      .get('/words')
      .query({ status: 'CATEGORIZABLE' });
    expect(response.status).toBe(200);
    expect(response.body).toEqual(convertDates(mockWords));
    expect(wordService.searchWords).toHaveBeenCalledWith(
      '',
      20,
      WordStatus.CATEGORIZABLE,
    );
  });

  test('calls wordService.searchWords with status=NONCATEGORIZABLE', async () => {
    const mockWords = filterMockByIndex(mockSearchedWords)(2, 3, 4, 6, 9);
    mockedService.searchWords.mockResolvedValue(mockWords);

    const response = await api.auth
      .get('/words')
      .query({ status: 'NONCATEGORIZABLE' });
    expect(response.status).toBe(200);
    expect(response.body).toEqual(convertDates(mockWords));
    expect(wordService.searchWords).toHaveBeenCalledWith(
      '',
      20,
      WordStatus.NONCATEGORIZABLE,
    );
  });

  test('calls wordService.searchWords with status=new', async () => {
    const mockWords = filterMockByIndex(mockSearchedWords)(0, 1, 8);
    mockedService.searchWords.mockResolvedValue(mockWords);

    const response = await api.auth.get('/words').query({ status: 'new' });
    expect(response.status).toBe(200);
    expect(response.body).toEqual(convertDates(mockWords));
    expect(wordService.searchWords).toHaveBeenCalledWith(
      '',
      20,
      WordStatus.NEW,
    );
  });

  test('calls wordService.searchWords with status=categorizable', async () => {
    const mockWords = filterMockByIndex(mockSearchedWords)(5, 7);
    mockedService.searchWords.mockResolvedValue(mockWords);

    const response = await api.auth
      .get('/words')
      .query({ status: 'categorizable' });
    expect(response.status).toBe(200);
    expect(response.body).toEqual(convertDates(mockWords));
    expect(wordService.searchWords).toHaveBeenCalledWith(
      '',
      20,
      WordStatus.CATEGORIZABLE,
    );
  });

  test('calls wordService.searchWords with status=noncategorizable', async () => {
    const mockWords = filterMockByIndex(mockSearchedWords)(2, 3, 4, 6, 9);
    mockedService.searchWords.mockResolvedValue(mockWords);

    const response = await api.auth
      .get('/words')
      .query({ status: 'noncategorizable' });
    expect(response.status).toBe(200);
    expect(response.body).toEqual(convertDates(mockWords));
    expect(wordService.searchWords).toHaveBeenCalledWith(
      '',
      20,
      WordStatus.NONCATEGORIZABLE,
    );
  });

  test('calls wordService.searchWords with all params', async () => {
    const mockWords = filterMockByIndex(mockSearchedWords)(6);
    mockedService.searchWords.mockResolvedValue(mockWords);

    const response = await api.auth
      .get('/words')
      .query({ query: 'b', batch: 1, status: 'NONCATEGORIZABLE' });
    expect(response.status).toBe(200);
    expect(response.body).toEqual(convertDates(mockWords));
    expect(wordService.searchWords).toHaveBeenCalledWith(
      'B',
      1,
      WordStatus.NONCATEGORIZABLE,
    );
  });

  test('fails on invalid batch value (zero)', async () => {
    const response = await api.auth.get('/words').query({ batch: '0' });
    expect(response.status).toBe(400);
    expect(wordService.searchWords).not.toHaveBeenCalled();
  });

  test('fails on invalid batch value (non-integer)', async () => {
    const response = await api.auth.get('/words').query({ batch: 'five' });
    expect(response.status).toBe(400);
    expect(wordService.searchWords).not.toHaveBeenCalled();
  });

  test('fails on invalid status value', async () => {
    const response = await api.auth
      .get('/words')
      .query({ status: 'CATEGORISABLE' });
    expect(response.status).toBe(400);
    expect(wordService.searchWords).not.toHaveBeenCalled();
  });
});
