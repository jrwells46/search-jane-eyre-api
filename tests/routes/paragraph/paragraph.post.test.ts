import CustomNotFoundError from '../../../src/errors/custom-not-found-error';
import { api } from '../../helpers/request';
import { convertDates } from '../../helpers/convert-dates';
import mockCreatedParagraph from '../../fixtures/query-results/paragraph/create';
import mockParagraphText from '../../fixtures/jane-eyre-paragraph';
import mockParagraphs from '../../fixtures/query-results/paragraph/reorder';
import { paragraphService } from '../../../src/services/paragraph.service';

jest.mock('../../../src/services/paragraph.service');

const mockedService = jest.mocked(paragraphService);

beforeEach(() => jest.clearAllMocks());

describe('POST /chapters/:chapterId/paragraphs', () => {
  test('calls paragraphService.createParagraph and returns paragraph', async () => {
    mockedService.createParagraph.mockResolvedValue(mockCreatedParagraph);

    const response = await api.auth
      .post('/chapters/00000000-0000-0000-0000-000000000000/paragraphs')
      .send({ text: mockParagraphText, isVerse: false });
    expect(response.status).toBe(201);
    expect(response.body).toEqual(convertDates(mockCreatedParagraph));
    expect(paragraphService.createParagraph).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      mockParagraphText,
      false,
    );
  });

  test('fails on invalid chapter ID', async () => {
    const response = await api.auth
      .post('/chapters/00000000-0000-0000-0000-00000000000/paragraphs')
      .send({ text: mockParagraphText, isVerse: false });
    expect(response.status).toBe(400);
    expect(paragraphService.createParagraph).not.toHaveBeenCalled();
  });

  test('fails when chapter with ID does not exist', async () => {
    mockedService.createParagraph.mockImplementation(() => {
      throw new CustomNotFoundError();
    });

    const response = await api.auth
      .post('/chapters/00000000-0000-0000-0000-000000000000/paragraphs')
      .send({ text: mockParagraphText, isVerse: false });
    expect(response.status).toBe(404);
    expect(paragraphService.createParagraph).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      mockParagraphText,
      false,
    );
  });

  test('fails on missing text', async () => {
    const response = await api.auth
      .post('/chapters/00000000-0000-0000-0000-000000000000/paragraphs')
      .send({ isVerse: false });
    expect(response.status).toBe(400);
    expect(paragraphService.createParagraph).not.toHaveBeenCalled();
  });

  test('fails on missing isVerse boolean', async () => {
    const response = await api.auth
      .post('/chapters/00000000-0000-0000-0000-000000000000/paragraphs')
      .send({ text: mockParagraphText });
    expect(response.status).toBe(400);
    expect(paragraphService.createParagraph).not.toHaveBeenCalled();
  });

  test('fails on unknown properties in body', async () => {
    const response = await api.auth
      .post('/chapters/00000000-0000-0000-0000-000000000000/paragraphs')
      .send({
        text: mockParagraphText,
        isVerse: false,
        additionalProperty: 'additional property',
      });
    expect(response.status).toBe(400);
    expect(paragraphService.createParagraph).not.toHaveBeenCalled();
  });

  test('leading and trailing whitespace is trimmed', async () => {
    mockedService.createParagraph.mockResolvedValue(mockCreatedParagraph);

    await api.auth
      .post('/chapters/00000000-0000-0000-0000-000000000000/paragraphs')
      .send({ text: `  ${mockParagraphText}  `, isVerse: false });
    expect(paragraphService.createParagraph).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      mockParagraphText,
      false,
    );
  });
});

describe('POST /chapters/:chapterId/paragraphs/:id/reorder/:direction', () => {
  test('calls paragraphService.reorderParagraph with UP and returns paragraph list', async () => {
    mockedService.reorderParagraph.mockResolvedValue(mockParagraphs);

    const response = await api.auth.post(
      '/chapters/00000000-0000-0000-0000-000000000000/paragraphs/11111111-1111-4111-8111-111111111111/reorder/UP',
    );
    expect(response.status).toBe(201);
    expect(response.body).toEqual(convertDates(mockParagraphs));
    expect(paragraphService.reorderParagraph).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      '11111111-1111-4111-8111-111111111111',
      'UP',
    );
  });

  test('calls paragraphService.reorderParagraph with DOWN and returns paragraph list', async () => {
    mockedService.reorderParagraph.mockResolvedValue(mockParagraphs);

    const response = await api.auth.post(
      '/chapters/00000000-0000-0000-0000-000000000000/paragraphs/11111111-1111-4111-8111-111111111111/reorder/DOWN',
    );
    expect(response.status).toBe(201);
    expect(response.body).toEqual(convertDates(mockParagraphs));
    expect(paragraphService.reorderParagraph).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      '11111111-1111-4111-8111-111111111111',
      'DOWN',
    );
  });

  test('calls paragraphService.reorderParagraph with up and returns paragraph list', async () => {
    mockedService.reorderParagraph.mockResolvedValue(mockParagraphs);

    const response = await api.auth.post(
      '/chapters/00000000-0000-0000-0000-000000000000/paragraphs/11111111-1111-4111-8111-111111111111/reorder/up',
    );
    expect(response.status).toBe(201);
    expect(response.body).toEqual(convertDates(mockParagraphs));
    expect(paragraphService.reorderParagraph).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      '11111111-1111-4111-8111-111111111111',
      'UP',
    );
  });

  test('calls paragraphService.reorderParagraph with down and returns paragraph list', async () => {
    mockedService.reorderParagraph.mockResolvedValue(mockParagraphs);

    const response = await api.auth.post(
      '/chapters/00000000-0000-0000-0000-000000000000/paragraphs/11111111-1111-4111-8111-111111111111/reorder/down',
    );
    expect(response.status).toBe(201);
    expect(response.body).toEqual(convertDates(mockParagraphs));
    expect(paragraphService.reorderParagraph).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      '11111111-1111-4111-8111-111111111111',
      'DOWN',
    );
  });

  test('fails on invalid chapter ID', async () => {
    const response = await api.auth.post(
      '/chapters/00000000-0000-0000-0000-00000000000/paragraphs/11111111-1111-4111-8111-111111111111/reorder/UP',
    );
    expect(response.status).toBe(400);
    expect(paragraphService.reorderParagraph).not.toHaveBeenCalled();
  });

  test('fails on invalid paragraph ID', async () => {
    const response = await api.auth.post(
      '/chapters/00000000-0000-0000-0000-000000000000/paragraphs/11111111-1111-4111-8111-11111111111/reorder/UP',
    );
    expect(response.status).toBe(400);
    expect(paragraphService.reorderParagraph).not.toHaveBeenCalled();
  });

  test('fails when paragraph with chapter ID or ID does not exist', async () => {
    mockedService.reorderParagraph.mockImplementation(() => {
      throw new CustomNotFoundError();
    });

    const response = await api.auth.post(
      '/chapters/00000000-0000-0000-0000-000000000000/paragraphs/11111111-1111-4111-8111-111111111111/reorder/UP',
    );
    expect(response.status).toBe(404);
    expect(paragraphService.reorderParagraph).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000000',
      '11111111-1111-4111-8111-111111111111',
      'UP',
    );
  });

  test('fails when direction is not up or down', async () => {
    const response = await api.auth.post(
      '/chapters/00000000-0000-0000-0000-000000000000/paragraphs/11111111-1111-4111-8111-111111111111/reorder/SIDEWAYS',
    );
    expect(response.status).toBe(400);
    expect(paragraphService.reorderParagraph).not.toHaveBeenCalled();
  });
});
