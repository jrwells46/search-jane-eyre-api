import { body, checkExact, param } from 'express-validator';

export const createParagraphRules = [
  checkExact(
    [
      param('chapterId').isUUID().withMessage('Chapter ID must be a UUID'),
      body('text').trim().notEmpty().withMessage('Text is required'),
      body('isVerse').notEmpty().isBoolean().withMessage('isVerse is required'),
    ],
    {
      locations: ['body'],
      message: 'Only text and isVerse fields are expected in request body',
    },
  ),
];

export const deleteParagraphRules = [
  param('chapterId').isUUID().withMessage('Chapter ID must be a UUID'),
  param('id').isUUID().withMessage('Paragraph ID must be a UUID'),
];
