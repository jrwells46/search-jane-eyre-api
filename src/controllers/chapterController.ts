import { Request, Response } from 'express';
import CustomNotFoundError from '../errors/CustomNotFoundError';
import { chapterService } from '../services/chapter';

export async function getAllChapters(req: Request, res: Response) {
  const chapters = await chapterService.getAllChapters();

  res.json(chapters);
}

export async function getChapterById(req: Request<{ id: string }>, res: Response) {
  const { id } = req.params;

  const chapter = await chapterService.getChapterById(id);

  if (!chapter) {
    throw new CustomNotFoundError('Chapter with id ${id} not found');
  }

  res.json(chapter);
}
