import type { termModel } from '../../generated/prisma/models';

export type GetTermByIdDto = termModel & {
  paragraphs: {
    id: string;
    chapterTitle: string;
    paragraphTokens: {
      id: string;
      text: string;
      termId?: string;
      termName?: string;
    }[];
  }[];
};

export type CreateTermDto = termModel;

export type UpdateTermDto = termModel;
