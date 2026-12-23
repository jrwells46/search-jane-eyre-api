import * as controller from '../controllers/paragraph.controller';
import {
  createParagraphRules,
  deleteParagraphRules,
  reorderParagraphRules,
} from '../validators/paragraph.validator';
import { Router } from 'express';
import validate from '../middleware/validate';

const paragraphRouter = Router({ mergeParams: true });

paragraphRouter.post(
  '/',
  createParagraphRules,
  validate,
  controller.createParagraph,
);

paragraphRouter.post(
  '/:id/reorder/:direction',
  reorderParagraphRules,
  validate,
  controller.reorderParagraph,
);

paragraphRouter.delete(
  '/:id',
  deleteParagraphRules,
  validate,
  controller.deleteParagraphById,
);

export default paragraphRouter;
