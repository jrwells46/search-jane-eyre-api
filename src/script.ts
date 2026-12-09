// This is a temporary script to test prisma setup.
// oxlint-disable no-console

import { prisma } from './lib/prisma';

const main = async (): Promise<void> => {
  // oxlint-disable-next-line capitalized-comments
  /* const chapter = await prisma.chapter.create({
    data: {
      title: "CHAPTER I",
      index: 0,
      paragraphs: {
        create: [
          {
            index: 0,
            wordCount: 62,
            paragraphTokens: {
              create: {
                index: 0,
                text: 'There was no possibility of taking a walk that day. We had been wandering, indeed, in the leafless shrubbery an hour in the morning; but since dinner (Mrs. Reed, when there was no company, dined early) the cold winter wind had brought with it clouds so sombre, and a rain so penetrating, that further outdoor exercise was now out of the question.',
              },
            },
          },
          {
            index: 1,
            wordCount: 56,
            paragraphTokens: {
              create: {
                index: 0,
                text: 'I was glad of it: I never liked long walks, especially on chilly afternoons: dreadful to me was the coming home in the raw twilight, with nipped fingers and toes, and a heart saddened by the chidings of Bessie, the nurse, and humbled by the consciousness of my physical inferiority to Eliza, John, and Georgiana Reed.',
              },
            },
          },
        ],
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

  console.log("Created chapter:", chapter); */

  const allChapters = await prisma.chapter.findMany({
    include: {
      paragraphs: true,
    },
  });

  console.log("All chapters:", JSON.stringify(allChapters, undefined, 2));
}

try {
  await main();
  await prisma.$disconnect();
} catch (error) {
  await prisma.$disconnect();
  throw error;
}
