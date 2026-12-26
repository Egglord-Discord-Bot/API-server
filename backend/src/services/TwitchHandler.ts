import { TwitchAccountBuilder, type TwitchAccount, type TwitchApiError, type TwitchApiResponse, type TwitchRequest, type TwitchLivestreamData, type TwitchLivestreamRequest, type TwitchData, type TwitchFollowersRequest } from '@/types/services/Twitch';
import CacheHandler from '@/helpers/handlers/CacheHandler';
import type { ClientConfig } from '@/types';
import axios from 'axios';

export default class TwitchHandler extends CacheHandler<TwitchAccount> {
	access_token: string | null;
	private readonly config: ClientConfig;

	constructor(config: ClientConfig) {
		super();
		this.config = config;
		this.access_token = null;
	}

	async fetchByUsername(usernameOrUrl: string): Promise<TwitchAccount | undefined> {
		const username = this.normalizeUsername(usernameOrUrl);
		if (!username) return undefined;

		const cached = this.get(username);
		if (cached) return cached;

		const twitchData = await this.getUserByUsername(username);
		if (!twitchData) return undefined;

		const [stream, followerCount] = await Promise.all([
			this.getStreamByUsername(username),
			this.getFollowersFromId(twitchData.id),
		]);

		const data = new TwitchAccountBuilder(twitchData, followerCount)
			.withStream(stream)
			.build();

		this.set(username, data);
		return data;
	}

	private normalizeUsername(usernameOrUrl: string): string | undefined {
		if (!/^[a-z][a-z\d+.-]*:\/\//i.test(usernameOrUrl)) return usernameOrUrl;

		try {
			const profileUrl = new URL(usernameOrUrl);
			if (!['http:', 'https:'].includes(profileUrl.protocol)) return undefined;
			if (!['twitch.tv', 'www.twitch.tv'].includes(profileUrl.hostname)) return undefined;

			const pathSegments = profileUrl.pathname.split('/').filter(Boolean);
			if (pathSegments.length !== 1) return undefined;

			const [segment] = pathSegments;
			if (!segment) return undefined;

			const username = decodeURIComponent(segment);
			return /^[a-zA-Z0-9_]{1,25}$/.test(username) ? username : undefined;
		} catch {
			return undefined;
		}
	}

	async getUserByUsername(login: string): Promise<TwitchData | undefined> {
		const user = await this.request<TwitchRequest>('/users', { login });
		return user?.data[0];
	}

	async getStreamByUsername(username: string): Promise<TwitchLivestreamData | undefined> {
		const stream = await this.request<TwitchLivestreamRequest>('/streams', { user_login: username });
		return stream?.data[0];
	}

	async request<T extends TwitchApiResponse>(endpoint: string, queryParams: Record<string, string> = {}): Promise<T | undefined> {
		return this.requestWithRetry<T>(endpoint, queryParams, true);
	}

	private async requestWithRetry<T extends TwitchApiResponse>(endpoint: string, queryParams: Record<string, string>, retryUnauthorized: boolean): Promise<T | undefined> {
		const qParams = new URLSearchParams(queryParams);
		try {
			const { data } = await axios.get<T | TwitchApiError>(`https://api.twitch.tv/helix${endpoint}?${qParams.toString()}`, {
				headers: {
					'Client-ID': this.config['TWITCH_ID'],
					'Authorization': `Bearer ${this.access_token}`,
				},
			});

			if ('error' in data && data.error === 'Unauthorized') {
				if (!retryUnauthorized) return undefined;
				await this.refreshTokens();
				return this.requestWithRetry<T>(endpoint, queryParams, false);
			}
			return data as T;
		} catch (err) {
			if (axios.isAxiosError<TwitchApiError>(err) && err.response?.status === 401 && retryUnauthorized) {
				await this.refreshTokens();
				return this.requestWithRetry<T>(endpoint, queryParams, false);
			}
			return undefined;
		}
	}

	async getFollowersFromId(id: string): Promise<number> {
		const followers = await this.request<TwitchFollowersRequest>('/channels/followers', { broadcaster_id: id });
		if (!followers) throw new Error('Failed to fetch Twitch followers.');
		return followers.total;
	}

	private async refreshTokens() {
		const { data } = await axios.post<{ access_token: string }>(`https://id.twitch.tv/oauth2/token?client_id=${this.config['TWITCH_ID']}&client_secret=${this.config['TWITCH_SECRET']}&grant_type=client_credentials`);
		this.access_token = data.access_token;
	}
}