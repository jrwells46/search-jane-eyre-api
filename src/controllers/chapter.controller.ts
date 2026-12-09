import type { Request, Response } from 'express';
import CustomNotFoundError from '../errors/custom-not-found-error';
import { chapterService } from '../services/chapter.service';

export const getAllChapters = async (req: Request, res: Response) => {
  const chapters = await chapterService.getAllChapters();

  res.json(chapters);
};

export const getChapterById = async (req: Request<{ id: string }>, res: Response) => {
  const { id } = req.params;

  const chapter = await chapterService.getChapterById(id);

  if (!chapter) {
    throw new CustomNotFoundError(`Chapter with id ${id} not found`);
  }

  res.json(chapter);
};
