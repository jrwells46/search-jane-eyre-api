import { prisma } from '../lib/prisma';

export const chapterRepository = {
  async getAll() {
    return await prisma.chapter.findMany({
      orderBy: {
        index: 'asc',
      },
    });
  },

  async getNormalizedParagraphsById(id: string) {
    interface NormalizedParagraph {
      chapterId: string;
      chapterIndex: number;
      chapterTitle: string;
      chapterCreatedAt: Date;
      paragraphId: string;
      paragraphText: string;
    }

    return await prisma.$queryRaw<NormalizedParagraph[]>`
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
  },

  async create(
    title: string,
    paragraphs: { text: string; wordCount: number; isVerse: boolean }[],
  ) {
    return await prisma.$transaction(async (tx) => {
      const currentCount = await tx.chapter.count();

      return tx.chapter.create({
        data: {
          title,
          index: currentCount,
          paragraphs: {
            create: paragraphs.map((paragraph, index) => ({
              index,
              wordCount: paragraph.wordCount,
              isVerse: paragraph.isVerse,
              paragraphTokens: {
                create: {
                  index: 0,
                  text: paragraph.text,
                },
              },
            })),
          },
        },
        include: {
          paragraphs: {
            include: {
              paragraphTokens: true,
            },
          },
        },
      });
    });
  },

  async update(id: string, title: string) {
    return await prisma.chapter.update({
      where: { id },
      data: { title },
    });
  },
};
