import type {
	SteamAccount,
	SteamCheckAppVersionResponse,
	SteamCommunityBadgeProgressResponse,
	SteamFriendRelationship,
	SteamGetAppListResponse,
	SteamGetBadgesResponse,
	SteamGetFriendListResponse,
	SteamGetGlobalAchievementPercentagesResponse,
	SteamGetGlobalStatsForGameResponse,
	SteamGetNewsForAppResponse,
	SteamGetNumberOfCurrentPlayersResponse,
	SteamGetOwnedGamesResponse,
	SteamGetPlayerAchievementsResponse,
	SteamGetPlayerBansResponse,
	SteamGetPlayerSummariesResponse,
	SteamGetRecentlyPlayedGamesResponse,
	SteamResolveVanityURLResponse,
	SteamGetServersAtAddressResponse,
	SteamGetServerInfoResponse,
	SteamGetSteamLevelResponse,
	SteamGetSupportedAPIListResponse,
	SteamGetUserGroupListResponse,
	SteamGetUserStatsForGameResponse,
	SteamHandlerProps,
	SteamHttpMethod,
	SteamNewsOptions,
	SteamOwnedGamesOptions,
	SteamParams,
	SteamPlayer,
	SteamPlayerBan,
	SteamResponse,
} from '@/types/services/Steam';
import CacheHandler from '../helpers/handlers/CacheHandler';
import axios, { type AxiosRequestConfig } from 'axios';

export default class SteamHandler extends CacheHandler<SteamAccount> {
	public readonly token: string;
	private readonly baseURL = 'https://api.steampowered.com';

	constructor({ token }: SteamHandlerProps) {
		super();
		this.token = token;
	}

	/**
     * Executes a request against the Steam Web API.
     *
     * @template T Expected response type.
     * @param interfaceName Steam API interface.
     * @param method API method.
     * @param version API method version.
     * @param params Request parameters.
     * @param httpMethod HTTP request method.
     * @returns Parsed Steam API response.
     */
	private async request<T>(interfaceName: string, method: string, version: number, params: SteamParams = {}, httpMethod: SteamHttpMethod = 'GET'): Promise<T> {
		const url = `${this.baseURL}/${interfaceName}/${method}/v${version}/`;

		const searchParams = new URLSearchParams();
		searchParams.set('key', this.token);
		searchParams.set('format', 'json');

		for (const [key, value] of Object.entries(params)) {
			if (value !== undefined) searchParams.set(key, String(value));
		}

		const config: AxiosRequestConfig = {
			timeout: 15000,
			headers: {
				Accept: 'application/json',
			},
		};

		if (httpMethod === 'POST') {
			const { data } = await axios.post<T>(url, searchParams, {
				...config,
				headers: {
					...config.headers,
					'Content-Type': 'application/x-www-form-urlencoded',
				},
			});

			return data;
		}

		const { data } = await axios.get<T>(url, {
			...config,
			params: searchParams,
		});

		return data;
	}

	/**
    * Retrieves the interfaces and methods available to this API key.
  */
	async getSupportedAPIList(): Promise<SteamResponse<SteamGetSupportedAPIListResponse>> {
		return this.request<SteamResponse<SteamGetSupportedAPIListResponse>>('ISteamWebAPIUtil', 'GetSupportedAPIList', 1);
	}

	/**
    * Retrieves Steam API server information.
  */
	async getServerInfo(): Promise<SteamGetServerInfoResponse> {
		return this.request<SteamGetServerInfoResponse>('ISteamWebAPIUtil', 'GetServerInfo', 1);
	}

	/**
    * Resolves a Steam vanity URL to a SteamID64.
    *
    * @param username Steam vanity URL.
    * @param urlType Optional vanity URL type.
  */
	async getUserByUsername(username: string, urlType = 1): Promise<SteamResponse<SteamResolveVanityURLResponse>> {
		return this.request<SteamResponse<SteamResolveVanityURLResponse>>('ISteamUser', 'ResolveVanityURL', 1, { vanityurl: username, url_type: urlType });
	}

	/**
    * Retrieves basic information for one or more Steam accounts.
    *
    * @param steamIds SteamID64 values.
  */
	async getUserSummariesById(steamIds: string | string[]): Promise<SteamResponse<SteamGetPlayerSummariesResponse>> {
		return this.request<SteamResponse<SteamGetPlayerSummariesResponse>>('ISteamUser', 'GetPlayerSummaries', 2, { steamids: Array.isArray(steamIds) ? steamIds.join(',') : steamIds });
	}

