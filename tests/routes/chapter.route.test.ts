import type {
  GetAllChaptersDto,
  GetChapterDto,
} from '../../src/dtos/chapter.dto.js';
import chapterRouter from '../../src/routes/chapter.route';
import { chapterService } from '../../src/services/chapter.service';
import createTestAgent from '../helpers/create-test-agent';

const api = createTestAgent('/chapters', chapterRouter);

jest.mock('../../src/services/chapter.service');

const mockedService = jest.mocked(chapterService);

describe('chapter router', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('GET /chapters', () => {
    const mockChapters = [{ id: '123', title: 'Chapter One' }];
    mockedService.getAllChapters.mockImplementation(() =>
      Promise.resolve(mockChapters as GetAllChaptersDto),
    );

    test('calls chapterService.getAllChapters and returns chapters', async () => {
      const response = await api.get('/chapters');
      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockChapters);
      expect(chapterService.getAllChapters).toHaveBeenCalled();
    });
  });

  describe('GET /chapters/:id', () => {
    const mockChapter = {
      id: '123',
      title: 'Chapter One',
      paragraphs: [{ id: '234', text: 'My name is Ismail' }],
    };
    mockedService.getChapterById.mockImplementation((_id) =>
      Promise.resolve(mockChapter as GetChapterDto),
    );

    test('calls chapterService.getChapterById and returns chapter', async () => {
      const response = await api.get(
        '/chapters/00000000-0000-0000-0000-000000000000',
      );
      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockChapter);
      expect(chapterService.getChapterById).toHaveBeenCalled();
    });

    test('fails on invalid chapter ID', async () => {
      const response = await api.get(
        '/chapters/00000000-0000-0000-0000-00000000000',
      );
      expect(response.status).toBe(400);
      expect(chapterService.getChapterById).not.toHaveBeenCalled();
    });
  });
});
