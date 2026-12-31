import * as controller from '../controllers/term.controller';
import {
  createTermRules,
  deleteTermRules,
  getTermByIdRules,
  updateTermRules,
} from '../validators/term.validator';
import { Router } from 'express';
import validate from '../middleware/validate';

const termRouter = Router();

termRouter.get('/:id', getTermByIdRules, validate, controller.getTermById);

termRouter.post('/', createTermRules, validate, controller.createTerm);

termRouter.patch('/:id', updateTermRules, validate, controller.updateTerm);

termRouter.delete('/:id', deleteTermRules, validate, controller.deleteTerm);

export default termRouter;
