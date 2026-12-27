import type { CreateTermDto } from '../dtos/term.dto';
import CustomBadRequestError from '../errors/custom-bad-request.error';
import CustomNotFoundError from '../errors/custom-not-found-error';
import { Prisma } from '../../generated/prisma/client';
import { categoryRepository } from '../repositories/category.repository';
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
