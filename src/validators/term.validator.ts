import { body, checkExact } from 'express-validator';

export const createTermRules = [
  checkExact(
    [
      body('categoryId').isUUID().withMessage('categoryId is required'),
      body('text').trim().notEmpty().withMessage('text is required'),
    ],
    {
      locations: ['body'],
      message: 'Only categoryId and text fields are expected in request body',
    },
  ),
];
