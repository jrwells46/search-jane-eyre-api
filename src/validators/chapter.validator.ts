import { param } from 'express-validator';

export const getChapterRules = [
  param('id').isUUID().withMessage('Chapter ID must be a UUID'),
];
