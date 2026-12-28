import type { AuditLog, HTTPMethod, Notification } from '../generated/browser';
import type { DatabaseBackup, StringNumberObj } from '..';
import type { UserWithCount } from '../accessors';

// Types for Admin Logs Services
export interface GetAuditLogActivityResult {
  [key: string]: {
    user: number
    file: number
    storage: number
    system: number
    session: number
  }
}

export interface GetLogListResult {
  logs: AuditLog[]
  total: number
}

export interface GetFileByNameResult {
  logs: string[]
  total: number
}

export interface GetLogTypesResult {
  resourceTypes: {
    user: number
    file: number
    storage: number
    system: number
    session: number
  },
  successRates: {
    true: number
    false: number
  }
}

export interface GetAuditLogsResult {
  logs: AuditLog[]
  total: number
}

export interface GetNotificationsByUserIdParams {
  userId: string
  page: number
}

export interface GetNotificationsByUserIdResult {
  notifications: Notification[]
  total: number
}

export interface GetAllResult {
  users: UserWithCount[]
  total: number
}

type StorageMediumStats = {
  name: string
  used: number
  total: number
}

export interface GetAdminStatsResult {
  storage: {
    totalFiles: number
    medium: StorageMediumStats[]
  }
  memory: {
    using: number
    total: number
  }
  cpu: {
    total: number
    avg: number[]
  }
  users: {
    total: number
    active: number
    new: number
  }
  uptime: number
}

export interface GetFileStatsResult {
  files: number
  folders: number
  avgFileSize: number
  mostCommonFileTypes: StringNumberObj
  deletedFiles: number
  newFiles: number
  totalStorageSize: number
}

type NetworkMethodStats = {
  method: HTTPMethod
  _count: number
}

type NetworkStatusStats = {
  code: number
  _count: number
}

export interface GetNetworkStatsResult {
  network: {
    incomingBytes: number
    outgoingBytes: number
  }
  methods: NetworkMethodStats[]
  status: NetworkStatusStats[]
  duration: number
  total: number
}

export interface GetSubscriptionStatsResult {
  payingUsers: number
  newCustomers: number
  mostPopular: string
  totalRevenue: number
}

export interface GetSystemStatsResult {
  memory: {
    using: number,
    total: number
  },
  uptime: number,
  logs: {
    totalByteSize: number,
    count: number
  },
  network: number,
  backup: DatabaseBackup
}

export interface GetUserStatsResult {
  total: number
  active: number
  new: number
  avgstorageUsage: number
  banned: number
  admins: number
}

export interface GetUserRetentionResults {
  files: StringNumberObj
  sessions: StringNumberObj
}

export interface GetNetworkTrafficResult {
  [key: string]: {
    incomingBytes: number
    outgoingBytes: number
  }
}