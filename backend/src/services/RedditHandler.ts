import type { LinkedRedditAccount, RedditPost, RedditHandlerErrorCode, RedditListingType, RedditPostData, RedditResponse, RedditTarget, RedditTokenResponse } from '@/types/services/Reddit';
import { symmetricDecrypt, symmetricEncrypt } from 'better-auth/crypto';
import CacheHandler from '@/helpers/handlers/CacheHandler';
import type Client from '@/helpers/Client';
import database from '@/accessors';
import axios from 'axios';

export default class RedditHandler extends CacheHandler<RedditPost[]> {
	private client: Client;
	private userAgent: string;
	private readonly baseURL = 'https://oauth.reddit.com';
	private account: LinkedRedditAccount | null;

	constructor(client: Client) {
		super();
		this.client = client;
		this.account = null;
		this.userAgent = `${this.client.config.NEXT_PUBLIC_COMPANY_NAME}/1.0`;
	}

	/**
	  * Extract a subreddit name from a Reddit subreddit URL, if provided.
	  * @param {string} name A subreddit name or Reddit URL.
	  * @returns {string} The subreddit name or the original value.
	*/
	parseSubredditName(name: string): string {
		const match = name.match(/^https:\/\/(?:www\.|old\.)?reddit\.com\/r\/([^/?#]+)\/?(?:[?#].*)?$/i);
		const subreddit = match?.[1];
		if (!subreddit) return name;

		try {
			return decodeURIComponent(subreddit);
		} catch {
			return name;
		}
	}

	/**
	  * Extract a Reddit username from a Reddit profile URL, if provided.
	  * @param {string} name A username or Reddit profile URL.
	  * @returns {string} The username or the original value.
	*/
	parseUserName(name: string): string {
		const profileUrl = name.match(/^https:\/\/(?:www\.|old\.)?reddit\.com\/(?:u|user)\/([^/?#]+)(?:\/submitted)?\/?(?:[?#].*)?$/i);
		const username = profileUrl?.[1];
		if (!username) return name;

		try {
			return decodeURIComponent(username);
		} catch {
			return name;
		}
	}

	/**
	  * Fetch and cache posts from a subreddit or user's submitted listing.
	  * @param {string} name The subreddit name or Reddit username.
	  * @param {RedditListingType} type The Reddit listing or sort order to fetch.
	  * @param {RedditTarget} target The kind of Reddit resource to fetch.
	  * @returns The listing data containing posts.
	*/
	async fetchPosts(name: string, type: RedditListingType, target: RedditTarget = 'subreddit'): Promise<RedditPost[]> {
		name = target === 'user' ? this.parseUserName(name) : this.parseSubredditName(name);
		const account = await this._getLinkedAccount();
		const cacheKey = `${target}_${name}_${type}`;
		const cached = this.get(cacheKey);
		if (cached) {
			this.client.logger.debug(`[RedditHandler] Hit cache for ${cacheKey}`);
			return cached;
		}

		// Fetch secret
		const secret = this.client.config.BETTER_AUTH_SECRET;
		if (!secret) throw new Error('BETTER_AUTH_SECRET is required to decrypt the Reddit account token.');

		// Fetch access token
		const expiresAt = account.accessTokenExpiresAt?.getTime();
		let token = '';
		if (account.accessToken && expiresAt && expiresAt > Date.now() + 60_000) {
			token = await symmetricDecrypt({ key: secret, data: account.accessToken });
		}
		if (!token) token = await this._refreshAccessToken(account, secret);

		let responseData: unknown;
		try {
			const endpoint = target === 'user' ? `${this.baseURL}/user/${encodeURIComponent(name)}/submitted` : `${this.baseURL}/r/${encodeURIComponent(name)}/${type}`;
			({ data: responseData } = await axios.get<unknown>(endpoint, {
				timeout: 15_000,
				params: {
					limit: 20,
					include_over_18: 'on',
					...(target === 'user' ? { sort: type } : {}),
				},
				headers: {
					Authorization: `Bearer ${token}`,
					'User-Agent': this.userAgent,
				},
			}));
		} catch (err) {
			if (axios.isAxiosError(err)) {
				if (err.response?.status === 404) throw new RedditHandlerError('TARGET_NOT_FOUND', 'Reddit target does not exist.');
				if (err.response?.status === 403) {
					const details = this._getRedditErrorMessage(err.response.data);
					throw new RedditHandlerError('TARGET_UNAVAILABLE', details ?? 'Reddit denied access to the requested target.');
				}
			}
			throw err;
		}

		if (!this._isRedditResponse(responseData)) throw new RedditHandlerError('INVALID_RESPONSE', 'Reddit returned an invalid posts response.');
		if (responseData.data.children.length > 0) this.set(cacheKey, responseData.data.children);
		this.client.logger.debug(`[RedditHandler] Hit API for ${cacheKey}`);
		return responseData.data.children;
	}

	/**
	  * Load the Reddit account linked to an administrator.
	  * @returns {LinkedRedditAccount} The linked account token fields.
	*/
	private async _getLinkedAccount(): Promise<LinkedRedditAccount> {
		if (this.account !== null) return this.account;

		try {
			this.client.logger.debug('[RedditHandler] Fetch Oauth2 account for fetching.');
			const account = await database.account.findFirst({
				where: { providerId: 'reddit', user: { role: 'ADMIN' } },
				select: { id: true, accessToken: true, accessTokenExpiresAt: true, refreshToken: true },
			});

			if (!account) throw new RedditHandlerError('ACCOUNT_NOT_LINKED', 'No Reddit account is linked to an admin.');
			this.account = account;
			return account;
		} catch {
			throw new RedditHandlerError('ACCOUNT_NOT_LINKED', 'No Reddit account is linked to an admin.');
		}

	}

	/**
	  * Refresh an expired access token and persist its encrypted replacement.
	  * @param {LinkedRedditAccount} account The linked Reddit account.
	  * @param {string} secret The Better Auth encryption secret.
	  * @returns {string} The new access token.
	*/
	private async _refreshAccessToken(account: LinkedRedditAccount, secret: string): Promise<string> {
		if (!account.refreshToken) throw new Error('The Reddit access token expired and the linked account has no refresh token. Reconnect it as an admin.');

		this.client.logger.debug('[RedditHandler] Refreshing access token.');
		const refreshToken = await symmetricDecrypt({ key: secret, data: account.refreshToken });
		const { data } = await axios.post<RedditTokenResponse>('https://www.reddit.com/api/v1/access_token', new URLSearchParams({ grant_type: 'refresh_token', refresh_token: refreshToken }),
			{
				timeout: 15_000,
				auth: { username: this.client.config.REDDIT_ID, password: this.client.config.REDDIT_SECRET },
				headers: {
					'Content-Type': 'application/x-www-form-urlencoded',
					'User-Agent': this.userAgent,
				},
			},
		);
		if (!data.access_token || !Number.isFinite(data.expires_in) || data.expires_in <= 0) {
			throw new Error('Reddit returned an invalid OAuth token response.');
		}

		const expiresAt = new Date(Date.now() + data.expires_in * 1000);
		const encryptedAccessToken = await symmetricEncrypt({ key: secret, data: data.access_token });
		const encryptedRefreshToken = data.refresh_token ? await symmetricEncrypt({ key: secret, data: data.refresh_token })	: undefined;
		await database.account.update({
			where: { id: account.id },
			data: {
				accessToken: encryptedAccessToken,
				accessTokenExpiresAt: expiresAt,
				...(encryptedRefreshToken && { refreshToken: encryptedRefreshToken }),
			},
		});

		return data.access_token;
	}

	/**
		* Check whether an unknown value has Reddit's listing response shape.
		* @param value The value returned by Reddit.
		* @returns Whether the value is a valid Reddit listing response.
	*/
	private _isRedditResponse(value: unknown): value is RedditResponse {
		if (typeof value !== 'object' || value === null || !('data' in value)) return false;
		const listing = value.data;
		if (typeof listing !== 'object' || listing === null || !('children' in listing) || !Array.isArray(listing.children)) return false;
		return listing.children.every((child: unknown) => typeof child === 'object' && child !== null && 'data' in child && this._isRedditPostData(child.data));
	}

	private _isRedditPostData(value: unknown): value is RedditPostData {
		return typeof value === 'object' && value !== null
		&& 'title' in value && typeof value.title === 'string'
		&& 'url' in value && typeof value.url === 'string'
		&& 'thumbnail' in value && (typeof value.thumbnail === 'string' || value.thumbnail === null)
		&& 'created_utc' in value && typeof value.created_utc === 'number'
		&& 'permalink' in value && typeof value.permalink === 'string'
		&& 'selftext' in value && typeof value.selftext === 'string'
		&& 'over_18' in value && typeof value.over_18 === 'boolean'
		&& 'is_video' in value && typeof value.is_video === 'boolean'
		&& 'pinned' in value && typeof value.pinned === 'boolean'
		&& 'author' in value && (typeof value.author === 'string' || value.author === null)
		&& 'subreddit' in value && typeof value.subreddit === 'string'
		&& 'subreddit_subscribers' in value && typeof value.subreddit_subscribers === 'number'
		&& 'ups' in value && typeof value.ups === 'number'
		&& 'downs' in value && typeof value.downs === 'number';
	}

	private _getRedditErrorMessage(value: unknown): string | undefined {
		if (typeof value !== 'object' || value === null) return undefined;
		if ('message' in value && typeof value.message === 'string') return value.message.slice(0, 256);
		if ('error_description' in value && typeof value.error_description === 'string') return value.error_description.slice(0, 256);
		if ('error' in value && typeof value.error === 'string') return value.error.slice(0, 256);
		if ('reason' in value && typeof value.reason === 'string') return value.reason.slice(0, 256);
		return undefined;
	}
}

export class RedditHandlerError extends Error {
	/**
	  * @param code A machine-readable error code for the API controller.
	  * @param message A human-readable description of the failure.
	*/
	constructor(readonly code: RedditHandlerErrorCode, message: string) {
		super(message);
		this.name = 'RedditHandlerError';
	}
}