import * as controller from '../controllers/auth.controller';
import { Router } from 'express';
import { authenticateUserRules } from '../validators/auth.validator';
import validate from '../middleware/validate';

const authRouter = Router();

authRouter.post('/', authenticateUserRules, validate, controller.authenticate);

export default authRouter;
