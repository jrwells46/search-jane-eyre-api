import CustomBadRequestError from '../../../src/errors/custom-bad-request.error';
import CustomNotFoundError from '../../../src/errors/custom-not-found-error';
import { api } from '../../helpers/request';
import { chapterService } from '../../../src/services/chapter.service';

jest.mock('../../../src/services/chapter.service');

const mockedService = jest.mocked(chapterService);

beforeEach(() => jest.clearAllMocks());

describe('DELETE /chapters/:id', () => {
  test('calls chapterService.deleteChapter and returns empty body', async () => {
    mockedService.deleteChapter.mockResolvedValue();

    const response = await api.auth.delete(
      '/chapters/00000000-0000-0000-0000-000000000000',
    );
    expect(response.status).toBe(204);
    expect(response.body).toEqual({});
    expect(chapterService.deleteChapter).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
    );
  });

  test('fails on invalid chapter ID', async () => {
    const response = await api.auth.delete(
      '/chapters/00000000-0000-0000-0000-00000000000',
    );
    expect(response.status).toBe(400);
    expect(chapterService.deleteChapter).not.toHaveBeenCalled();
  });

  test('fails when chapter with ID does not exist', async () => {
    mockedService.deleteChapter.mockImplementation(() => {
      throw new CustomNotFoundError();
    });

    const response = await api.auth.delete(
      '/chapters/00000000-0000-0000-0000-000000000000',
    );
    expect(response.status).toBe(404);
    expect(chapterService.deleteChapter).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
    );
  });

  test('fails when chapter has paragraphs associated to it', async () => {
    mockedService.deleteChapter.mockImplementation(() => {
      throw new CustomBadRequestError();
    });

    const response = await api.auth.delete(
      '/chapters/00000000-0000-0000-0000-000000000000',
    );
    expect(response.status).toBe(400);
    expect(chapterService.deleteChapter).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
    );
  });
});
