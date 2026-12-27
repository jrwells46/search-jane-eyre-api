import type { RequestHandler } from 'express';
import { termService } from '../services/term.service';

export const createTerm: RequestHandler = async (req, res) => {
  const { categoryId, text } = req.body;
  const term = await termService.createTerm(
    categoryId as string,
    text as string,
  );
  res.status(201).json(term);
};
