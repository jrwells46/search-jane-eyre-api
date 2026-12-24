import * as controller from '../controllers/word.controller';
import { Router } from 'express';
import { generateWordsRules } from '../validators/word.validator';
import validate from '../middleware/validate';

const wordRouter = Router();

wordRouter.post(
  '/generate',
  generateWordsRules,
  validate,
  controller.generateWords,
);

export default wordRouter;
