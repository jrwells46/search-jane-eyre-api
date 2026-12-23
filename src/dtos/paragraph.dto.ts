import type {
  paragraphModel,
  paragraphTokenModel,
} from '../../generated/prisma/models';

export type CreateParagraphDto = paragraphModel & {
  paragraphTokens: paragraphTokenModel[];
};
