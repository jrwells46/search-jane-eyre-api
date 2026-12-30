import CustomNotFoundError from '../../../src/errors/custom-not-found-error';
import { LinkType } from '../../../src/enums/term.enums';
import { api } from '../../helpers/request';
import { convertDates } from '../../helpers/convert-dates';
import { filterMockByIndex } from '../../helpers/filter-mock-by-index';
import mockTerm from '../../fixtures/dtos/term/get-term-by-id-dto';
import { termService } from '../../../src/services/term.service';

jest.mock('../../../src/services/term.service');

const mockedService = jest.mocked(termService);

beforeEach(() => jest.clearAllMocks());

describe('GET /terms/:id', () => {
  test('calls termService.getTermById with no params and returns term', async () => {
    mockedService.getTermById.mockResolvedValue(mockTerm);

    const response = await api.auth.get(
      '/terms/00000000-0000-0000-0000-000000000000',
    );
    expect(response.status).toBe(200);
    expect(response.body).toEqual(convertDates(mockTerm));
    expect(termService.getTermById).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      LinkType.All,
      20,
    );
  });

  test('calls termService.getTermById with link=TERM', async () => {
    const paragraphs = filterMockByIndex(mockTerm.paragraphs)(0);
    mockedService.getTermById.mockResolvedValue({ ...mockTerm, paragraphs });

    const response = await api.auth
      .get('/terms/00000000-0000-0000-0000-000000000000')
      .query({ link: 'TERM' });
    expect(response.status).toBe(200);
    expect(response.body).toEqual(convertDates({ ...mockTerm, paragraphs }));
    expect(termService.getTermById).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      LinkType.Term,
      20,
    );
  });

  test('calls termService.getTermById with link=ANY', async () => {
    const paragraphs = filterMockByIndex(mockTerm.paragraphs)(0, 3);
    mockedService.getTermById.mockResolvedValue({ ...mockTerm, paragraphs });

    const response = await api.auth
      .get('/terms/00000000-0000-0000-0000-000000000000')
      .query({ link: 'ANY' });
    expect(response.status).toBe(200);
    expect(response.body).toEqual(convertDates({ ...mockTerm, paragraphs }));
    expect(termService.getTermById).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      LinkType.Any,
      20,
    );
  });

  test('calls termService.getTermById with link=NONE', async () => {
    const paragraphs = filterMockByIndex(mockTerm.paragraphs)(1, 2, 4);
    mockedService.getTermById.mockResolvedValue({ ...mockTerm, paragraphs });

    const response = await api.auth
      .get('/terms/00000000-0000-0000-0000-000000000000')
      .query({ link: 'NONE' });
    expect(response.status).toBe(200);
    expect(response.body).toEqual(convertDates({ ...mockTerm, paragraphs }));
    expect(termService.getTermById).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      LinkType.None,
      20,
    );
  });

  test('calls termService.getTermById with link=ALL', async () => {
    mockedService.getTermById.mockResolvedValue(mockTerm);

    const response = await api.auth
      .get('/terms/00000000-0000-0000-0000-000000000000')
      .query({ link: 'ALL' });
    expect(response.status).toBe(200);
    expect(response.body).toEqual(convertDates(mockTerm));
    expect(termService.getTermById).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      LinkType.All,
      20,
    );
  });

  test('calls termService.getTermById with link=term', async () => {
    const paragraphs = filterMockByIndex(mockTerm.paragraphs)(0);
    mockedService.getTermById.mockResolvedValue({ ...mockTerm, paragraphs });

    const response = await api.auth
      .get('/terms/00000000-0000-0000-0000-000000000000')
      .query({ link: 'term' });
    expect(response.status).toBe(200);
    expect(response.body).toEqual(convertDates({ ...mockTerm, paragraphs }));
    expect(termService.getTermById).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      LinkType.Term,
      20,
    );
  });

  test('calls termService.getTermById with link=any', async () => {
    const paragraphs = filterMockByIndex(mockTerm.paragraphs)(0, 3);
    mockedService.getTermById.mockResolvedValue({ ...mockTerm, paragraphs });

    const response = await api.auth
      .get('/terms/00000000-0000-0000-0000-000000000000')
      .query({ link: 'any' });
    expect(response.status).toBe(200);
    expect(response.body).toEqual(convertDates({ ...mockTerm, paragraphs }));
    expect(termService.getTermById).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      LinkType.Any,
      20,
    );
  });

  test('calls termService.getTermById with link=none', async () => {
    const paragraphs = filterMockByIndex(mockTerm.paragraphs)(1, 2, 4);
    mockedService.getTermById.mockResolvedValue({ ...mockTerm, paragraphs });

    const response = await api.auth
      .get('/terms/00000000-0000-0000-0000-000000000000')
      .query({ link: 'none' });
    expect(response.status).toBe(200);
    expect(response.body).toEqual(convertDates({ ...mockTerm, paragraphs }));
    expect(termService.getTermById).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      LinkType.None,
      20,
    );
  });

  test('calls termService.getTermById with link=all', async () => {
    mockedService.getTermById.mockResolvedValue(mockTerm);

    const response = await api.auth
      .get('/terms/00000000-0000-0000-0000-000000000000')
      .query({ link: 'all' });
    expect(response.status).toBe(200);
    expect(response.body).toEqual(convertDates(mockTerm));
    expect(termService.getTermById).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      LinkType.All,
      20,
    );
  });

  test('calls termService.getTermById with batch', async () => {
    const paragraphs = filterMockByIndex(mockTerm.paragraphs)(0, 1, 2);
    mockedService.getTermById.mockResolvedValue({ ...mockTerm, paragraphs });

    const response = await api.auth
      .get('/terms/00000000-0000-0000-0000-000000000000')
      .query({ batch: '3' });
    expect(response.status).toBe(200);
    expect(response.body).toEqual(convertDates({ ...mockTerm, paragraphs }));
    expect(termService.getTermById).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      LinkType.All,
      3,
    );
  });

  test('calls termService.getTermById with all params', async () => {
    const paragraphs = filterMockByIndex(mockTerm.paragraphs)(0, 1, 2);
    mockedService.getTermById.mockResolvedValue({ ...mockTerm, paragraphs });

    const response = await api.auth
      .get('/terms/00000000-0000-0000-0000-000000000000')
      .query({ link: 'ALL', batch: '3' });
    expect(response.status).toBe(200);
    expect(response.body).toEqual(convertDates({ ...mockTerm, paragraphs }));
    expect(termService.getTermById).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      LinkType.All,
      3,
    );
  });

  test('fails on invalid term ID', async () => {
    const response = await api.auth.get(
      '/terms/00000000-0000-0000-0000-00000000000',
    );
    expect(response.status).toBe(400);
    expect(termService.getTermById).not.toHaveBeenCalled();
  });

  test('fails on termId that cannot be found', async () => {
    mockedService.getTermById.mockImplementation(() => {
      throw new CustomNotFoundError();
    });

    const response = await api.auth.get(
      '/terms/00000000-0000-0000-0000-000000000000',
    );
    expect(response.status).toBe(404);
    expect(termService.getTermById).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      LinkType.All,
      20,
    );
  });

  test('fails on invalid link value', async () => {
    const response = await api.auth
      .get('/terms/00000000-0000-0000-0000-00000000000')
      .query({ link: 'AWL' });
    expect(response.status).toBe(400);
    expect(termService.getTermById).not.toHaveBeenCalled();
  });

  test('fails on invalid batch value (zero)', async () => {
    const response = await api.auth
      .get('/terms/00000000-0000-0000-0000-00000000000')
      .query({ batch: '0' });
    expect(response.status).toBe(400);
    expect(termService.getTermById).not.toHaveBeenCalled();
  });

  test('fails on invalid batch value (non-integer)', async () => {
    const response = await api.auth
      .get('/terms/00000000-0000-0000-0000-00000000000')
      .query({ batch: 'five' });
    expect(response.status).toBe(400);
    expect(termService.getTermById).not.toHaveBeenCalled();
  });
});
