import { api } from '../../helpers/request';
import { chapterService } from '../../../src/services/chapter.service';
import { convertDates } from '../../helpers/convert-dates';
import mockChapterText from '../../fixtures/jane-eyre-chapter-i';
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
