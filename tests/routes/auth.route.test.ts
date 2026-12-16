import authRouter from '../../src/routes/auth.route';
import { authService } from '../../src/services/auth.service';
import createTestAgent from '../helpers/create-test-agent';

const api = createTestAgent('/auth', authRouter);

jest.mock('../../src/services/auth.service');

const mockedService = jest.mocked(authService);

describe('auth router', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('POST /auth', () => {
    const mockToken = { token: '123' };
    mockedService.authenticateUser.mockImplementation((_username, _password) =>
      Promise.resolve(mockToken),
    );

    test('calls authService.authenticateUser and returns token', async () => {
      const response = await api
        .post('/auth')
        .send({ username: 'username', password: 'password' });
      expect(response.status).toBe(201);
      expect(response.body).toEqual(mockToken);
      expect(authService.authenticateUser).toHaveBeenCalled();
    });

    test('fails on missing username', async () => {
      const response = await api.post('/auth').send({ password: 'password' });
      expect(response.status).toBe(400);
      expect(authService.authenticateUser).not.toHaveBeenCalled();
    });

    test('fails on missing password', async () => {
      const response = await api.post('/auth').send({ username: 'username' });
      expect(response.status).toBe(400);
      expect(authService.authenticateUser).not.toHaveBeenCalled();
    });

    test('trims whitespace from username', async () => {
      const response = await api
        .post('/auth')
        .send({ username: '  username  ', password: 'password' });
      expect(response.status).toBe(201);
      expect(authService.authenticateUser).toHaveBeenCalledWith(
        'username',
        'password',
      );
    });

    test('does not trim whitespace from password', async () => {
      const response = await api
        .post('/auth')
        .send({ username: 'username', password: '  password  ' });
      expect(response.status).toBe(201);
      expect(authService.authenticateUser).toHaveBeenCalledWith(
        'username',
        '  password  ',
      );
    });
  });
});
