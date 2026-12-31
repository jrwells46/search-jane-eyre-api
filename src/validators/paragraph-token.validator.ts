import { body, checkExact, param } from 'express-validator';

export const tokenizeRules = [
  checkExact(
    [
      param('id').isUUID().withMessage('Paragraph token ID must be a UUID'),
      body('termId').isUUID().withMessage('termId is required'),
      body('matchIndex')
        .isInt({ min: 0 })
        .withMessage('matchIndex must be an integer of 0 or greater'),
    ],
    {
      locations: ['body'],
      message: 'Only termId and matchIndex fields are expected in request body',
    },
  ),
];

export const detokenizeRules = [
  checkExact(
    [param('id').isUUID().withMessage('Paragraph token ID must be a UUID')],
    {
      locations: ['body'],
      message: 'Request body not expected to supply any properties',
    },
  ),
];
