import type { DbClient } from '../types/prisma';
import { prisma } from '../lib/prisma';

export const termRepository = {
  async countByCategoryId(categoryId: string | null, db: DbClient = prisma) {
    return await db.term.count({
      where: { categoryId: categoryId ?? undefined },
    });
  },

  async getTextById(id: string, db: DbClient = prisma) {
    return await db.term.findUnique({
      where: { id },
      select: { text: true },
    });
  },

  async getWithParagraphMatches(
    id: string,
    batch: number,
    db: DbClient = prisma,
  ) {
    interface termWithParagraphMatches {
      id: string;
      categoryId: string;
      text: string;
      createdAt: Date;
      paragraphId: string;
    }

    return await db.$queryRaw<termWithParagraphMatches[]>`
      SELECT t.id,
             t.category_id AS "categoryId",
             t.text,
             t.created_at AS "createdAt",
             p.id as "paragraphId"
      FROM term t
      LEFT JOIN paragraph_token pt ON pt.text ~* ('\\y' || t.text || '\\y')
      LEFT JOIN paragraph p on pt.paragraph_id = p.id
      LEFT JOIN chapter c on p.chapter_id = c.id
      WHERE t.id = ${id}
      GROUP BY t.id,
               t.category_id,
               t.text,
               t.created_at,
               p.id,
               p.index,
               c.index
      ORDER BY c.index, p.index
      LIMIT ${batch};
    `;
  },

  async create(categoryId: string, text: string, db: DbClient = prisma) {
    return await db.term.create({
      data: { categoryId, text },
    });
  },
};
