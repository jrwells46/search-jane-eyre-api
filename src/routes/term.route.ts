import * as controller from '../controllers/term.controller';
import { Router } from 'express';
import { createTermRules } from '../validators/term.validator';
import validate from '../middleware/validate';

const termRouter = Router();

termRouter.post('/', createTermRules, validate, controller.createTerm);

export default termRouter;
