abstract class CustomError extends Error {
  public abstract readonly statusCode: number;
  public name = 'CustomError';
}

export default CustomError;
