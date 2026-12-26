import CustomNotFoundError from '../../../src/errors/custom-not-found-error';
import { WordStatus } from '../../../generated/prisma/enums';
import { api } from '../../helpers/request';
import { convertDates } from '../../helpers/convert-dates';
import mockWords from '../../fixtures/query-results/word/update';
import { wordService } from '../../../src/services/word.service';

jest.mock('../../../src/services/word.service');

const mockedService = jest.mocked(wordService);

beforeEach(() => jest.clearAllMocks());

describe('PATCH /words/:id', () => {
  test('calls wordService.updateWord with status NEW', async () => {
    mockedService.updateWord.mockResolvedValue(mockWords[0]);

    const response = await api.auth
      .patch('/words/00000000-0000-0000-0000-000000000000')
      .send({ status: 'NEW' });
    expect(response.status).toBe(201);
    expect(response.body).toEqual(convertDates(mockWords[0]));
    expect(wordService.updateWord).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      WordStatus.NEW,
    );
  });

  test('calls wordService.updateWord with status CATEGORIZABLE', async () => {
    mockedService.updateWord.mockResolvedValue(mockWords[1]);

    const response = await api.auth
      .patch('/words/00000000-0000-0000-0000-000000000000')
      .send({ status: 'CATEGORIZABLE' });
    expect(response.status).toBe(201);
    expect(response.body).toEqual(convertDates(mockWords[1]));
    expect(wordService.updateWord).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      WordStatus.CATEGORIZABLE,
    );
  });

  test('calls wordService.updateWord with status NONCATEGORIZABLE', async () => {
    mockedService.updateWord.mockResolvedValue(mockWords[2]);

    const response = await api.auth
      .patch('/words/00000000-0000-0000-0000-000000000000')
      .send({ status: 'NONCATEGORIZABLE' });
    expect(response.status).toBe(201);
    expect(response.body).toEqual(convertDates(mockWords[2]));
    expect(wordService.updateWord).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      WordStatus.NONCATEGORIZABLE,
    );
  });

  test('fails on invalid word ID', async () => {
    const response = await api.auth
      .patch('/words/00000000-0000-0000-0000-00000000000')
      .send({ status: WordStatus.NEW });
    expect(response.status).toBe(400);
    expect(wordService.updateWord).not.toHaveBeenCalled();
  });

  test('fails when paragraph with chapter ID or ID does not exist', async () => {
    mockedService.updateWord.mockImplementation(() => {
      throw new CustomNotFoundError();
    });

    const response = await api.auth
      .patch('/words/00000000-0000-0000-0000-000000000000')
      .send({ status: WordStatus.NEW });
    expect(response.status).toBe(404);
    expect(wordService.updateWord).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      WordStatus.NEW,
    );
  });

  test('fails on invalid status value', async () => {
    const response = await api.auth
      .patch('/words/00000000-0000-0000-0000-000000000000')
      .send({ status: 'CATEGORISABLE' });
    expect(response.status).toBe(400);
    expect(wordService.updateWord).not.toHaveBeenCalled();
  });

  test('fails on text property in body', async () => {
    const response = await api.auth
      .patch('/words/00000000-0000-0000-0000-000000000000')
      .send({ status: WordStatus.NEW, text: 'GRAPEFRUIT' });
    expect(response.status).toBe(400);
    expect(wordService.updateWord).not.toHaveBeenCalled();
  });

  test('fails on unknown properties in body', async () => {
    const response = await api.auth
      .patch('/words/00000000-0000-0000-0000-000000000000')
      .send({
        status: WordStatus.NEW,
        additionalProperty: 'additional property',
      });
    expect(response.status).toBe(400);
    expect(wordService.updateWord).not.toHaveBeenCalled();
  });
});
