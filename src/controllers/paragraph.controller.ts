import type { RequestHandler } from 'express';
import { paragraphService } from '../services/paragraph.service';

export const deleteParagraphById: RequestHandler = async (req, res) => {
  const { chapterId, id } = req.params;
  await paragraphService.deleteParagraph(chapterId as string, id as string);
  res.sendStatus(204);
};
