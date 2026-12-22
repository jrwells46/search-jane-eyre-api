import CustomNotFoundError from '../../../src/errors/custom-not-found-error';
import { api } from '../../helpers/request';
import { paragraphService } from '../../../src/services/paragraph.service';

jest.mock('../../../src/services/paragraph.service');

const mockedService = jest.mocked(paragraphService);

beforeEach(() => jest.clearAllMocks());

describe('DELETE /chapters/:chapterId/paragraphs/:id', () => {
  test('calls paragraphService.deleteParagraphById and returns empty body', async () => {
    mockedService.deleteParagraph.mockResolvedValue();

    const response = await api.auth.delete(
      '/chapters/00000000-0000-0000-0000-000000000000/paragraphs/00000000-0000-0000-0000-000000000000',
    );
    expect(response.status).toBe(204);
    expect(response.body).toEqual({});
    expect(paragraphService.deleteParagraph).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      '00000000-0000-0000-0000-000000000000',
    );
  });

  test('fails on invalid chapter ID', async () => {
    const response = await api.auth.delete(
      '/chapters/00000000-0000-0000-0000-00000000000/paragraphs/00000000-0000-0000-0000-000000000000',
    );
    expect(response.status).toBe(400);
    expect(paragraphService.deleteParagraph).not.toHaveBeenCalled();
  });

  test('fails on invalid paragraph ID', async () => {
    const response = await api.auth.delete(
      '/chapters/00000000-0000-0000-0000-000000000000/paragraphs/00000000-0000-0000-0000-00000000000',
    );
    expect(response.status).toBe(400);
    expect(paragraphService.deleteParagraph).not.toHaveBeenCalled();
  });

  test('fails when paragraph with chapter ID or ID does not exist', async () => {
    mockedService.deleteParagraph.mockImplementation(() => {
      throw new CustomNotFoundError();
    });

    const response = await api.auth.delete(
      '/chapters/00000000-0000-0000-0000-000000000000/paragraphs/00000000-0000-0000-0000-000000000000',
    );
    expect(response.status).toBe(404);
    expect(paragraphService.deleteParagraph).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      '00000000-0000-0000-0000-000000000000',
    );
  });
});
