import type { SortOrder } from '@/types/generated/internal/prismaNamespace';
import { HTTPMethod } from '../generated/browser';
import type { Pagination } from '.';

export interface FetchHistoryParam extends Pagination {
	orderDir?: SortOrder | undefined
	orderType?: 'accessedAt' | 'statusCode' | undefined
}

export interface CreateUserHistory {
	userId?: string | undefined
	endpointPath: string
	statusCode: number
	method: HTTPMethod
	responseTime: number
	ip: string
	agent: string
}