import * as controller from '../controllers/paragraph-token.controller';
import { Router } from 'express';
import { tokenizeRules } from '../validators/paragraph-token.validator';
import validate from '../middleware/validate';

const paragraphTokenRouter = Router();

paragraphTokenRouter.post(
  '/:id/tokenize',
  tokenizeRules,
  validate,
  controller.tokenize,
);

export default paragraphTokenRouter;
