import type { LinkType } from '../enums/term.enums';
import type { RequestHandler } from 'express';
import { matchedData } from 'express-validator';
import { termService } from '../services/term.service';

export const getTermById: RequestHandler = async (req, res) => {
  const { id } = req.params;
  const { link, batch } = matchedData(req);
  const term = await termService.getTermById(
    id as string,
    link as LinkType,
    Number(batch),
  );
  res.json(term);
};

export const createTerm: RequestHandler = async (req, res) => {
  const { categoryId, text } = req.body;
  const term = await termService.createTerm(
    categoryId as string,
    text as string,
  );
  res.status(201).json(term);
};

export const updateTerm: RequestHandler = async (req, res) => {
  const { id } = req.params;
  const { categoryId } = req.body;
  const term = await termService.updateTerm(id as string, categoryId as string);
  res.status(201).json(term);
};

export const deleteTerm: RequestHandler = async (req, res) => {
  const { id } = req.params;
  await termService.deleteTerm(id as string);
  res.sendStatus(204);
};
