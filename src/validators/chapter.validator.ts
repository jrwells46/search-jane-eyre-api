import { body, param } from 'express-validator';

export const getChapterRules = [
  param('id').isUUID().withMessage('Chapter ID must be a UUID'),
];

export const createChapterRules = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('text').notEmpty().withMessage('Text is required'),
];
