import { Prisma } from '@/types/generated/browser';

export type FullSession = Prisma.SessionGetPayload<{
  include: {
    user: true
  }
}>