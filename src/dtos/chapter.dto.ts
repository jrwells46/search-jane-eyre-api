import { chapterModel } from '../../generated/prisma/models';

export interface GetAllChaptersDto {
  [index: number]: chapterModel;
}

export interface GetChapterDto extends chapterModel {
  paragraphs: {
    id: string;
    text: string;
  }[];
}
