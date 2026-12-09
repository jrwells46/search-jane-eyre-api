import { prisma } from '../lib/prisma';
import { chapterModel } from '../../generated/prisma/models';

export const chapterService = {
  async getAllChapters() {
    return await prisma.chapter.findMany({
      orderBy: {
        index: 'asc',
      },
    });
  },

  async getChapterById(id: string) {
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

    if (!normalizedParagraphs.length) {
      return null;
    }

    interface ChapterWithSimpleParagraphs extends chapterModel {
      paragraphs: {
        id: string;
        text: string;
      }[];
    }

    return {
      id: normalizedParagraphs[0].chapterId,
      index: normalizedParagraphs[0].chapterIndex,
      title: normalizedParagraphs[0].chapterTitle,
      createdAt: normalizedParagraphs[0].chapterCreatedAt,
      paragraphs: normalizedParagraphs.map((normalizedParagraph) => {
        return {
          id: normalizedParagraph.paragraphId,
          text: normalizedParagraph.paragraphText,
        };
      }),
    } as ChapterWithSimpleParagraphs;
  },
}
