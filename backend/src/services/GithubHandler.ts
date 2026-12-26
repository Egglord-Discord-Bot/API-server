import { GithubRepo, GithubUser, type GithubRepoRawRequest, type GithubUserRawRequest } from '@/types/services/Github';
import CacheHandler from '@/helpers/handlers/CacheHandler';
import type Client from '@/helpers/Client';
import axios from 'axios';

export default class GithubHandler extends CacheHandler<GithubUser | GithubRepo> {
	private readonly client: Client;
	private readonly baseURL = 'https://api.github.com';

	constructor(client: Client) {
		super();
		this.client = client;
	}

	/**
	  * Fetch a github repo or username
	  * @param {string} username
	  * @param {string} repo
	  * @returns {GithubUser | GithubRepo | undefined} The response
	*/
	async fetch(username: string, repo?: string): Promise<GithubUser | GithubRepo | undefined> {
		const cacheKey = repo ? `${username}_${repo}` : username;
		const cached = this.get(cacheKey);
		if (cached) {
			this.client.logger.debug(`[GithubHandler] Hit cache for ${cacheKey}`);
			return cached;
		}

		try {
			const url = repo ? `${this.baseURL}/repos/${username}/${repo}`	: `${this.baseURL}/users/${username}`;
			const { data } = repo
				? await axios.get<GithubRepoRawRequest>(url, { timeout: 15000 })
				: await axios.get<GithubUserRawRequest>(url, { timeout: 15000 });
			const result = repo ? new GithubRepo(data as GithubRepoRawRequest) : new GithubUser(data as GithubUserRawRequest);

			this.set(cacheKey, result);
			this.client.logger.debug(`[GithubHandler] Hit API for ${cacheKey}`);
			return result;
		} catch (error) {
			const message = axios.isAxiosError(error)	? JSON.stringify(error.response?.data ?? error.message)	: String(error);

			this.client.logger.error(`[GithubHandler] Failed to fetch ${cacheKey}: ${message}`);
			return undefined;
		}
	}
}