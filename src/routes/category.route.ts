import * as controller from '../controllers/category.controller';
import { Router } from 'express';
import { createCategoryRules } from '../validators/category.validator';
import validate from '../middleware/validate';

const categoryRouter = Router();

categoryRouter.post(
  '/',
  createCategoryRules,
  validate,
  controller.createCategory,
);

export default categoryRouter;
