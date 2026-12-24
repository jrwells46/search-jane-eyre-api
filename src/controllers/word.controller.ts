import type { RequestHandler } from 'express';
import { wordService } from '../services/word.service';

export const generateWords: RequestHandler = async (req, res) => {
  const { batch } = req.body;
  const words = await wordService.generateWords(batch);
  res.status(201).json(words);
};

export const pruneWords: RequestHandler = async (req, res) => {
  const { batch } = req.body;
  const words = await wordService.pruneWords(batch);
  res.status(201).json(words);
};
