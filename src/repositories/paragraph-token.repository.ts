import type { DbClient } from '../types/prisma';
import type { paragraphTokenModel } from '../../generated/prisma/models';
import { prisma } from '../lib/prisma';

export const paragraphTokenRepository = {
  async getAllText(db: DbClient = prisma) {
    return await db.paragraphToken.findMany({ select: { text: true } });
  },

  async deleteAllInParagraph(id: string, db: DbClient = prisma) {
    return await db.$queryRaw<paragraphTokenModel[]>`
      WITH deleted_rows AS (
        DELETE FROM paragraph_token
        WHERE paragraph_id IN (
          SELECT paragraph_id 
          FROM paragraph_token 
          WHERE id = ${id}
        )
        RETURNING id,
                  paragraph_id AS "paragraphId",
                  "index",
                  "text",
                  term_id AS "termId",
                  created_at AS "createdAt"
      )
      SELECT *
      FROM deleted_rows
      ORDER BY "index" ASC;
    `;
  },

  async createMany(
    paragraphId: string,
    tokenData: Pick<paragraphTokenModel, 'text' | 'termId'>[],
    db: DbClient = prisma,
  ) {
    return await db.paragraphToken.createManyAndReturn({
      data: tokenData.map((paragraphToken, index) => ({
        paragraphId,
        index,
        text: paragraphToken.text,
        termId: paragraphToken.termId,
      })),
    });
  },
};
