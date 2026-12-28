import { Prisma } from './generated/browser';

export type EndpointWithCount = Prisma.EndpointGetPayload<{
  include: {
    _count: {
      select: {
        history: true,
      },
    },
  },
}>

export type UserWithCount = Prisma.UserGetPayload<{
  include: {
    _count: {
      select: {
        history: true,
      },
    },
  },
}>

export type FullAuditLogListener = Prisma.AuditLogListenerGetPayload<{
  include: {
    events: true
  }
}>
