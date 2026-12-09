import { getAllChapters, getChapterById } from '../controllers/chapter.controller';
import { Router } from 'express';

const chapterRouter = Router();

chapterRouter.get('/', getAllChapters);
chapterRouter.get('/:id', getChapterById);

export default chapterRouter;
