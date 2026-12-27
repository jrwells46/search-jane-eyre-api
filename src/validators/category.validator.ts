import { body, checkExact, oneOf } from 'express-validator';

export const createCategoryRules = [
  body('name').trim().notEmpty().withMessage('name is required'),
  body('parentId').exists().withMessage('parentId is required'),
  oneOf(
    [
      body('parentId').isUUID(),
      body('parentId').custom((value) => value === null),
    ],
    { message: 'parentId must be a valid UUID or null' },
  ),
  checkExact([], {
    locations: ['body'],
    message: 'Only name and parentId fields are expected in request body',
  }),
];
