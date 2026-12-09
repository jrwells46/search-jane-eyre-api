import { Router } from 'express';
import { getAllChapters, getChapterById } from '../controllers/chapterController';

const chapterRouter = Router();

chapterRouter.get('/', getAllChapters);
chapterRouter.get('/:id', getChapterById);

export default chapterRouter;
