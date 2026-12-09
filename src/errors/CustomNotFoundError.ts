import CustomError from './CustomError.js';

class CustomNotFoundError extends CustomError {
  public readonly statusCode = 404;
  public readonly name = 'NotFoundError';

  constructor(message = 'Resource not found') {
    super(message);
  }
}

export default CustomNotFoundError;
