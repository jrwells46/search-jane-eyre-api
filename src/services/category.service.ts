import type { CreateCategoryDto } from '../dtos/category.dto';
import CustomBadRequestError from '../errors/custom-bad-request.error';
import CustomNotFoundError from '../errors/custom-not-found-error';
import { Prisma } from '../../generated/prisma/client';
import { categoryRepository } from '../repositories/category.repository';
import { prisma } from '../lib/prisma';
import { termRepository } from '../repositories/term.repository';

const handlePrismaErrors = (
  error: unknown,
  name: string,
  parentId: string | null,
) => {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      throw new CustomBadRequestError(
        `Category with name ${name} and parentCategoryId ${parentId} already exist`,
      );
    }

    if (error.code === 'P2003') {
      throw new CustomNotFoundError(
        `Parent category with id ${parentId} does not exist`,
      );
    }
  }
};

export const categoryService = {
  async createCategory(
    name: string,
    parentId: string | null,
  ): Promise<CreateCategoryDto> {
    return await prisma.$transaction(async (tx) => {
      try {
        const termCount = await termRepository.countByCategoryId(parentId, tx);

        if (termCount > 0) {
          throw new CustomBadRequestError(
            `Parent category with id ${parentId} has terms associated to it`,
          );
        }

        return await categoryRepository.create(name, parentId, tx);
      } catch (error) {
        handlePrismaErrors(error, name, parentId);
        throw error;
      }
    });
  },
};
