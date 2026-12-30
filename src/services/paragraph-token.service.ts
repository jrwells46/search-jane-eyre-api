import CustomBadRequestError from '../errors/custom-bad-request.error';
import CustomNotFoundError from '../errors/custom-not-found-error';
import type { DbClient } from '../types/prisma';
import type { TokenizeDto } from '../dtos/paragraph-token.dto';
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

  if (paragraphToken?.termId) {
    throw new Error(
      'Matching paragraph token is already associated to a termId',
    );
  }

  return paragraphToken;
};

export const paragraphTokenService = {
  async tokenize(
    id: string,
    termId: string,
    matchIndex: number,
  ): Promise<TokenizeDto> {
    return await prisma.$transaction(async (tx) => {
      const term = await getTerm(termId, tx);
      const allTokensInParagraph = await deleteParagraphTokens(id, tx);
      const paragraphToken = getParagraphToken(allTokensInParagraph, id);

      const regExp = new RegExp(`\\b(${term.text})\\b`, 'giu');
      const splitText = paragraphToken.text.split(regExp);
      const cutoff = (matchIndex + 1) * 2;

      if (splitText.length <= cutoff) {
        throw new CustomBadRequestError(
          `Paragraph token with id ${id} does not include term ${term.text} at matchIndex ${matchIndex}`,
        );
      }

      const newParagraphTokens = [
        ...allTokensInParagraph.slice(0, paragraphToken.index),
        { text: splitText.slice(0, cutoff - 1).join(''), termId: null },
        { text: splitText[cutoff - 1], termId },
        { text: splitText.slice(cutoff).join(''), termId: null },
        ...allTokensInParagraph.slice(paragraphToken.index + 1),
      ];

      return await paragraphTokenRepository.createMany(
        paragraphToken.paragraphId,
        newParagraphTokens.filter((token) => token.text),
        tx,
      );
    });
  },
};
