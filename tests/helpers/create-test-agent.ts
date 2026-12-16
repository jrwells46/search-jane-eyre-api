import express, { type Router } from 'express';
import request from 'supertest';

const createTestAgent = (path: string, router: Router) => {
  const app = express();
  app.use(express.json());
  app.use(path, router);

  return request(app);
};

export default createTestAgent;
