import type { FetchUsersParam } from '@/types/accessors/User';
import type { User } from '@/types/generated/browser';
import { LRUCache } from 'lru-cache';
import client from '.';

export default class UserAccessor {
	cache: LRUCache<string, User>;
	constructor() {
		this.cache = new LRUCache({
			max: 100,
			ttl: 1000 * 60 * 60,
		});
	}

	/**
		* Delete an existing user
		* @param {number} id The ID of the user
		* @returns The deleted user
	*/
	async delete(id: string): Promise<User> {
		this.cache.delete(id);
		return client.user.delete({
			where: { id },
		});
	}

	/**
		* Returns the total number of users who have a certain role
	*/
	async fetchRoleCounts() {
		const roles = await client.user.groupBy({
			by: 'role',
			_count: true,
		});

		const data: Partial<Record<string, number>> = {};
		for (const { _count, role } of roles) {
			data[role.toLocaleLowerCase()] = _count;
		}

		return data;
	}

	/**
		* Fetch the number of users who joined between 2 dates
		* @param {Date} oldDate The old date.
		* @param {Date} newDate The new date.
		* @returns The number of users
	*/
	async fetchUserJoinesBetweenTwoDates(oldDate: Date, newDate: Date) {
		return client.user.count({
			where: {
				createdAt: {
					gte: oldDate,
					lte: newDate,
				},
			},
		});
	}

	async searchByName(query: string) {
		return client.user.findMany({
			where: {
				name: {
					startsWith: query,
				},
			},
		});
	}

	async fetchCount(query?: string) {
		return client.user.count({
			...(query && { where: { name: { startsWith: query } } }),
		});
	}

	async fetchByAPIKey(key: string): Promise<User | null> {
		const apiKey = await client.apikey.findUnique({
			where: { key },
			include: { user: true },
		});
		return apiKey?.user ?? null;
	}

	async updateAPIKey(userId: string, key: string) {
		return client.apikey.upsert({
			where: {
				userId,
			},
			update: {
				key,
			},
			create: {
				key, userId,
			},
		});
	}

	/**
    * Fetch a list of the users based on the params
    * @param {fetchUsersParam} filters The filters to fetch users
    * @param {number} filters.page The page index
    * @param {string} filters.orderDir The direction of sort
    * @param {string} filters.orderType The property to sort by
    * @param {boolean} filters.includeHistory If the history count should be included
    * @returns An array of users
  */
	async fetchAll({ page, sortOrder = 'desc', sortType = 'joinedAt', includeHistory = true, excludeSessionEndpoints = false, query }: FetchUsersParam): Promise<User[]> {
		const historyCount = {
			select: {
				history: {
					where: {
						...(excludeSessionEndpoints && {
							NOT: [
								{ endpointPath: { startsWith: '/api/session' } },
								{ endpointPath: { startsWith: '/api/admin' } },
							],
						}),
					},
				},
			},
		};
		let users = [];
		if (sortType == 'requests') {
			users = await client.user.findMany({
				...(query && { where: { name: { startsWith: query } } }),
				orderBy: {
					history: {
						_count: sortOrder,
					},
				},
				skip: page * 20,
				take: 20,
				...(includeHistory && {
					include: {
						_count: historyCount,
					},
				}),
			});
		} else {
			users = await client.user.findMany({
				...(query && { where: { name: { startsWith: query } } }),
				orderBy: {
					createdAt: sortOrder,
				},
				skip: page * 20,
				take: 20,
				...(includeHistory && {
					include: {
						_count: historyCount,
					},
				}),
			});
		}

		return users;
	}

	async fetchById(id: string) {
		return client.user.findUnique({
			where: {
				id,
			},
			include: {
				_count: {
					select: {
						history: true,
					},
				},
			},
		});
	}
}
