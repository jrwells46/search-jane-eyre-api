import type { DetokenizeDto, TokenizeDto } from '../dtos/paragraph-token.dto';
import CustomBadRequestError from '../errors/custom-bad-request.error';
import CustomNotFoundError from '../errors/custom-not-found-error';
import type { DbClient } from '../types/prisma';
import type { paragraphTokenModel } from '../../generated/prisma/models';
import { paragraphTokenRepository } from '../repositories/paragraph-token.repository';
import { prisma } from '../lib/prisma';
import { termRepository } from '../repositories/term.repository';

const getTerm = async (termId: string, db: DbClient) => {
  const term = await termRepository.getTextById(termId, db);

  if (!term) {
    throw new CustomNotFoundError(`Term with id ${termId} does not exist`);
  }

  return term;
};

const deleteParagraphTokens = async (id: string, db: DbClient) => {
  const allTokensInParagraph =
    await paragraphTokenRepository.deleteAllInParagraph(id, db);

  if (allTokensInParagraph.length === 0) {
    throw new CustomNotFoundError(
      `Paragraph token with id ${id} does not exist`,
    );
  }

  return allTokensInParagraph;
};

const getParagraphToken = (
  allTokensInParagraph: paragraphTokenModel[],
  id: string,
) => {
  const paragraphToken = allTokensInParagraph.find((token) => token.id === id);

  if (!paragraphToken) {
    throw new Error('Matching paragraph token was not returned from database');
  }

  return paragraphToken;
};

const getExpandedTokens = (
  termText: string,
  termId: string,
  paragraphToken: paragraphTokenModel,
  matchIndex: number,
) => {
  const regExp = new RegExp(`\\b(${termText})\\b`, 'giu');
  const splitText = paragraphToken.text.split(regExp);
  const cutoff = (matchIndex + 1) * 2;

  if (splitText.length <= cutoff) {
    throw new CustomBadRequestError(
      `Paragraph token with id ${paragraphToken.id} does not include term ${termText} at matchIndex ${matchIndex}`,
    );
  }

  return [
    { text: splitText.slice(0, cutoff - 1).join(''), termId: null },
    { text: splitText[cutoff - 1], termId },
    { text: splitText.slice(cutoff).join(''), termId: null },
  ];
};

const getCollapsedToken = (
  paragraphToken: paragraphTokenModel,
  originalTokens: paragraphTokenModel[],
) => {
  const startIndex = Math.max(0, paragraphToken.index - 1);
  const endIndex = paragraphToken.index + 1;

  const text = originalTokens
    .slice(startIndex, endIndex + 1)
    .map((token) => token.text)
    .join('');

  return { text, termId: null };
};

export const paragraphTokenService = {
  async tokenize(
    id: string,
    termId: string,
    matchIndex: number,
  ): Promise<TokenizeDto> {
    return await prisma.$transaction(async (tx) => {
      const term = await getTerm(termId, tx);
      const originalTokens = await deleteParagraphTokens(id, tx);
      const paragraphToken = getParagraphToken(originalTokens, id);

      if (paragraphToken.termId) {
        throw new CustomBadRequestError(
          'Matching paragraph token is already associated to a termId',
        );
      }

      const newParagraphTokens = [
        ...originalTokens.slice(0, paragraphToken.index),
        ...getExpandedTokens(term.text, termId, paragraphToken, matchIndex),
        ...originalTokens.slice(paragraphToken.index + 1),
      ];

      return await paragraphTokenRepository.createMany(
        paragraphToken.paragraphId,
        newParagraphTokens.filter((token) => token.text),
        tx,
      );
    });
  },

  async detokenize(id: string): Promise<DetokenizeDto> {
    return await prisma.$transaction(async (tx) => {
      const originalTokens = await deleteParagraphTokens(id, tx);
      const paragraphToken = getParagraphToken(originalTokens, id);

      if (!paragraphToken.termId) {
        throw new CustomBadRequestError(
          'Matching paragraph token is not associated to a termId',
        );
      }

      const newParagraphTokens = [
        ...originalTokens.slice(0, Math.max(0, paragraphToken.index - 1)),
        getCollapsedToken(paragraphToken, originalTokens),
        ...originalTokens.slice(paragraphToken.index + 2),
      ];

      return await paragraphTokenRepository.createMany(
        paragraphToken.paragraphId,
        newParagraphTokens,
        tx,
      );
    });
  },
};
