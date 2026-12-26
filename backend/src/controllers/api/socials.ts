import { DiscordHandler, DiscordHandlerError, TwitchHandler, GithubHandler, RedditHandler, RedditHandlerError } from '@/services';
import { validateDiscordUserIdSchema, validateGithubSchema, validateUsernameSchema } from '@/validators/endpoints/socials';
import { redditSchema } from '@/validators/endpoints/info';
import { authenticatedHandler } from '@/middleware';
import { RedditPost } from '@/types/socials/Reddit';
import { AuthenticatedRequest } from '@/types';
import type Client from '@/helpers/Client';
import { SteamHandler } from '@/helpers';
import type { Response } from 'express';
import { Error, Utils } from '@/utils';
import axios from 'axios';

function getSteamVanityName(value: string): string {
	if (!value.startsWith('http://') && !value.startsWith('https://')) return value;

	try {
		const url = new URL(value);
		if (url.protocol !== 'https:' || !['steamcommunity.com', 'www.steamcommunity.com'].includes(url.hostname)) return value;

		const segments = url.pathname.split('/').filter(Boolean);
		if (segments.length !== 2 || segments[0] !== 'id') return value;

		return decodeURIComponent(segments[1] ?? value);
	} catch {
		return value;
	}
}

// Endpoint: GET /api/socials/discord
export function getDiscord(client: Client) {
	const Discord = new DiscordHandler(client);
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		const result = validateDiscordUserIdSchema.safeParse(req.query);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);

		try {
			const user = await Discord.fetchById(result.data.userId);
			return res.json({ data: user });
		} catch (err) {
			if (err instanceof DiscordHandlerError) {
				if (err.code === 'RATE_LIMITED') return Error.RateLimited(res, err.retryAfter, err.global);
				const maxValue = err.apiMessage?.match(/less than or equal to\s+(\d+)/i)?.[1];
				const message = maxValue
					? `Invalid Discord user ID. It must be less than or equal to ${maxValue}.`
					: 'Invalid Discord user ID.';
				return Error.IncorrectQuery(res, [{ message }]);
			}

			client.logger.error(err);
			return Error.GenericError(res, 'Failed to fetch discord account.');
		}
	});
}

// Endpoint: GET /api/socials/github
export function getGithub(client: Client) {
	const Github = new GithubHandler(client);
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		const result = validateGithubSchema.safeParse(req.query);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);

		try {
			const { username, repo } = result.data;
			const data = await Github.fetch(username, repo);
			if (!data) return Error.GenericError(res, `Failed to fetch Github ${repo ? `repository: ${repo} from user: ${username}` : `user: ${username}`}.`);

			return res.json({ data });
		} catch (err) {
			client.logger.error(err);
			return Error.GenericError(res, 'Failed to fetch github data.');
		}
	});
}

// Endpoint: GET /api/socials/steam
export function getSteam(client: Client) {
	const SteamCacheHandler: SteamHandler = new SteamHandler({ token: client.config['STEAM_TOKEN'] });
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		// Make sure the API admin has added the steam credentials
		if (client.config['STEAM_TOKEN']?.length == 0) return Error.DisabledEndpoint(res);

		const result = validateUsernameSchema.safeParse(req.query);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);
		const username = getSteamVanityName(result.data.username);

		let data = SteamCacheHandler.get(username);
		if (!data) {
			try {
				// Convert steam username to steam ID
				const user = await SteamCacheHandler.getUserByUsername(username);
				if (user.response.message == 'No match') return Error.GenericError(res, 'No steam account with that name');
				const steamId = user.response.steamid;
				if (!steamId) return Error.GenericError(res, 'No steam account with that name');

				// Fetch player data + VAC bans
				const [playerSum, playerBans] = await Promise.all([SteamCacheHandler.getUserSummariesById(steamId), SteamCacheHandler.getUserBansById(steamId)]);
				const player = playerSum.response.players[0];
				if (!player) return Error.GenericError(res, 'No Steam player data was returned for that account');
				data = SteamCacheHandler.createAccount(player, playerBans.players[0]);

				const friendlist = await SteamCacheHandler.getFriendListById(steamId);
				console.dir(friendlist, { depth: null });
			} catch (err) {
				client.logger.error(axios.isAxiosError(err) ? JSON.stringify(err.response?.data) : err);
				return Error.GenericError(res, `Failed to fetch Steam account with name: ${username}.`);
			}
		}

		return res.json({ data });
	});
}

// Endpoint: GET /api/socials/twitch
export function getTwitch(client: Client) {
	const TwitchCacheHandler = new TwitchHandler(client.config);
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		// Make sure the API admin has added the twitch credentials
		if (client.config['TWITCH_ID']?.length == 0 || client.config['TWITCH_SECRET']?.length == 0) return Error.DisabledEndpoint(res);

		const result = validateUsernameSchema.safeParse(req.query);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);
		const { username } = result.data;

		try {
			const data = await TwitchCacheHandler.fetchByUsername(username);
			if (data == undefined) return Error.GenericError(res, 'Incorrect Username.');
			return res.json({ data });
		} catch (err) {
			client.logger.error(axios.isAxiosError(err) ? JSON.stringify(err.response?.data) : err);
			return Error.GenericError(res, `Failed to fetch Twitch account with name: ${username}.`);
		}
	});
}

// Endpoint: GET /api/socials/reddit
export function getReddit(client: Client) {
	const redditHandler = new RedditHandler(client);
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		if (!client.config.REDDIT_ID || !client.config.REDDIT_SECRET || !client.config.BETTER_AUTH_SECRET) return Error.DisabledEndpoint(res);
		const result = redditSchema.safeParse(req.query);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);
		const { type, name, target } = result.data;
		const resource = target === 'user' ? 'Reddit user' : 'Subreddit';

		try {
			const posts = await redditHandler.fetchPosts(name, type, target);
			if (posts.length === 0) return Error.GenericError(res, `${resource}: ${name} exists but has no posts yet.`);

			const post = posts[Utils.randomInteger(posts.length, 0)];
			if (!post) return Error.GenericError(res, `No post could be selected from ${resource.toLowerCase()}: ${name}.`);
			return res.json({ data: new RedditPost(post.data) });
		} catch (err) {
			let errorMessage = `Failed to fetch posts from ${resource.toLowerCase()}: ${name}.`;
			if (err instanceof RedditHandlerError) {
				client.logger.error(`[RedditHandler] ${err.code}: ${err.message}`);
				switch (err.code) {
					case 'ACCOUNT_NOT_LINKED':
						return Error.DisabledEndpoint(res);
					case 'TARGET_NOT_FOUND':
						errorMessage = `${resource}: ${name} does not exist.`;
						break;
					case 'TARGET_UNAVAILABLE':
						errorMessage = `${resource}: ${name} is unavailable. ${err.message}`;
						break;
					case 'INVALID_RESPONSE':
						errorMessage = `${errorMessage} ${err.message}`;
						break;
				}
			} else {
				const details = axios.isAxiosError(err) ? `HTTP ${err.response?.status ?? 'request error'}: ${JSON.stringify(err.response?.data ?? err.message)}`	: err;
				client.logger.error(`[RedditHandler] ${details}`);
				errorMessage = `${errorMessage} ${details}`;
			}
			return Error.GenericError(res, errorMessage);
		}
	});
}