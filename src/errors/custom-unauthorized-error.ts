import CustomError from './custom-error';

class CustomUnauthorizedError extends CustomError {
  public readonly statusCode = 401;
  public readonly name = 'CustomUnauthorizedError';

  public constructor(message = 'Invalid credentials') {
    super(message);
  }
}

export default CustomUnauthorizedError;
