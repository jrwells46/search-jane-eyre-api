import CustomNotFoundError from '../../../src/errors/custom-not-found-error';
import { api } from '../../helpers/request';
import { chapterService } from '../../../src/services/chapter.service';
import { convertDates } from '../../helpers/convert-dates';
import mockChapterText from '../../fixtures/jane-eyre-chapter-i';
import mockChapters from '../../fixtures/dtos/chapter/get-chapters-dto';
import mockCreatedChapter from '../../fixtures/dtos/chapter/create-chapter-dto';

jest.mock('../../../src/services/chapter.service');

const mockedService = jest.mocked(chapterService);

beforeEach(() => jest.clearAllMocks());

describe('POST /chapters', () => {
  test('calls chapterService.createChapter and returns chapter', async () => {
    mockedService.createChapter.mockResolvedValue(mockCreatedChapter);

    const response = await api.auth.post('/chapters').send({
      title: 'CHAPTER I',
      text: mockChapterText,
    });
    expect(response.status).toBe(201);
    expect(response.body).toEqual(convertDates(mockCreatedChapter));
    expect(chapterService.createChapter).toHaveBeenCalled();
  });

  test('fails on missing title', async () => {
    const response = await api.auth
      .post('/chapters')
      .send({ text: mockChapterText });
    expect(response.status).toBe(400);
    expect(chapterService.createChapter).not.toHaveBeenCalled();
  });

  test('fails on missing text', async () => {
    const response = await api.auth
      .post('/chapters')
      .send({ title: 'CHAPTER I' });
    expect(response.status).toBe(400);
    expect(chapterService.createChapter).not.toHaveBeenCalled();
  });

  test('fails on unknown properties in body', async () => {
    const response = await api.auth.post('/chapters').send({
      title: 'CHAPTER I',
      text: mockChapterText,
      additionalProperty: 'additional property',
    });
    expect(response.status).toBe(400);
    expect(chapterService.createChapter).not.toHaveBeenCalled();
  });
});

describe('POST /chapters/:id/reorder/:direction', () => {
  test('calls chapterService.reorderChapter with UP and returns chapter list', async () => {
    mockedService.reorderChapter.mockResolvedValue(mockChapters);

    const response = await api.auth.post(
      '/chapters/00000000-0000-0000-0000-000000000000/reorder/UP',
    );
    expect(response.status).toBe(201);
    expect(response.body).toEqual(convertDates(mockChapters));
    expect(chapterService.reorderChapter).toHaveBeenCalled();
  });

  test('calls chapterService.reorderChapter with DOWN and returns chapter list', async () => {
    mockedService.reorderChapter.mockResolvedValue(mockChapters);

    const response = await api.auth.post(
      '/chapters/00000000-0000-0000-0000-000000000000/reorder/DOWN',
    );
    expect(response.status).toBe(201);
    expect(response.body).toEqual(convertDates(mockChapters));
    expect(chapterService.reorderChapter).toHaveBeenCalled();
  });

  test('calls chapterService.reorderChapter with up and returns chapter list', async () => {
    mockedService.reorderChapter.mockResolvedValue(mockChapters);

    const response = await api.auth.post(
      '/chapters/00000000-0000-0000-0000-000000000000/reorder/up',
    );
    expect(response.status).toBe(201);
    expect(response.body).toEqual(convertDates(mockChapters));
    expect(chapterService.reorderChapter).toHaveBeenCalled();
  });

  test('calls chapterService.reorderChapter with down and returns chapter list', async () => {
    mockedService.reorderChapter.mockResolvedValue(mockChapters);

    const response = await api.auth.post(
      '/chapters/00000000-0000-0000-0000-000000000000/reorder/down',
    );
    expect(response.status).toBe(201);
    expect(response.body).toEqual(convertDates(mockChapters));
    expect(chapterService.reorderChapter).toHaveBeenCalled();
  });

  test('fails on invalid chapter ID', async () => {
    const response = await api.auth.post(
      '/chapters/00000000-0000-0000-0000-00000000000/reorder/UP',
    );
    expect(response.status).toBe(400);
    expect(chapterService.reorderChapter).not.toHaveBeenCalled();
  });

  test('fails when chapter with ID does not exist', async () => {
    mockedService.reorderChapter.mockImplementation(() => {
      throw new CustomNotFoundError();
    });

    const response = await api.auth.post(
      '/chapters/00000000-0000-0000-0000-000000000000/reorder/UP',
    );
    expect(response.status).toBe(404);
    expect(chapterService.reorderChapter).toHaveBeenCalled();
  });

  test('fails when direction is not up or down', async () => {
    const response = await api.auth.post(
      '/chapters/00000000-0000-0000-0000-000000000000/reorder/SIDEWAYS',
    );
    expect(response.status).toBe(400);
    expect(chapterService.reorderChapter).not.toHaveBeenCalled();
  });
});
