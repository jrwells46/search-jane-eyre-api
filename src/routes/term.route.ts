import * as controller from '../controllers/term.controller';
import {
  createTermRules,
  getTermByIdRules,
} from '../validators/term.validator';
import { Router } from 'express';
import validate from '../middleware/validate';

const termRouter = Router();

termRouter.get('/:id', getTermByIdRules, validate, controller.getTermById);

termRouter.post('/', createTermRules, validate, controller.createTerm);

export default termRouter;
