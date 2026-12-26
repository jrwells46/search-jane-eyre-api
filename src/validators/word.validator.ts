import { body, checkExact, param, query } from 'express-validator';

export const searchWordsRules = [
  query('query')
    .default('')
    .isString()
    .withMessage('Search query must be a string')
    .isLength({ max: 100 })
    .withMessage('Search query must be 100 characters or less')
    .toUpperCase(),
  query('batch')
    .default(20)
    .isInt({ min: 1 })
    .withMessage('Batch must be a positive integer')
    .toInt(),
  query('status')
    .default(null)
    .toUpperCase()
    .isIn(['NEW', 'CATEGORIZABLE', 'NONCATEGORIZABLE', null])
    .withMessage('Status must be one of: NEW, CATEGORIZABLE, NONCATEGORIZABLE'),
];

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

export const updateWordRules = [
  checkExact(
    [
      param('id').isUUID().withMessage('Word ID must be a UUID'),
      body('status')
        .isIn(['NEW', 'CATEGORIZABLE', 'NONCATEGORIZABLE'])
        .withMessage(
          'Status must be one of: NEW, CATEGORIZABLE, NONCATEGORIZABLE',
        ),
    ],
    {
      locations: ['body'],
      message: 'Only status field is expected in request body',
    },
  ),
];
