import { body, checkExact } from 'express-validator';

export const generateOrPruneWordsRules = [
  checkExact(
    [
      body('batch')
        .notEmpty()
        .withMessage('Batch is required')
        .isInt({ min: 1 })
        .withMessage('Batch must be a positive integer'),
    ],
    {
      locations: ['body'],
      message: 'Only batch field is expected in request body',
    },
  ),
];
