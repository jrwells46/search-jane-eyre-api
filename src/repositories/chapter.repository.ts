import type { DbClient } from '../types/prisma';
import { Direction } from '../enums/chapter.enums';
import type { chapterModel } from '../../generated/prisma/models';
import { prisma } from '../lib/prisma';

export const chapterRepository = {
  async getAll(db: DbClient = prisma) {
    return await db.chapter.findMany({
      orderBy: {
        index: 'asc',
      },
    });
  },

  async getNormalizedParagraphs(id: string, db: DbClient = prisma) {
    interface NormalizedParagraph {
      chapterId: string;
      chapterIndex: number;
      chapterTitle: string;
      chapterCreatedAt: Date;
      paragraphId: string;
      paragraphText: string;
    }

    return await db.$queryRaw<NormalizedParagraph[]>`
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

  async getCount(db: DbClient = prisma) {
    return await db.chapter.count();
  },

  async create(
    title: string,
    index: number,
    paragraphs: { text: string; wordCount: number; isVerse: boolean }[],
    db: DbClient = prisma,
  ) {
    return await db.chapter.create({
      data: {
        title,
        index,
        paragraphs: {
          create: paragraphs.map((paragraph, paragraphIndex) => ({
            index: paragraphIndex,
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
  },

  async update(id: string, title: string, db: DbClient = prisma) {
    return await db.chapter.update({
      where: { id },
      data: { title },
    });
  },

  async getAdjacent(id: string, direction: Direction, db: DbClient = prisma) {
    return await db.chapter.findMany({
      take: direction === Direction.Up ? -2 : 2,
      cursor: { id },
      select: { id: true },
      orderBy: [{ index: 'asc' }, { id: 'asc' }],
    });
  },

  async reorder(firstId: string, secondId: string, db: DbClient = prisma) {
    return await db.$queryRaw<chapterModel[]>`
      WITH reordered_rows AS (
        UPDATE chapter 
        SET index = CASE
          WHEN id = ${firstId} then index + 1
          WHEN id = ${secondId} then index - 1
        END
        WHERE id in (${firstId}, ${secondId})
        RETURNING id, index, title, created_at
      )
      SELECT *
      FROM reordered_rows
      ORDER BY index;
    `;
  },

  async delete(id: string, db: DbClient = prisma) {
    return await db.chapter.delete({ where: { id } });
  },

  async shiftByIndex(index: number, db: DbClient = prisma) {
    await db.chapter.updateMany({
      where: { index: { gt: index } },
      data: { index: { decrement: 1 } },
    });
  },
};
