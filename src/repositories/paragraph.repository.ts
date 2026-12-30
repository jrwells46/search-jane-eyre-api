import type { DbClient } from '../types/prisma';
import { Direction } from '../enums/paragraph.enums';
import type { paragraphModel } from '../../generated/prisma/models';
import { prisma } from '../lib/prisma';

export const paragraphRepository = {
  async getCount(chapterId: string, db: DbClient = prisma) {
    return await db.paragraph.count({ where: { chapterId } });
  },

  async getParagraphsByIds(ids: string[], db: DbClient = prisma) {
    return await db.paragraph.findMany({
      where: { id: { in: ids } },
      select: {
        id: true,
        chapter: { select: { title: true } },
        paragraphTokens: {
          select: {
            id: true,
            text: true,
            termId: true,
            term: { select: { text: true } },
          },
        },
      },
    });
  },

  async create(
    paragraphData: {
      chapterId: string;
      index: number;
      text: string;
      wordCount: number;
      isVerse: boolean;
    },
    db: DbClient = prisma,
  ) {
    return await db.paragraph.create({
      data: {
        chapterId: paragraphData.chapterId,
        index: paragraphData.index,
        wordCount: paragraphData.wordCount,
        isVerse: paragraphData.isVerse,
        paragraphTokens: {
          create: {
            index: 0,
            text: paragraphData.text,
          },
        },
      },
      include: {
        paragraphTokens: true,
      },
    });
  },

  async getAdjacent(
    chapterId: string,
    id: string,
    direction: Direction,
    db: DbClient = prisma,
  ) {
    return await db.paragraph.findMany({
      take: direction === Direction.Up ? -2 : 2,
      where: { chapterId },
      cursor: { id },
      select: { id: true },
      orderBy: [{ index: 'asc' }, { id: 'asc' }],
    });
  },

  async reorder(firstId: string, secondId: string, db: DbClient = prisma) {
    return await db.$queryRaw<paragraphModel[]>`
      WITH reordered_rows AS (
        UPDATE paragraph 
        SET index = CASE
          WHEN id = ${firstId} then index + 1
          WHEN id = ${secondId} then index - 1
        END
        WHERE id in (${firstId}, ${secondId})
        RETURNING id, chapter_id, index, word_count, is_verse, created_at
      )
      SELECT *
      FROM reordered_rows
      ORDER BY index;
    `;
  },

  async delete(chapterId: string, id: string, db: DbClient = prisma) {
    return await db.paragraph.delete({ where: { id, chapterId } });
  },

  async shiftByIndex(chapterId: string, index: number, db: DbClient = prisma) {
    await db.paragraph.updateMany({
      where: {
        chapterId,
        index: { gt: index },
      },
      data: { index: { decrement: 1 } },
    });
  },
};
