abstract class CustomError extends Error {
  public abstract readonly statusCode: number;
}

export default CustomError;
