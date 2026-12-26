import type { RequestHandler } from 'express';
import type { WordStatus } from '../../generated/prisma/enums';
import { matchedData } from 'express-validator';
import { wordService } from '../services/word.service';

export const searchWords: RequestHandler = async (req, res) => {
  const { query, batch, status } = matchedData(req);
  const words = await wordService.searchWords(
    query as string,
    Number(batch),
    status as WordStatus,
  );
  res.json(words);
};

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

export const updateWord: RequestHandler = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const word = await wordService.updateWord(id as string, status);
  res.status(201).json(word);
};
