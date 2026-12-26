import { fortniteSchema, leagueOfLegendsSchema, minecraftSchema, r6Schema } from '@/validators/endpoints/games';
import type { LolActiveGame, ValidRegions } from '@/types/games/LeagueOfLegends';
import { authenticatedHandler } from '@/middleware';
import type { AuthenticatedRequest } from '@/types';
import { status } from 'minecraft-server-util';
import { R6Account } from '@/types/games/R6';
import type Client from '@/helpers/Client';
import { LeagueHandler } from '@/helpers';
import type { Response } from 'express';
import { Error } from '@/utils';
import R6API from 'r6api.js';
import axios from 'axios';

// Endpoint GET /api/games/fortnite
export function getFortnite(client: Client) {
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		// Make sure the API admin has added the fortnite credentials
		if (client.config.FORTNITE_TOKEN?.length == 0) return Error.DisabledEndpoint(res);

		const result = fortniteSchema.safeParse(req.query);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);
		const { platform, username } = result.data;

		try {
			const data = await axios.get<Record<string, unknown>>(`https://api.fortnitetracker.com/v1/profile/${platform}/${encodeURIComponent(username)}`, {
				headers: { 'TRN-Api-Key': client.config.FORTNITE_TOKEN as string },
			});
			return res.json({ data: data });
		} catch (err) {
			client.logger.error(axios.isAxiosError(err) ? JSON.stringify(err.response?.data) : err);
			return Error.GenericError(res, `Failed to look up ${username}'s fortnite statistics.`);
		}
	});
}

// Endpoint GET /api/games/minecraft
export function getMinecraft(client: Client) {
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		const result = minecraftSchema.safeParse(req.query);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);

		try {
			const response = await status(result.data.host, result.data.port ?? 25565);
			return res.json({ data: response });
		} catch (err) {
			client.logger.error(err);
			return Error.GenericError(res, `Failed to get a response from: ${result.data.host}:${result.data.port ?? 25565}.`);
		}
	});
}

// Endpoint: GET /api/games/r6
export function getR6(client: Client) {
	const { findByUsername, getRanks, getStats, getProgression } = new R6API({ email: client.config['R6_EMAIL'] ?? '', password: client.config['R6_PASSWORD'] });
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		// Make sure the API admin has added the r6 credentials
		if (client.config['R6_EMAIL']?.length == 0 || client.config['R6_PASSWORD']?.length == 0) return Error.DisabledEndpoint(res);

		// Get the username, platform and region of the player
		const result = r6Schema.safeParse(req.query);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);
		const { username, platform, region } = result.data;

		try {
		// Get basic player info
			const { 0: player } = await findByUsername(platform, username);
			if (!player) return Error.GenericError(res, `User: ${username} does not exist on that platform (${platform}) or region (${region}).`);

			// Get player stats
			const [rankResults, statsResults, progressionResults] = await Promise.all([getRanks(platform, player.id),
				getStats(platform, player.id), getProgression(platform, player.id)]);
			const playerRank = rankResults[0];
			const playerStats = statsResults[0];
			const playerGame = progressionResults[0];
			if (!playerRank || !playerStats || !playerGame) return Error.GenericError(res, `No R6 statistics were found for ${username}.`);

			const { current, max } = playerRank.seasons[27].regions[region].boards.pvp_ranked;
			const { pvp, pve } = playerStats;
			const { level, xp } = playerGame;

			const data = new R6Account({
				id: player.userId,
				username: player.username,
				platform: player.platform,
				profileURL: player.avatar[500],
				rank: {
					current: {
						name: current.name,
						mmr: current.mmr,
					},
					max: {
						name: max.name,
						mmr: max.mmr,
					},
				},
				pvp: pvp.general, pve: pve.general, level, xp,
			});

			return res.json({ data: data });
		} catch (err) {
			client.logger.error(err);
			return Error.GenericError(res, `Failed to fetch ${username} R6 user statistics.`);
		}
	});
}

// Endpoint GET /api/games/league-of-legends
export function getLeagueOfLegends(client: Client) {
	const LeagueCacheHandler = new LeagueHandler({ token: client.config['RIOT_TOKEN'] });
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		const leagueResult = leagueOfLegendsSchema.safeParse(req.query);
		if (!leagueResult.success) return res.status(400).json({ error: 'Invalid query parameters.', details: leagueResult.error.issues });
		const { name: username, region } = leagueResult.data;

		// Validate region input

		// Fetch summoner details from cache or API (Don't cache activeGame as that can change frequently)
		let summoner = undefined;
		if (LeagueCacheHandler.get(`${region}_${username}`)) {
			summoner = LeagueCacheHandler.get(`${region}_${username}`);
			return res.json({ data: summoner });
		} else {
			// Fetch summoner information
			try {
				summoner = await LeagueCacheHandler.getSummonerByUsername(region as ValidRegions, username);

				// Fetch active game if summoner is in one.
				let activeGame = {} as LolActiveGame;
				try {
					activeGame = await LeagueCacheHandler.getActiveGameByUsername(region as ValidRegions, summoner!.id);
				} catch (err) {
					if (axios.isAxiosError(err)) client.logger.error(JSON.stringify(err.response?.data));
				}

				// Create object for showing data
				const data = LeagueCacheHandler.createAccount(summoner, activeGame.gameId == null ? undefined : activeGame);
				LeagueCacheHandler.set(summoner!.name, data);
				return res.json({ data });
			} catch (err) {
				client.logger.error(axios.isAxiosError(err) ? JSON.stringify(err.response?.data) : err);
				return Error.GenericError(res, `Failed to find summoner with name ${username} in region ${region}.`);
			}
		}
	});
}
