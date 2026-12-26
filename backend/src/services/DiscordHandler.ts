import { DiscordAccount, DiscordUser } from '@/types/services/Discord';
import { CacheHandler, Client } from '@/helpers';
import axios from 'axios';

interface DiscordApiError {
	code?: number;
	global?: boolean;
	retry_after?: number;
	errors?: {
		user_id?: {
			_errors?: { code?: string; message?: string }[];
		};
	};
}

export class DiscordHandlerError extends Error {
	constructor(
		readonly code: 'RATE_LIMITED' | 'INVALID_USER_ID',
		readonly retryAfter?: number,
		readonly global?: boolean,
		readonly apiMessage?: string,
	) {
		super(code === 'RATE_LIMITED' ? 'Discord API rate limit exceeded.' : 'Invalid Discord user ID.');
		this.name = 'DiscordHandlerError';
	}
}

export default class DiscordHandler extends CacheHandler<DiscordAccount> {
	private readonly client: Client;
	private readonly baseURL = 'https://discord.com/api/v10';

	constructor(client: Client) {
		super();
		this.client = client;
	}

	/**
	 * Fetch a Discord account by user ID.
	 * @param {string} id The Discord user ID.
	 * @returns {DiscordAccount | undefined} The Discord account if found, otherwise undefined.
	 */
	async fetchById(id: string): Promise<DiscordAccount | undefined> {
		const cached = this.get(id);
		if (cached) {
			this.client.logger.debug(`[DiscordHandler] Hit cache for userId: ${id}`);
			return cached;
		}

		if (!this.client.config['DISCORD_TOKEN']) throw new Error('Discord bot token is not configured.');
		for (let retryCount = 0; retryCount <= 3; retryCount++) {
			try {
				const { data } = await axios.get<DiscordUser>(`${this.baseURL}/users/${id}`, {
					timeout: 15000,
					headers: {
						Authorization: `Bot ${this.client.config['DISCORD_TOKEN']}`,
						Accept: 'application/json',
					},
				});

				const user = new DiscordAccount(data);
				this.set(id, user);

				this.client.logger.debug(`[DiscordHandler] Hit API for userId: ${id}`);
				return user;
			} catch (err) {
				if (axios.isAxiosError<DiscordApiError>(err)) {
					const response = err.response;
					if (response?.status === 429) {
						const retryAfter = response.data?.retry_after;
						if (retryCount < 3 && typeof retryAfter === 'number' && Number.isFinite(retryAfter) && retryAfter >= 0 && retryAfter < 5) {
							await new Promise<void>((resolve) => setTimeout(resolve, retryAfter * 1000));
							continue;
						}

						throw new DiscordHandlerError('RATE_LIMITED', retryAfter, response.data?.global);
					}

					if (response?.data?.code === 50035 && response.data.errors?.user_id?._errors?.length) {
						throw new DiscordHandlerError('INVALID_USER_ID', undefined, undefined, response.data.errors.user_id._errors[0]?.message);
					}
				}

				const message = axios.isAxiosError(err) ? JSON.stringify(err.response?.data ?? err.message) : String(err);

				this.client.logger.error(`[DiscordHandler] Failed to fetch account ${id}: ${message}`);
				return undefined;
			}
		}

		throw new Error('Discord request exhausted its retry limit.');
	}
}