import * as controller from '../controllers/paragraph-token.controller';
import {
  detokenizeRules,
  tokenizeRules,
} from '../validators/paragraph-token.validator';
import { Router } from 'express';
import validate from '../middleware/validate';

const paragraphTokenRouter = Router();

paragraphTokenRouter.post(
  '/:id/tokenize',
  tokenizeRules,
  validate,
  controller.tokenize,
);

paragraphTokenRouter.post(
  '/:id/detokenize',
  detokenizeRules,
  validate,
  controller.detokenize,
);

export default paragraphTokenRouter;
