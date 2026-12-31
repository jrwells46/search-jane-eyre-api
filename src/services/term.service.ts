import type {
  CreateTermDto,
  GetTermByIdDto,
  UpdateTermDto,
} from '../dtos/term.dto';
import CustomBadRequestError from '../errors/custom-bad-request.error';
import CustomNotFoundError from '../errors/custom-not-found-error';
import type { DbClient } from '../types/prisma';
import type { LinkType } from '../enums/term.enums';
import { Prisma } from '../../generated/prisma/client';
import { categoryRepository } from '../repositories/category.repository';
import { paragraphRepository } from '../repositories/paragraph.repository';
import { prisma } from '../lib/prisma';
import { termRepository } from '../repositories/term.repository';

const handlePrismaErrors = (data: {
  error: unknown;
  categoryId: string;
  text?: string;
  id?: string;
}) => {
  if (data.error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (data.error.code) {
      case 'P2002': {
        throw new CustomBadRequestError(
          `Term with categoryId ${data.categoryId} and text ${data.text} already exists`,
        );
      }
      case 'P2003': {
        throw new CustomNotFoundError(
          `Category with id ${data.categoryId} does not exist`,
        );
      }
      case 'P2025': {
        throw new CustomNotFoundError(`Term with id ${data.id} does not exist`);
      }
      default:
    }
  }
};

const checkForChildCategories = async (categoryId: string, db: DbClient) => {
  const count = await categoryRepository.countByParentId(categoryId, db);

  if (count > 0) {
    throw new CustomBadRequestError(
      `Category with id ${categoryId} has child categories associated to it`,
    );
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
        termWithMatches.map((match) => match.paragraphId).filter(Boolean),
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
        await checkForChildCategories(categoryId, tx);
        return await termRepository.create(categoryId, text, tx);
      } catch (error) {
        handlePrismaErrors({ error, categoryId, text });
        throw error;
      }
    });
  },

  async updateTerm(id: string, categoryId: string): Promise<UpdateTermDto> {
    return await prisma.$transaction(async (tx) => {
      try {
        await checkForChildCategories(categoryId, tx);
        return await termRepository.update(id, categoryId, tx);
      } catch (error) {
        handlePrismaErrors({ error, id, categoryId });
        throw error;
      }
    });
  },

  async deleteTerm(id: string): Promise<void> {
    try {
      await termRepository.delete(id);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          throw new CustomNotFoundError(`Term with id ${id} not found`);
        }

        if (error.code === 'P2003') {
          throw new CustomBadRequestError(
            `Term with id ${id} still associated to paragraph tokens`,
          );
        }
      }
      throw error;
    }
  },
};
