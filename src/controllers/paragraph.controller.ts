import type { RequestHandler } from 'express';
import { paragraphService } from '../services/paragraph.service';

export const createParagraph: RequestHandler = async (req, res) => {
  const { chapterId } = req.params;
  const { text, isVerse } = req.body;
  const paragraph = await paragraphService.createParagraph(
    chapterId as string,
    text,
    isVerse,
  );
  res.status(201).json(paragraph);
};

export const deleteParagraphById: RequestHandler = async (req, res) => {
  const { chapterId, id } = req.params;
  await paragraphService.deleteParagraph(chapterId as string, id as string);
  res.sendStatus(204);
};
