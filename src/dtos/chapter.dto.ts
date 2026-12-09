import type { chapterModel } from '../../generated/prisma/models';

export type GetAllChaptersDto = chapterModel[];

export type GetChapterDto = chapterModel & {
  paragraphs: {
    id: string;
    text: string;
  }[];
};