	/**
    * Retrieves VAC and other ban information.
    * @param steamIds SteamID64 values.
  */
	async getUserBansById(steamIds: string | string[]): Promise<SteamGetPlayerBansResponse> {
		return this.request<SteamGetPlayerBansResponse>('ISteamUser', 'GetPlayerBans', 1, { steamids: Array.isArray(steamIds) ? steamIds.join(',') : steamIds });
	}

	/**
    * Retrieves a user's friends list.
    *
    * Only available for publicly visible friends lists.
    * @param steamId SteamID64.
    * @param relationship Friend relationship filter.
  */
	async getFriendListById(steamId: string, relationship: SteamFriendRelationship = 'friend'): Promise<SteamResponse<SteamGetFriendListResponse>> {
		return this.request<SteamResponse<SteamGetFriendListResponse>>('ISteamUser', 'GetFriendList', 1, { steamid: steamId, relationship });
	}

	/**
    * Retrieves the groups a Steam account belongs to.
    * @param steamId SteamID64.
  */
	async getUserGroupList(steamId: string): Promise<SteamResponse<SteamGetUserGroupListResponse>> {
		return this.request<SteamResponse<SteamGetUserGroupListResponse>>('ISteamUser', 'GetUserGroupList', 1, { steamid: steamId });
	}

	/**
    * Retrieves games owned by a Steam account.
    * @param steamId SteamID64.
    * @param options Additional filtering options.
  */
	async getOwnedGamesById(steamId: string, options: SteamOwnedGamesOptions = {}): Promise<SteamResponse<SteamGetOwnedGamesResponse>> {
		const params: SteamParams = {
			steamid: steamId,
			include_appinfo: options.includeAppInfo ?? true,
			include_played_free_games: options.includePlayedFreeGames ?? true,
		};

		options.appIdsFilter?.forEach((id, index) => {
			params[`appids_filter[${index}]`] = id;
		});

		return this.request<SteamResponse<SteamGetOwnedGamesResponse>>('IPlayerService', 'GetOwnedGames', 1, params);
	}

	/**
    * Retrieves recently played games.
    * @param steamId SteamID64.
    * @param count Maximum number of games.
  */
	async getRecentlyPlayedGames(steamId: string, count?: number): Promise<SteamResponse<SteamGetRecentlyPlayedGamesResponse>> {
		return this.request<SteamResponse<SteamGetRecentlyPlayedGamesResponse>>('IPlayerService', 'GetRecentlyPlayedGames', 1, { steamid: steamId, count });
	}

	/**
    * Retrieves a user's Steam level.
    * @param steamId SteamID64.
  */
	async getSteamLevel(steamId: string): Promise<SteamResponse<SteamGetSteamLevelResponse>> {
		return this.request<SteamResponse<SteamGetSteamLevelResponse>>('IPlayerService', 'GetSteamLevel', 1, { steamid: steamId });
	}

	/**
    * Retrieves a user's Steam badges.
    * @param steamId SteamID64.
  */
	async getBadges(steamId: string): Promise<SteamResponse<SteamGetBadgesResponse>> {
		return this.request<SteamResponse<SteamGetBadgesResponse>>('IPlayerService', 'GetBadges', 1, { steamid: steamId });
	}

	/**
    * Retrieves progress towards a specific community badge.
    * @param steamId SteamID64.
    * @param badgeId Badge ID.
  */
	async getCommunityBadgeProgress(steamId: string, badgeId: number): Promise<SteamResponse<SteamCommunityBadgeProgressResponse>> {
		return this.request<SteamResponse<SteamCommunityBadgeProgressResponse>>('IPlayerService', 'GetCommunityBadgeProgress', 1, { steamid: steamId, badgeid: badgeId });
	}

	/**
    * Retrieves a user's achievements for a game.
    * @param steamId SteamID64.
    * @param appId Steam application ID.
    * @param language Optional language code.
  */
	async getPlayerAchievements(steamId: string, appId: number, language?: string): Promise<SteamResponse<SteamGetPlayerAchievementsResponse>> {
		return this.request<SteamResponse<SteamGetPlayerAchievementsResponse>>('ISteamUserStats', 'GetPlayerAchievements', 1, { steamid: steamId, appid: appId, l: language });
	}

	/**
    * Retrieves a user's statistics for a game.
    * @param steamId SteamID64.
    * @param appId Steam application ID.
  */
	async getUserStatsForGame(steamId: string, appId: number): Promise<SteamResponse<SteamGetUserStatsForGameResponse>> {
		return this.request<SteamResponse<SteamGetUserStatsForGameResponse>>('ISteamUserStats', 'GetUserStatsForGame', 2, { steamid: steamId, appid: appId });
	}

