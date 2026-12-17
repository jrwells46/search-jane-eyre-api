import type { NextFunction, Request, Response } from 'express';
import CustomUnauthorizedError from '../../src/errors/custom-unauthorized-error';
import jwt from 'jsonwebtoken';
import verifyJWT from '../../src/middleware/verify-jwt';

jest.mock('jsonwebtoken');

const mockedJWT = jest.mocked(jwt);

let req: Partial<Request>;
let res: Partial<Response>;
let next: NextFunction;

describe('verify JWT', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    next = jest.fn();
  });

  test('attaches user and calls next on valid token', () => {
    req = { headers: { authorization: 'Bearer 123' } };

    verifyJWT(req as Request, res as Response, next);

    expect(next).toHaveBeenCalled();
  });

  test('returns 401 when authorization header is absent', () => {
    req = { headers: {} };

    expect(() => {
      verifyJWT(req as Request, res as Response, next);
    }).toThrow(CustomUnauthorizedError);

    expect(next).not.toHaveBeenCalled();
  });

  test('returns 401 when authorization header is malformed', () => {
    req = { headers: { authorization: 'Bear 123' } };

    expect(() => {
      verifyJWT(req as Request, res as Response, next);
    }).toThrow(CustomUnauthorizedError);

    expect(next).not.toHaveBeenCalled();
  });

  test('returns 401 when jwt.verify throws an error', () => {
    req = { headers: { authorization: 'Bearer expired' } };
    mockedJWT.verify.mockImplementation(() => {
      throw new Error('expired token');
    });

    expect(() => {
      verifyJWT(req as Request, res as Response, next);
    }).toThrow(CustomUnauthorizedError);

    expect(next).not.toHaveBeenCalled();
  });
});
