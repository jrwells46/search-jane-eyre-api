import * as controller from '../controllers/chapter.controller';
import {
  createChapterRules,
  getChapterRules,
} from '../validators/chapter.validator';
import { Router } from 'express';
import validate from '../middleware/validate';

const chapterRouter = Router();

chapterRouter.get('/', controller.getAllChapters);
chapterRouter.get('/:id', getChapterRules, validate, controller.getChapterById);
chapterRouter.post('/', createChapterRules, validate, controller.createChapter);

export default chapterRouter;
