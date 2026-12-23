import '../src/services/chapter.service';
import '../src/services/paragraph.service';
import { type HttpMethod, api } from './helpers/request';

jest.mock('../src/services/chapter.service');
jest.mock('../src/services/paragraph.service');

const UUID = '00000000-0000-0000-0000-000000000000';

const protectedEndpoints: { path: string; method: HttpMethod }[] = [
  // { path: '/categories', method: 'get' },
  // { path: '/categories', method: 'post' },
  // { path: '/categories/:id', method: 'put' },
  // { path: '/categories/:id', method: 'delete' },
  { path: '/chapters', method: 'get' },
  { path: '/chapters', method: 'post' },
  { path: `/chapters/${UUID}`, method: 'get' },
  { path: `/chapters/${UUID}`, method: 'patch' },
  { path: `/chapters/${UUID}`, method: 'delete' },
  { path: `/chapters/${UUID}/reorder/UP`, method: 'post' },
  // { path: `/chapters/${UUID}/paragraphs`, method: 'post' },
  { path: `/chapters/${UUID}/paragraphs/${UUID}`, method: 'delete' },
  // { path: `/chapters/${UUID}/paragraphs/${UUID}/reorder/UP`, method: 'post' },
  // { path: '/paragraph-tokens/:id/tokenize', method: 'post' },
  // { path: '/paragraph-tokens/:id/detokenize', method: 'post' },
  // { path: '/terms', method: 'post' },
  // { path: '/terms/:id', method: 'get' },
  // { path: '/terms/:id', method: 'patch' },
  // { path: '/terms/:id', method: 'delete' },
  // { path: '/words', method: 'get' },
  // { path: '/words/:id', method: 'patch' },
  // { path: '/words/prune', method: 'post' },
  // { path: '/words/generate', method: 'post' },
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
