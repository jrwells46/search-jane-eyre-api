import * as controller from '../controllers/chapter.controller';
import {
  createChapterRules,
  getChapterRules,
  reorderChapterRules,
  updateChapterRules,
} from '../validators/chapter.validator';
import { Router } from 'express';
import validate from '../middleware/validate';

const chapterRouter = Router();

chapterRouter.get('/', controller.getAllChapters);
chapterRouter.get('/:id', getChapterRules, validate, controller.getChapterById);
chapterRouter.post('/', createChapterRules, validate, controller.createChapter);

chapterRouter.patch(
  '/:id',
  updateChapterRules,
  validate,
  controller.updateChapter,
);

chapterRouter.post(
  '/:id/reorder/:direction',
  reorderChapterRules,
  validate,
  controller.reorderChapter,
);

export default chapterRouter;
