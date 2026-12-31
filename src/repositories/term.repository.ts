import type { DbClient } from '../types/prisma';
import type { LinkType } from '../enums/term.enums';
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
    linkType: LinkType,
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
             p.id AS "paragraphId"
      FROM term t
      LEFT JOIN paragraph_token pt ON pt.text ~* ('\\y' || t.text || '\\y') AND CASE 
        WHEN ${linkType} = 'ALL'  THEN TRUE 
        WHEN ${linkType} = 'TERM' THEN pt.term_id = ${id}
        WHEN ${linkType} = 'ANY'  THEN pt.term_id IS NOT NULL
        WHEN ${linkType} = 'NONE' THEN pt.term_id IS NULL
        ELSE FALSE
      END
      LEFT JOIN paragraph p ON pt.paragraph_id = p.id
      LEFT JOIN chapter c ON p.chapter_id = c.id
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

  async update(id: string, categoryId: string, db: DbClient = prisma) {
    return await db.term.update({
      where: { id },
      data: { categoryId },
    });
  },

  async delete(id: string, db: DbClient = prisma) {
    return await db.term.delete({ where: { id } });
  },
};
