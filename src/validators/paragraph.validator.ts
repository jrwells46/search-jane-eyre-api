import { body, checkExact, param } from 'express-validator';

export const createParagraphRules = [
  checkExact(
    [
      param('chapterId').isUUID().withMessage('Chapter ID must be a UUID'),
      body('text').trim().notEmpty().withMessage('Text is required'),
      body('isVerse')
        .notEmpty()
        .withMessage('isVerse is required')
        .isBoolean()
        .withMessage('isVerse must be a boolean'),
    ],
    {
      locations: ['body'],
      message: 'Only text and isVerse fields are expected in request body',
    },
  ),
];

export const reorderParagraphRules = [
  param('chapterId').isUUID().withMessage('Chapter ID must be a UUID'),
  param('id').isUUID().withMessage('Paragraph ID must be a UUID'),
  param('direction')
    .toUpperCase()
    .isIn(['UP', 'DOWN'])
    .withMessage('Direction must be UP or DOWN'),
];

export const deleteParagraphRules = [
  param('chapterId').isUUID().withMessage('Chapter ID must be a UUID'),
  param('id').isUUID().withMessage('Paragraph ID must be a UUID'),
];
