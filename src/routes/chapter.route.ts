import * as controller from '../controllers/chapter.controller';
import { Router } from 'express';
import { getChapterRules } from '../validators/chapter.validator.js';
import validate from '../middleware/validate';

const chapterRouter = Router();

chapterRouter.get('/', controller.getAllChapters);
chapterRouter.get('/:id', getChapterRules, validate, controller.getChapterById);

export default chapterRouter;
