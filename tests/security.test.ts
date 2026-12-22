import '../src/services/chapter.service';
import { type HttpMethod, api } from './helpers/request';

jest.mock('../src/services/chapter.service');

const protectedEndpoints: { path: string; method: HttpMethod }[] = [
  { path: '/chapters', method: 'get' },
  { path: '/chapters/00000000-0000-0000-0000-000000000000', method: 'get' },
  { path: '/chapters', method: 'post' },
  { path: '/chapters/00000000-0000-0000-0000-000000000000', method: 'patch' },
  {
    path: '/chapters/00000000-0000-0000-0000-000000000000/reorder/UP',
    method: 'post',
  },
  {
    path: '/chapters/00000000-0000-0000-0000-000000000000/paragraphs/00000000-0000-0000-0000-000000000000',
    method: 'delete',
  },
];

describe('security', () => {
  beforeEach(() => jest.clearAllMocks());

  test.each(protectedEndpoints)(
    'calling $path with method "$method" without auth token returns 401',
    async ({ path, method }) => {
      const response = await api[method](path);
      expect(response.status).toBe(401);
    },
  );

  test.each(protectedEndpoints)(
    'calling $path with method "$method" with invalid auth token returns 401',
    async ({ path, method }) => {
      const response = await api.invalidAuth[method](path);
      expect(response.status).toBe(401);
    },
  );
});
