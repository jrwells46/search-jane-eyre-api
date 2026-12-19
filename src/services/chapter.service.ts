import type {
  CreateChapterDto,
  GetAllChaptersDto,
  GetChapterDto,
} from '../dtos/chapter.dto';
import CustomNotFoundError from '../errors/custom-not-found-error';
import { prisma } from '../lib/prisma';

const getWordCount = (paragraphText: string) =>
  paragraphText
    .trim()
    .replaceAll(/[^a-zA-Z0-9 —]/gu, '')
    .replace(/—$/u, '')
    .split(/[ —]/u).length;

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

  async createChapter(title: string, text: string): Promise<CreateChapterDto> {
    const paragraphs = text
      .split('\n')
      .filter((paragraph) => paragraph.length)
      .map((paragraph) => ({
        text: paragraph.trim(),
        wordCount: getWordCount(paragraph),
        isVerse: paragraph.at(0) === ' ',
      }));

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
};
