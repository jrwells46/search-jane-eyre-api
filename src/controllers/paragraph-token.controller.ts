import type { RequestHandler } from 'express';
import { paragraphTokenService } from '../services/paragraph-token.service';

export const tokenize: RequestHandler = async (req, res) => {
  const { id } = req.params;
  const { termId, matchIndex } = req.body;
  const paragraphTokens = await paragraphTokenService.tokenize(
    id as string,
    termId as string,
    Number(matchIndex),
  );
  res.status(201).json(paragraphTokens);
};

export const detokenize: RequestHandler = async (req, res) => {
  const { id } = req.params;
  const paragraphTokens = await paragraphTokenService.detokenize(id as string);
  res.status(201).json(paragraphTokens);
};
