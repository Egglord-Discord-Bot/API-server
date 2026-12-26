import type { CreateUserHistory, FetchHistoryParam } from '@/types/accessors/UserHistory';
import type { UserHistory } from '@/types/generated/browser';
import { skip } from '@prisma/client/runtime/client';
import type { Pagination } from '@/types/accessors';
import client from '.';

export default class UserHistoryAccessor {
	async create(data: CreateUserHistory): Promise<UserHistory> {
		const { userId, endpointPath, ip, agent, ...historyData } = data;
		return client.userHistory.create({
			data: {
				...historyData,
				user: {
					connect: userId ? {
						id: userId,
					} : skip,
				},
				endpoint: {
					connectOrCreate: {
						where: {
							path: endpointPath,
						},
						create: {
							path: endpointPath,
						},
					},
				},
				ipCon: {
					connectOrCreate: {
						where: {
							ip: data.ip,
						},
						create: {
							ip: data.ip,
						},
					},
				},
				UserAgentCon: {
					connectOrCreate: {
						where: {
							agent: data.agent,
						},
						create: {
							agent: data.agent,
						},
					},
				},
			},
		});
	}

	/**
	  *	Fetch the counts of each HTTP method in the user activity
	*/
	async fetchHTTPMethods() {
		const result = await client.userHistory.groupBy({
			by: ['method'],
			_count: { method: true },
		});

		return result.map(r => ({
			method: r.method,
			_count: r._count.method,
		}));
	}

	/**
		* Deletes an existing endpoint history
		* @param {number} id The id of the endpoint
		* @returns The deleted endpoint history
	*/
	async delete(id: number): Promise<UserHistory> {
		return client.userHistory.delete({
			where: { id },
		});
	}

	/**
		* Fetch a specific's user total history count
		* @param {bigint} userId The userId for getting their user history count
		* @returns The total number of entries by a user
	*/
	async fetchEndpointCountByUser(userId: string, excludeSessionEndpoints = false) {
		const l: { [key: string]: number } = {};
		const responseCodes = await client.userHistory.groupBy({
			by: ['endpointPath'],
			where: {
				userId,
				...(excludeSessionEndpoints && {
					NOT: [
						{ endpointPath: { startsWith: '/api/session' } },
						{ endpointPath: { startsWith: '/api/admin' } },
						{ endpointPath: { startsWith: '/api/internal' } },
					],
				}),
			},
		});

		for (const [, { endpointPath }] of Object.entries(responseCodes)) {
			l[endpointPath ?? ''] = await client.userHistory.count({
				where: {
					endpointPath, userId,
				},
			});
		}
		return l;
	}

	/**
		* Fetch a specific user's history
		* @param {bigint} data.userId The userId for getting their user history
		* @param {number} data.page The endpoint
		* @returns Array if user history entries based on userId
	*/
	async fetchEndpointUsagesPerUser({ userId, page, excludeSessionEndpoints = false }: {userId: string, excludeSessionEndpoints?: boolean} & Pagination): Promise<UserHistory[]> {
		return client.userHistory.findMany({
			orderBy: {
				createdAt: 'desc',
			},
			where: {
				userId,
				...(excludeSessionEndpoints && {
					NOT: [
						{ endpointPath: { startsWith: '/api/session' } },
						{ endpointPath: { startsWith: '/api/admin' } },
						{ endpointPath: { startsWith: '/api/internal' } },
					],
				}),
			},
			skip: page * 20,
			take: 20,
		});
	}

	/**
		* Fetch a specific's user total history count
		* @param {bigint} userId The userId for getting their user history count
		* @returns The total number of entries by a user
	*/
	async fetchCountByUserId(userId: string, excludeSessionEndpoints = false) {
		return client.userHistory.count({
			where: {
				userId,
				...(excludeSessionEndpoints && {
					NOT: [
						{ endpointPath: { startsWith: '/api/session' } },
						{ endpointPath: { startsWith: '/api/admin' } },
						{ endpointPath: { startsWith: '/api/internal' } },
					],
				}),
			},
		});
	}

	/**
		* Fetch counts of all entries based on response code
		* @returns Object of responseCode and total count
	*/
	async fetchResponseCodeCounts() {
		const result = await client.userHistory.groupBy({
			by: ['statusCode'],
			_count: { statusCode: true },
		});

		return Object.fromEntries(result.map(r => [r.statusCode, r._count.statusCode]));
	}

	/**
	  *	Fetch the counts of each HTTP status in the user activity
		* @returns count of each HTTP status
	*/
	async fetchHTTPStatus() {
		const result = await client.userHistory.groupBy({
			by: ['statusCode'],
			_count: { statusCode: true },
		});

		return result.map(r => ({
			code: r.statusCode,
			_count: r._count.statusCode,
		}));
	}

	/**
		* Fetch a list of the userHistory based on the params
		* @param {fetchUsersParam} filters The filters to fetch users
		* @param {number} filters.page The page index
		* @param {string} filters.orderDir The direction of sort
		* @param {string} filters.orderType The property to sort by
		* @returns An array of userHistory
	*/
	async fetchAll({ page, orderDir = 'desc', orderType = 'accessedAt' }: FetchHistoryParam): Promise<UserHistory[]> {
		if (orderType == 'statusCode') {
			return client.userHistory.findMany({
				orderBy: { statusCode: orderDir },
				skip: page * 20,
				take: 20,
			});
		}

		return client.userHistory.findMany({
			orderBy: { createdAt: orderDir },
			skip: page * 20,
			take: 20,
		});
	}

	/**
		* Fetch a specific's user total history count
		* @param {string} path The endpoint's path
		* @returns The total number of entries by a user
	*/
	async fetchByName(path: string): Promise<UserHistory[]> {
		return client.userHistory.findMany({
			where: {
				endpointPath: {
					startsWith: path,
				},
			},
			orderBy: {
				createdAt: 'desc',
			},
		});
	}

	/**
	  * Fetch list of activity between two dates
	  * @param {Date} oldDate The first date
		* @param {Date} newDate The old date
	*/
	async fetchActivityBetweenTwoDates(oldDate: Date, newDate: Date) {
		return client.userHistory.count({
			where: {
				createdAt: {
					gte: oldDate,
					lte: newDate,
				},
			},
		});
	}

	async fetchCount(userId?: string) {
		if (userId) return client.userHistory.count({ where: { userId } });
		return client.userHistory.count();
	}
}
