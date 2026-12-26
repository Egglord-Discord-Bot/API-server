import type { SortOrder } from '../generated/internal/prismaNamespace';
import type { Pagination } from '.';

export interface FetchUsersParam extends Pagination {
	sortOrder?: SortOrder | undefined
	sortType?: 'joinedAt' | 'requests' | undefined
	includeHistory?: boolean
	excludeSessionEndpoints?: boolean
	query?: string | undefined
}