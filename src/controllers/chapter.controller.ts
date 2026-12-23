import type { Direction } from '../enums/chapter.enums';
import type { RequestHandler } from 'express';
import { chapterService } from '../services/chapter.service';

export const getAllChapters: RequestHandler = async (req, res) => {
  const chapters = await chapterService.getAllChapters();
  res.json(chapters);
};

export const getChapterById: RequestHandler = async (req, res) => {
  const { id } = req.params;
  const chapter = await chapterService.getChapterById(id as string);
  res.json(chapter);
};

export const createChapter: RequestHandler = async (req, res) => {
  const { title, text } = req.body;
  const chapter = await chapterService.createChapter(title, text);
  res.status(201).json(chapter);
};

export const updateChapter: RequestHandler = async (req, res) => {
  const { id } = req.params;
  const { title } = req.body;
  const chapter = await chapterService.updateChapter(id as string, title);
  res.status(201).json(chapter);
};

export const reorderChapter: RequestHandler = async (req, res) => {
  const { id, direction } = req.params;
  const chapters = await chapterService.reorderChapter(
    id as string,
    direction as Direction,
  );
  res.status(201).json(chapters);
};

export const deleteChapter: RequestHandler = async (req, res) => {
  const { id } = req.params;
  await chapterService.deleteChapter(id as string);
  res.sendStatus(204);
};
