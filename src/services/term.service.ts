import type { CreateTermDto, GetTermByIdDto } from '../dtos/term.dto';
import CustomBadRequestError from '../errors/custom-bad-request.error';
import CustomNotFoundError from '../errors/custom-not-found-error';
import type { LinkType } from '../enums/term.enums';
import { Prisma } from '../../generated/prisma/client';
import { categoryRepository } from '../repositories/category.repository';
import { paragraphRepository } from '../repositories/paragraph.repository';
import { prisma } from '../lib/prisma';
import { termRepository } from '../repositories/term.repository';

const handlePrismaErrors = (
  error: unknown,
  categoryId: string,
  text: string,
) => {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      throw new CustomBadRequestError(
        `Term with categoryId ${categoryId} and text ${text} already exist`,
      );
    }

    if (error.code === 'P2003') {
      throw new CustomNotFoundError(
        `Category with id ${categoryId} does not exist`,
      );
    }
  }
};

export const termService = {
  async getTermById(
    id: string,
    linkType: LinkType,
    batch: number,
  ): Promise<GetTermByIdDto> {
    return await prisma.$transaction(async (tx) => {
      const termWithMatches = await termRepository.getWithParagraphMatches(
        id,
        linkType,
        batch,
        tx,
      );

      if (termWithMatches.length === 0) {
        throw new CustomNotFoundError(`Term with id ${id} does not exist`);
      }

      const paragraphs = await paragraphRepository.getParagraphsByIds(
        termWithMatches.map((match) => match.paragraphId),
        tx,
      );

      return {
        id: termWithMatches[0].id,
        categoryId: termWithMatches[0].categoryId,
        text: termWithMatches[0].text,
        createdAt: termWithMatches[0].createdAt,
        paragraphs: paragraphs.map((paragraph) => ({
          id: paragraph.id,
          chapterTitle: paragraph.chapter.title,
          paragraphTokens: paragraph.paragraphTokens.map((paragraphToken) => ({
            id: paragraphToken.id,
            text: paragraphToken.text,
            ...(paragraphToken.term && {
              termId: paragraphToken.termId as string,
              termText: paragraphToken.term.text as string,
            }),
          })),
        })),
      };
    });
  },

  async createTerm(categoryId: string, text: string): Promise<CreateTermDto> {
    return await prisma.$transaction(async (tx) => {
      try {
        const childCategoryCount = await categoryRepository.countByParentId(
          categoryId,
          tx,
        );

        if (childCategoryCount > 0) {
          throw new CustomBadRequestError(
            `Category with id ${categoryId} has child categories associated to it`,
          );
        }

        return await termRepository.create(categoryId, text, tx);
      } catch (error) {
        handlePrismaErrors(error, categoryId, text);
        throw error;
      }
    });
  },
};
