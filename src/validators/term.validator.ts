import { body, checkExact, param, query } from 'express-validator';

export const getTermByIdRules = [
  param('id').isUUID().withMessage('Term ID must be a UUID'),
  query('batch')
    .default(20)
    .isInt({ min: 1 })
    .withMessage('Batch must be a positive integer')
    .toInt(),
  query('link')
    .default('ALL')
    .toUpperCase()
    .isIn(['TERM', 'ANY', 'NONE', 'ALL'])
    .withMessage('link must be one of: TERM, ANY, NONE, ALL'),
];

export const createTermRules = [
  checkExact(
    [
      body('categoryId').isUUID().withMessage('categoryId must be a UUID'),
      body('text').trim().notEmpty().withMessage('text is required'),
    ],
    {
      locations: ['body'],
      message: 'Only categoryId and text fields are expected in request body',
    },
  ),
];

export const updateTermRules = [
  checkExact(
    [
      param('id').isUUID().withMessage('Term ID must be a UUID'),
      body('categoryId').isUUID().withMessage('categoryId must be a UUID'),
    ],
    {
      locations: ['body'],
      message: 'Only categoryId field is expected in request body',
    },
  ),
];

export const deleteTermRules = [
  param('id').isUUID().withMessage('Term ID must be a UUID'),
];