	/**
    * Retrieves global achievement completion percentages.
    * @param appId Steam application ID.
  */
	async getGlobalAchievementPercentages(appId: number): Promise<SteamGetGlobalAchievementPercentagesResponse> {
		return this.request<SteamGetGlobalAchievementPercentagesResponse>('ISteamUserStats', 'GetGlobalAchievementPercentagesForApp', 2, { gameid: appId });
	}

	/**
    * Retrieves global statistics for a game.
    * @param appId Steam application ID.
    * @param statNames Names of the statistics to retrieve.
    * @param startDate Optional Unix timestamp.
    * @param endDate Optional Unix timestamp.
  */
	async getGlobalStatsForGame(appId: number, statNames: string[], startDate?: number, endDate?: number): Promise<SteamResponse<SteamGetGlobalStatsForGameResponse>> {
		const params: SteamParams = {
			appid: appId,
			count: statNames.length,
			startdate: startDate,
			enddate: endDate,
		};

		statNames.forEach((name, index) => {
			params[`name[${index}]`] = name;
		});

		return this.request<SteamResponse<SteamGetGlobalStatsForGameResponse>>('ISteamUserStats', 'GetGlobalStatsForGame', 1, params);
	}

	/**
    * Retrieves the current number of players in a game.
    * @param appId Steam application ID.
  */
	async getNumberOfCurrentPlayers(appId: number): Promise<SteamResponse<SteamGetNumberOfCurrentPlayersResponse>> {
		return this.request<SteamResponse<SteamGetNumberOfCurrentPlayersResponse>>('ISteamUserStats', 'GetNumberOfCurrentPlayers', 1, { appid: appId });
	}

	/**
    * Retrieves the Steam application catalogue.
    * @param lastAppId Pagination cursor.
    * @param maxResults Maximum number of results.
  */
	async getAppList(lastAppId?: number, maxResults?: number): Promise<SteamGetAppListResponse> {
		return this.request<SteamGetAppListResponse>('ISteamApps', 'GetAppList', 2, { last_appid: lastAppId, max_results: maxResults });
	}

	/**
    * Retrieves servers registered at an IP address.
    * @param address IP address.
  */
	async getServersAtAddress(address: string): Promise<SteamResponse<SteamGetServersAtAddressResponse>> {
		return this.request<SteamResponse<SteamGetServersAtAddressResponse>>('ISteamApps', 'GetServersAtAddress', 1, { addr: address });
	}

	/**
    * Checks whether a game server is running the latest version.
    * @param appId Steam application ID.
    * @param version Current server version.
  */
	async checkAppVersion(appId: number, version: number): Promise<SteamResponse<SteamCheckAppVersionResponse>> {
		return this.request<SteamResponse<SteamCheckAppVersionResponse>>('ISteamApps', 'UpToDateCheck', 1, { appid: appId, version });
	}

	/**
    * Retrieves news articles for a Steam game.
    * @param appId Steam application ID.
    * @param count Maximum number of articles.
    * @param maxLength Maximum article content length.
    * @param endDate Optional Unix timestamp.
    * @param feeds Optional feed names.
  */
	async getNewsForApp(appId: number, options: SteamNewsOptions = {}): Promise<SteamResponse<SteamGetNewsForAppResponse>> {
		return this.request<SteamResponse<SteamGetNewsForAppResponse>>('ISteamNews', 'GetNewsForApp', 2, { appid: appId, count: options.count ?? 20, maxlength: options.maxLength, enddate: options.endDate, feeds: options.feeds?.join(',') });
	}

	/**
    * Creates a clean SteamAccount object.
    * @param player Player summary.
    * @param bans Player ban information.
  */
	createAccount(player: SteamPlayer, bans?: SteamPlayerBan): SteamAccount {
		const statuses = [
			'Offline',
			'Online',
			'Busy',
			'Away',
			'Snooze',
			'Looking to trade',
			'Looking to play',
		] as const;

		return {
			id: player.steamid,
			url: player.profileurl,
			realname: player.realname,
			avatar: player.avatarfull,
			createdAt: player.timecreated,
			bans: {
				CommunityBanned: bans?.CommunityBanned ?? false,
				VACBanned: bans?.VACBanned ?? false,
				NumberOfVACBans: bans?.NumberOfVACBans ?? 0,
				DaysSinceLastBan: bans?.DaysSinceLastBan ?? 0,
				NumberOfGameBans: bans?.NumberOfGameBans ?? 0,
			},
			status: statuses[player.personastate] ?? 'Offline',
			countryCode: player.loccountrycode,
		};
	}
}
