import app from '../../src/app';
import jwt from 'jsonwebtoken';
import request from 'supertest';

export type HttpMethod = 'get' | 'post' | 'put' | 'patch' | 'delete';

const apiClient = (token?: string) => {
  const hook = (method: HttpMethod) => (url: string) =>
    token
      ? request(app)[method](url).set('Authorization', `Bearer ${token}`)
      : request(app)[method](url);

  return {
    get: hook('get'),
    post: hook('post'),
    put: hook('put'),
    patch: hook('patch'),
    delete: hook('delete'),
  };
};

const generateToken = () => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error('JWT_SECRET not set in environment variables');
  }

  const token = jwt.sign({ userId: '123' }, secret, { expiresIn: '24h' });

  return token;
};

export const api = Object.assign(apiClient(), {
  auth: apiClient(generateToken()),
  invalidAuth: apiClient('123'),
});
