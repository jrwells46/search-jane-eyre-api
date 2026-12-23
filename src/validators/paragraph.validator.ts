import { param } from 'express-validator';

export const deleteParagraphRules = [
  param('chapterId').isUUID().withMessage('Chapter ID must be a UUID'),
  param('id').isUUID().withMessage('Paragraph ID must be a UUID'),
];
