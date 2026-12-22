import CustomError from './custom-error';

class CustomBadRequestError extends CustomError {
  public readonly statusCode = 400;
  public readonly name = 'CustomBadRequestError';

  public constructor(message = 'Bad request') {
    super(message);
  }
}

export default CustomBadRequestError;
