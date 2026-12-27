import type { termModel } from '../../generated/prisma/models';

export type GetTermByIdDto = termModel & {
  paragraphs: {
    id: string;
    chapterTitle: string;
    text: string;
  }[];
};

export type CreateTermDto = termModel;
