import CustomBadRequestError from '../../../src/errors/custom-bad-request.error';
import CustomNotFoundError from '../../../src/errors/custom-not-found-error';
import { api } from '../../helpers/request';
import { categoryService } from '../../../src/services/category.service';
import { convertDates } from '../../helpers/convert-dates';
import mockCreatedCategories from '../../fixtures/query-results/category/create';

jest.mock('../../../src/services/category.service');

const mockedService = jest.mocked(categoryService);

beforeEach(() => jest.clearAllMocks());

describe('POST /categories', () => {
  test('calls categoryService.createCategory and returns root category', async () => {
    mockedService.createCategory.mockResolvedValue(mockCreatedCategories[0]);

    const response = await api.auth
      .post('/categories')
      .send({ name: 'People', parentId: null });
    expect(response.status).toBe(201);
    expect(response.body).toEqual(convertDates(mockCreatedCategories[0]));
    expect(categoryService.createCategory).toHaveBeenCalledWith('People', null);
  });

  test('calls categoryService.createCategory and returns child category', async () => {
    mockedService.createCategory.mockResolvedValue(mockCreatedCategories[1]);

    const response = await api.auth.post('/categories').send({
      name: 'Characters',
      parentId: '00000000-0000-0000-0000-000000000000',
    });
    expect(response.status).toBe(201);
    expect(response.body).toEqual(convertDates(mockCreatedCategories[1]));
    expect(categoryService.createCategory).toHaveBeenCalledWith(
      'Characters',
      '00000000-0000-0000-0000-000000000000',
    );
  });

  test('fails on missing name', async () => {
    const response = await api.auth
      .post('/categories')
      .send({ parentId: '00000000-0000-0000-0000-000000000000' });
    expect(response.status).toBe(400);
    expect(categoryService.createCategory).not.toHaveBeenCalled();
  });

  test('fails on missing parentId', async () => {
    const response = await api.auth
      .post('/categories')
      .send({ name: 'Characters' });
    expect(response.status).toBe(400);
    expect(categoryService.createCategory).not.toHaveBeenCalled();
  });

  test('fails on invalid parentId', async () => {
    const response = await api.auth.post('/categories').send({
      name: 'Characters',
      parentId: '00000000-0000-0000-0000-00000000000',
    });
    expect(response.status).toBe(400);
    expect(categoryService.createCategory).not.toHaveBeenCalled();
  });

  test('fails when category with parent ID does not exist', async () => {
    mockedService.createCategory.mockImplementation(() => {
      throw new CustomNotFoundError();
    });

    const response = await api.auth.post('/categories').send({
      name: 'Characters',
      parentId: '00000000-0000-0000-0000-000000000000',
    });
    expect(response.status).toBe(404);
    expect(categoryService.createCategory).toHaveBeenCalledWith(
      'Characters',
      '00000000-0000-0000-0000-000000000000',
    );
  });

  test('fails when service method throws BadRequestError', async () => {
    mockedService.createCategory.mockImplementation(() => {
      throw new CustomBadRequestError();
    });

    const response = await api.auth.post('/categories').send({
      name: 'Characters',
      parentId: '00000000-0000-0000-0000-000000000000',
    });
    expect(response.status).toBe(400);
    expect(categoryService.createCategory).toHaveBeenCalledWith(
      'Characters',
      '00000000-0000-0000-0000-000000000000',
    );
  });

  test('fails on unknown properties in body', async () => {
    const response = await api.auth.post('/categories').send({
      name: 'Characters',
      parentId: '00000000-0000-0000-0000-000000000000',
      additionalProperty: 'additional property',
    });
    expect(response.status).toBe(400);
    expect(categoryService.createCategory).not.toHaveBeenCalled();
  });
});
