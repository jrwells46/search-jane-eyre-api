import { api } from '../helpers/request';
import { chapterService } from '../../src/services/chapter.service';
import { convertDates } from '../helpers/convert-dates';
import mockChapter from '../fixtures/dtos/chapter/get-chapter-dto';
import mockChapterText from '../fixtures/jane-eyre-chapter-i';
import mockChapters from '../fixtures/dtos/chapter/get-chapters-dto';
import mockCreatedChapter from '../fixtures/dtos/chapter/create-chapter-dto';

jest.mock('../../src/services/chapter.service');

const mockedService = jest.mocked(chapterService);

describe('chapter router', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('GET /chapters', () => {
    mockedService.getAllChapters.mockResolvedValue(mockChapters);

    test('calls chapterService.getAllChapters and returns chapters', async () => {
      const response = await api.auth.get('/chapters');
      expect(response.status).toBe(200);
      expect(response.body).toEqual(convertDates(mockChapters));
      expect(chapterService.getAllChapters).toHaveBeenCalled();
    });
  });

  describe('GET /chapters/:id', () => {
    mockedService.getChapterById.mockResolvedValue(mockChapter);

    test('calls chapterService.getChapterById and returns chapter', async () => {
      const response = await api.auth.get(
        '/chapters/00000000-0000-0000-0000-000000000000',
      );
      expect(response.status).toBe(200);
      expect(response.body).toEqual(convertDates(mockChapter));
      expect(chapterService.getChapterById).toHaveBeenCalled();
    });

    test('fails on invalid chapter ID', async () => {
      const response = await api.auth.get(
        '/chapters/00000000-0000-0000-0000-00000000000',
      );
      expect(response.status).toBe(400);
      expect(chapterService.getChapterById).not.toHaveBeenCalled();
    });
  });

  describe('POST /chapters', () => {
    mockedService.createChapter.mockResolvedValue(mockCreatedChapter);

    test('calls chapterService.createChapter and returns chapter', async () => {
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
  });
});
