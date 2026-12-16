import * as controller from '../../src/controllers/auth.controller';
import authRouter from '../../src/routes/auth.route';
import createTestAgent from '../helpers/create-test-agent';

const api = createTestAgent('/auth', authRouter);

jest.mock('../../src/controllers/auth.controller');

const mockedController = jest.mocked(controller);

mockedController.authenticate.mockImplementation((req, res) =>
  res.status(201).json(req.body),
);

const postAuth = async (body: Record<string, string>, status: number) =>
  await api.post('/auth').send(body).expect(status);

describe('auth router', () => {
  beforeEach(() => jest.clearAllMocks());

  test('POST /auth calls authController.authenticate', async () => {
    await postAuth({ username: 'username', password: 'password' }, 201);
    expect(controller.authenticate).toHaveBeenCalled();
  });

  test('POST /auth fails on missing username', async () => {
    await postAuth({ password: 'password' }, 400);
    expect(controller.authenticate).not.toHaveBeenCalled();
  });

  test('POST /auth fails on missing password', async () => {
    await postAuth({ username: 'username' }, 400);
    expect(controller.authenticate).not.toHaveBeenCalled();
  });

  test('POST /auth trims whitespace from username', async () => {
    const body = { username: '  username  ', password: 'password' };
    const response = await postAuth(body, 201);
    expect(response.body.username).toBe('username');
  });

  test('POST /auth does not trim whitespace from password', async () => {
    const body = { username: 'username', password: '  password  ' };
    const response = await postAuth(body, 201);
    expect(response.body.password).toBe('  password  ');
  });
});
