import type {
  chapterModel,
  paragraphModel,
  paragraphTokenModel,
} from '../../generated/prisma/models';

export type GetAllChaptersDto = chapterModel[];

export type GetChapterDto = chapterModel & {
  paragraphs: {
    id: string;
    text: string;
  }[];
};

export type CreateChapterDto = chapterModel & {
  paragraphs: (paragraphModel & {
    paragraphTokens: paragraphTokenModel[];
  })[];
};

export type UpdateChapterDto = chapterModel;

export type ReorderChapterDto = chapterModel[];
