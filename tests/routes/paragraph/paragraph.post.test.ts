import CustomNotFoundError from '../../../src/errors/custom-not-found-error';
import { api } from '../../helpers/request';
import { convertDates } from '../../helpers/convert-dates';
import mockCreatedParagraph from '../../fixtures/query-results/paragraphs/create';
import mockParagraphText from '../../fixtures/jane-eyre-paragraph';
import { paragraphService } from '../../../src/services/paragraph.service';

jest.mock('../../../src/services/paragraph.service');

const mockedService = jest.mocked(paragraphService);

beforeEach(() => jest.clearAllMocks());

describe('POST /chapters/:id/paragraphs', () => {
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
