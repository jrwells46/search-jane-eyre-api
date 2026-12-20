import { body, checkExact } from 'express-validator';

export const authenticateUserRules = [
  checkExact(
    [
      body('username').trim().notEmpty().withMessage('Username is required'),
      body('password').notEmpty().withMessage('Password is required'),
    ],
    {
      locations: ['body'],
      message: 'Only username and password fields are expected in request body',
    },
  ),
];
