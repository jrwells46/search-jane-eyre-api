import CustomNotFoundError from '../../../src/errors/custom-not-found-error';
import { api } from '../../helpers/request';
import { chapterService } from '../../../src/services/chapter.service';
import { convertDates } from '../../helpers/convert-dates';
import mockChapter from '../../fixtures/dtos/chapter/get-chapter-by-id-dto';
import mockChapters from '../../fixtures/query-results/chapter/get-all';

jest.mock('../../../src/services/chapter.service');

const mockedService = jest.mocked(chapterService);

beforeEach(() => jest.clearAllMocks());

describe('GET /chapters', () => {
  test('calls chapterService.getAllChapters and returns chapters', async () => {
    mockedService.getAllChapters.mockResolvedValue(mockChapters);

    const response = await api.auth.get('/chapters');
    expect(response.status).toBe(200);
    expect(response.body).toEqual(convertDates(mockChapters));
    expect(chapterService.getAllChapters).toHaveBeenCalledWith();
  });
});

describe('GET /chapters/:id', () => {
  test('calls chapterService.getChapterById and returns chapter', async () => {
    mockedService.getChapterById.mockResolvedValue(mockChapter);

    const response = await api.auth.get(
      '/chapters/00000000-0000-0000-0000-000000000000',
    );
    expect(response.status).toBe(200);
    expect(response.body).toEqual(convertDates(mockChapter));
    expect(chapterService.getChapterById).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
    );
  });

  test('fails on invalid chapter ID', async () => {
    const response = await api.auth.get(
      '/chapters/00000000-0000-0000-0000-00000000000',
    );
    expect(response.status).toBe(400);
    expect(chapterService.getChapterById).not.toHaveBeenCalled();
  });

  test('fails when chapter with ID does not exist', async () => {
    mockedService.getChapterById.mockImplementation(() => {
      throw new CustomNotFoundError();
    });

    const response = await api.auth.get(
      '/chapters/00000000-0000-0000-0000-000000000000',
    );
    expect(response.status).toBe(404);
    expect(chapterService.getChapterById).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
    );
  });
});
