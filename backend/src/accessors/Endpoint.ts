import type { CreateEndpointData, EndpointWithCount, UpdateEndpointData } from '@/types/accessors/Endpoint';
import { Endpoint } from '@/types/generated/browser';
import { LRUCache } from 'lru-cache';
import { Utils } from '@/utils';
import client from '.';

export default class EndpointAccessor {
	cache: LRUCache<string, Endpoint>;
	constructor() {
		this.cache = new LRUCache({
			max: 100,
			ttl: 1000 * 60 * 60,
		});
	}

	/**
		* Create an endpoint data
		* @param {CreateEndpointData} data The data for creating endpoint data
		* @returns {Endpoint} The new endpoint
	*/
	async create(data: CreateEndpointData): Promise<Endpoint> {
		const endpoint = await client.endpoint.upsert({
			where: {
				path: data.path,
			},
			create: {
				path: data.path,
				cooldown: Utils.skipUndefined(data.cooldown),
				maxRequests: Utils.skipUndefined(data.maxRequests),
				maxRequestsPer: Utils.skipUndefined(data.maxRequestsPer),
				isPremiumOnly: Utils.skipUndefined(data.isPremiumOnly),
				isValid: data.isValid == undefined ? false : data.isValid,
			},
			update: {
				path: data.path,
				cooldown: Utils.skipUndefined(data.cooldown),
				maxRequests: Utils.skipUndefined(data.maxRequests),
				maxRequestsPer: Utils.skipUndefined(data.maxRequestsPer),
				isPremiumOnly: Utils.skipUndefined(data.isPremiumOnly),
				isValid: data.isValid == undefined ? false : data.isValid,
			},
		});

		this.cache.set(endpoint.path, endpoint);
		return endpoint;
	}

	/**
		* Updated an existing endpoint data entry
		* @param {UpdateEndpointData} data The data for updating the endpoint data
		* @returns {Endpoint} The updated endpoint
	*/
	async update(data: UpdateEndpointData): Promise<Endpoint> {
		const endpoint = await client.endpoint.update({
			where: {
				path: data.path,
			},
			data: {
				cooldown: Utils.skipUndefined(data.cooldown),
				maxRequests: Utils.skipUndefined(data.maxRequests),
				maxRequestsPer: Utils.skipUndefined(data.maxRequestsPer),
				isBlocked: Utils.skipUndefined(data.isBlocked),
				isPremiumOnly: Utils.skipUndefined(data.isPremiumOnly),
				isValid: Utils.skipUndefined(data.isValid),
			},
		});

		this.cache.set(endpoint.path, endpoint);
		return endpoint;
	}

	/**
		* Delete an endpoint from the databasee
		* @param {string} path The endpoint's path
		* @returns The old endpoint data
	*/
	async delete(path: string) {
		this.cache.delete(path);
		return client.endpoint.delete({
			where: { path },
		});
	}

	/**
		* Fetch an array of endpoint data entries
		* @param {?boolean} includeHistory Include the history with the request
		* @returns An array of endpoint data entries
	*/
	async fetchAll(includeHistory?: boolean): Promise<EndpointWithCount[]> {
		return client.endpoint.findMany({
			include: {
				_count: !includeHistory ? false : {
					select: {
						history: includeHistory,
					},
				},
			},
		});
	}

	/**
		* Fetch all history that has name that starts with the param
		* @param {string} path The name for searching
		* @param {?boolean} includeHistory Include the history with the request
		* @returns Array of user history entries
	*/
	async fetchByPath(path: string, includeHistory?: boolean): Promise<Endpoint | null> {
		let endpoint = this.cache.get(path) ?? null;
		if (endpoint == null) {
			endpoint = await client.endpoint.findFirst({
				where: {
					path: {
						startsWith: path,
					},
				},
				include: includeHistory ? {
					_count: {
						select: {
							history: true,
						},
					},
				} : {},
			});
			if (endpoint != null) this.cache.set(path, endpoint);
		}
		return endpoint;
	}

	async fetchMostAccessEndpoints(excludeSessionEndpoints?: boolean) {
		return client.endpoint.findMany({
			include: {
				_count: {
					select: {
						history: true,
					},
				},
			},
			where: {
				history: {
					some: {},
				},
				isValid: true,
				...(excludeSessionEndpoints && {
					NOT: [
						{ path: { startsWith: '/api/session' } },
						{ path: { startsWith: '/api/admin' } },
					],
				}),
			},
			orderBy: {
				history: {
					_count: 'desc',
				},
			},
			take: 20,
		});
	}

	/**
		* Returns the total number of entries
		* @returns The total number of entries
	*/
	async fetchCount() {
		return this.cache.size;
	}
}
