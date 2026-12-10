import type { RequestHandler } from 'express';
import { validationResult } from 'express-validator';

const validate: RequestHandler = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      status: 'error',
      errors: errors.array().map((err) => ({
        path: `${req.baseUrl}${req.path}`,
        message: err.msg,
      })),
    });
  }
  next();
};

export default validate;
