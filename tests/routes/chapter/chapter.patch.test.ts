import CustomNotFoundError from '../../../src/errors/custom-not-found-error';
import { api } from '../../helpers/request';
import { chapterService } from '../../../src/services/chapter.service';
import { convertDates } from '../../helpers/convert-dates';
import mockChapterText from '../../fixtures/jane-eyre-chapter-i';
import mockUpdatedChapter from '../../fixtures/query-results/chapter/update';

jest.mock('../../../src/services/chapter.service');

const mockedService = jest.mocked(chapterService);

beforeEach(() => jest.clearAllMocks());

describe('PATCH /chapters/:id', () => {
  test('calls chapterService.updateChapter and returns chapter', async () => {
    mockedService.updateChapter.mockResolvedValue(mockUpdatedChapter);

    const response = await api.auth
      .patch('/chapters/00000000-0000-0000-0000-000000000000')
      .send({ title: 'CHAPTER I - UPDATED' });
    expect(response.status).toBe(201);
    expect(response.body).toEqual(convertDates(mockUpdatedChapter));
    expect(chapterService.updateChapter).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      'CHAPTER I - UPDATED',
    );
  });

  test('fails on invalid chapter ID', async () => {
    const response = await api.auth
      .patch('/chapters/00000000-0000-0000-0000-00000000000')
      .send({ title: 'CHAPTER I - UPDATED' });
    expect(response.status).toBe(400);
    expect(chapterService.updateChapter).not.toHaveBeenCalled();
  });

  test('fails when chapter with ID does not exist', async () => {
    mockedService.updateChapter.mockImplementation(() => {
      throw new CustomNotFoundError();
    });

    const response = await api.auth
      .patch('/chapters/00000000-0000-0000-0000-000000000000')
      .send({ title: 'CHAPTER I - UPDATED' });
    expect(response.status).toBe(404);
    expect(chapterService.updateChapter).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      'CHAPTER I - UPDATED',
    );
  });

  test('fails on missing title', async () => {
    const response = await api.auth
      .patch('/chapters/00000000-0000-0000-0000-000000000000')
      .send({});
    expect(response.status).toBe(400);
    expect(chapterService.updateChapter).not.toHaveBeenCalled();
  });

  test('fails on text property in body', async () => {
    const response = await api.auth
      .patch('/chapters/00000000-0000-0000-0000-000000000000')
      .send({
        title: 'CHAPTER I',
        text: mockChapterText,
      });
    expect(response.status).toBe(400);
    expect(chapterService.updateChapter).not.toHaveBeenCalled();
  });

  test('fails on unknown properties in body', async () => {
    const response = await api.auth
      .patch('/chapters/00000000-0000-0000-0000-000000000000')
      .send({
        title: 'CHAPTER I',
        additionalProperty: 'additional property',
      });
    expect(response.status).toBe(400);
    expect(chapterService.updateChapter).not.toHaveBeenCalled();
  });
});
