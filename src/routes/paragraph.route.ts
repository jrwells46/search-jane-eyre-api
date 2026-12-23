import * as controller from '../controllers/paragraph.controller';
import { Router } from 'express';
import { deleteParagraphRules } from '../validators/paragraph.validator';
import validate from '../middleware/validate';

const paragraphRouter = Router({ mergeParams: true });

paragraphRouter.delete(
  '/:id',
  deleteParagraphRules,
  validate,
  controller.deleteParagraphById,
);

export default paragraphRouter;
