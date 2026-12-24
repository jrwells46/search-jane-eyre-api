import * as controller from '../controllers/word.controller';
import { Router } from 'express';
import { generateOrPruneWordsRules } from '../validators/word.validator';
import validate from '../middleware/validate';

const wordRouter = Router();

wordRouter.post(
  '/generate',
  generateOrPruneWordsRules,
  validate,
  controller.generateWords,
);

wordRouter.post(
  '/prune',
  generateOrPruneWordsRules,
  validate,
  controller.pruneWords,
);

export default wordRouter;
