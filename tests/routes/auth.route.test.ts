import * as controller from '../../src/controllers/auth.controller';
import authRouter from '../../src/routes/auth.route';
import express from 'express';
import request from 'supertest';

const app = express();
app.use(express.json());
app.use('/auth', authRouter);

jest.mock('../../src/controllers/auth.controller');

const mockedController = jest.mocked(controller);

mockedController.authenticate.mockImplementation((req, res) =>
  res.status(201).json(req.body),
);

describe('auth router', () => {
  beforeEach(() => jest.clearAllMocks());

  test('POST /auth calls authController.authenticate', async () => {
    await request(app)
      .post('/auth')
      .send({ username: 'username', password: 'password' })
      .expect(201);

    expect(controller.authenticate).toHaveBeenCalled();
  });

  test('POST /auth fails on missing username', async () => {
    await request(app).post('/auth').send({ password: 'password' }).expect(400);

    expect(controller.authenticate).not.toHaveBeenCalled();
  });

  test('POST /auth fails on missing password', async () => {
    await request(app).post('/auth').send({ username: 'username' }).expect(400);

    expect(controller.authenticate).not.toHaveBeenCalled();
  });

  test('POST /auth trims whitespace from username', async () => {
    await request(app)
      .post('/auth')
      .send({ username: '  username  ', password: '  password  ' })
      .expect(201)
      .expect((response) => {
        expect(response.body.username).toBe('username');
        expect(response.body.password).toBe('  password  ');
      });
  });
});
