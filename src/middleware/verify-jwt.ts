import CustomUnauthorizedError from '../errors/custom-unauthorized-error';
import type { IncomingHttpHeaders } from 'node:http';
import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';

const extractTokenFromHeaders = (headers: IncomingHttpHeaders) => {
  const authHeader = headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new CustomUnauthorizedError('Missing or invalid token');
  }

  return authHeader.split(' ')[1];
};

const verifyJWT: RequestHandler = (req, res, next) => {
  const token = extractTokenFromHeaders(req.headers);
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error('JWT_SECRET is not defined in environment variables');
  }

  try {
    jwt.verify(token, secret);
    next();
  } catch {
    throw new CustomUnauthorizedError('Token could not be verified');
  }
};

export default verifyJWT;
