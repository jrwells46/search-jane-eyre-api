import CustomError from './custom-error';

class CustomNotFoundError extends CustomError {
  public readonly statusCode = 404;
  public readonly name = 'CustomNotFoundError';

  public constructor(message = 'Resource not found') {
    super(message);
  }
}

export default CustomNotFoundError;
