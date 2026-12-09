import type { GetAllChaptersDto, GetChapterDto } from '../dtos/chapter.dto';
import CustomNotFoundError from '../errors/custom-not-found-error';
import { prisma } from '../lib/prisma';

export const chapterService = {
  async getAllChapters(): Promise<GetAllChaptersDto> {
    return await prisma.chapter.findMany({
      orderBy: {
        index: 'asc',
      },
    });
  },

  async getChapterById(id: string): Promise<GetChapterDto> {
    interface NormalizedParagraph {
      chapterId: string;
      chapterIndex: number;
      chapterTitle: string;
      chapterCreatedAt: Date;
      paragraphId: string;
      paragraphText: string;
    }

    const normalizedParagraphs = await prisma.$queryRaw<NormalizedParagraph[]>`
      SELECT c.id AS "chapterId",
             c.index AS "chapterIndex",
             c.title AS "chapterTitle",
             c.created_at AS "chapterCreatedAt",
             p.id AS "paragraphId",
             STRING_AGG(pt.text, '' ORDER BY pt.index ASC) AS "paragraphText"
      FROM chapter c
      LEFT JOIN paragraph p ON c.id = p.chapter_id
      LEFT JOIN paragraph_token pt ON p.id = pt.paragraph_id
      WHERE c.id = ${id}
      GROUP BY c.id, c.index, c.title, c.created_at, p.id, p.index
      ORDER BY p.index;
    `;

    if (normalizedParagraphs.length === 0) {
      throw new CustomNotFoundError(`Chapter with id ${id} not found`);
    }

    return {
      id: normalizedParagraphs[0].chapterId,
      index: normalizedParagraphs[0].chapterIndex,
      title: normalizedParagraphs[0].chapterTitle,
      createdAt: normalizedParagraphs[0].chapterCreatedAt,
      paragraphs: normalizedParagraphs.map((normalizedParagraph) => ({
        id: normalizedParagraph.paragraphId,
        text: normalizedParagraph.paragraphText,
      })),
    };
  },
};
