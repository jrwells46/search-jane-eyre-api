import * as controller from '../controllers/chapter.controller';
import { Router } from 'express';

const chapterRouter = Router();

chapterRouter.get('/', controller.getAllChapters);
chapterRouter.get('/:id', controller.getChapterById);

export default chapterRouter;
