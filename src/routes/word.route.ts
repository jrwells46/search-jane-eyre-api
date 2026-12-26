import * as controller from '../controllers/word.controller';
import {
  generateOrPruneWordsRules,
  searchWordsRules,
  updateWordRules,
} from '../validators/word.validator';
import { Router } from 'express';
import validate from '../middleware/validate';

const wordRouter = Router();

wordRouter.get('/', searchWordsRules, validate, controller.searchWords);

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

wordRouter.patch('/:id', updateWordRules, validate, controller.updateWord);

export default wordRouter;
