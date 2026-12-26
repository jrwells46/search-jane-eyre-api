import { WordStatus } from '../../../../generated/prisma/enums';

export default [
  {
    id: '00000000-0000-0000-0000-000000000000',
    text: 'APPLE',
    status: WordStatus.NEW,
    createdAt: new Date('2026-12-01 12:00:00.000'),
  },
  {
    id: '00000000-0000-0000-0000-000000000000',
    text: 'ORANGE',
    status: WordStatus.CATEGORIZABLE,
    createdAt: new Date('2026-12-01 12:00:00.000'),
  },
  {
    id: '00000000-0000-0000-0000-000000000000',
    text: 'PEAR',
    status: WordStatus.NONCATEGORIZABLE,
    createdAt: new Date('2026-12-01 12:00:00.000'),
  },
];
