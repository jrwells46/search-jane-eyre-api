import { body, checkExact, param } from 'express-validator';

export const getChapterRules = [
  param('id').isUUID().withMessage('Chapter ID must be a UUID'),
];

export const createChapterRules = [
  checkExact(
    [
      body('title').trim().notEmpty().withMessage('Title is required'),
      body('text').notEmpty().withMessage('Text is required'),
    ],
    {
      locations: ['body'],
      message: 'Only title and text fields are expected in request body',
    },
  ),
];

export const updateChapterRules = [
  checkExact(
    [
      param('id').isUUID().withMessage('Chapter ID must be a UUID'),
      body('title').trim().notEmpty().withMessage('Title is required'),
    ],
    {
      locations: ['body'],
      message: 'Only title field is expected in request body',
    },
  ),
];

export const reorderChapterRules = [
  param('id').isUUID().withMessage('Chapter ID must be a UUID'),
  param('direction')
    .toUpperCase()
    .isIn(['UP', 'DOWN'])
    .withMessage('Direction must be UP or DOWN'),
];

export const deleteChapterRules = [
  param('id').isUUID().withMessage('Chapter ID must be a UUID'),
];
