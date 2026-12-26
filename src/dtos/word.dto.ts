import type { wordModel } from '../../generated/prisma/models';

export type SearchWordsDto = wordModel[];

export type GenerateWordsDto = wordModel[];

export type PruneWordsDto = wordModel[];

export type UpdateWordDto = wordModel;
