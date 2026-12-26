export interface SteamHandlerProps {
	token: string;
}

export type SteamParams = Record<string, string | number | boolean | undefined>;
export type SteamHttpMethod = 'GET' | 'POST';
export type SteamFriendRelationship = 'all' | 'friend';
export type SteamAccountStatus = 'Offline' | 'Online' | 'Busy' | 'Away' | 'Snooze' | 'Looking to trade' | 'Looking to play';

export interface SteamResponse<T> {
	response: T;
}

export interface SteamPlayer {
	steamid: string;
	communityvisibilitystate: number;
	profilestate?: number;
	personaname: string;
	commentpermission?: number;
	profileurl: string;
	avatar: string;
	avatarmedium: string;
	avatarfull: string;
	avatarhash?: string;
	lastlogoff?: number;
	personastate: number;
	realname?: string;
	primaryclanid?: string;
	timecreated?: number;
	personastateflags?: number;
	loccountrycode?: string;
	locstatecode?: string;
	loccityid?: number;
}

export interface SteamPlayerBan {
	SteamId: string;
	CommunityBanned: boolean;
	VACBanned: boolean;
	NumberOfVACBans: number;
	DaysSinceLastBan: number;
	NumberOfGameBans: number;
	EconomyBan: string;
}

interface SteamSupportedMethod {
	name: string;
	version: number;
}

export interface SteamSupportedInterface {
	name: string;
	methods: SteamSupportedMethod[];
}

export interface SteamSupportedAPIList {
	interfaces: SteamSupportedInterface[];
}

export interface SteamOwnedGame {
	appid: number;
	name?: string;
	playtime_2weeks?: number;
	playtime_forever: number;
	img_icon_url: string;
	img_logo_url: string;
	has_community_visible_stats?: boolean;
	playtime_windows_forever?: number;
	playtime_mac_forever?: number;
	playtime_linux_forever?: number;
	rtime_last_played?: number;
}

export interface SteamAchievement {
	apiname: string;
	achieved: number;
	unlocktime: number;
	name?: string;
	description?: string;
}

export interface SteamUserStat {
	name: string;
	value: number;
}

export interface SteamNewsItem {
	gid: string;
	title: string;
	url: string;
	is_external_url: boolean;
	author: string;
	contents: string;
	feedlabel: string;
	date: number;
	feedname: string;
	feed_type: number;
	appid: number;
}

export interface SteamGameServer {
	addr: string;
	gmsindex: number;
	steamid: string;
	name: string;
	appid: number;
	gamedir: string;
	version: string;
	product: string;
	region: number;
	players: number;
	max_players: number;
	bots: number;
	map: string;
	secure: boolean;
	dedicated: boolean;
	os: string;
}

export interface SteamAccountSummary {
	players: SteamPlayer[];
}

export interface SteamPlayerBans {
	players: SteamPlayerBan[];
}

export interface SteamAccount {
	id: string;
	url: string;
	realname: string | undefined;
	avatar: string;
	createdAt: number | undefined;
	bans: Pick<SteamPlayerBan, 'CommunityBanned' | 'VACBanned' | 'NumberOfVACBans' | 'DaysSinceLastBan' | 'NumberOfGameBans'>;
	status: SteamAccountStatus;
	countryCode: string | undefined;
}

export type SteamGetSupportedAPIListResponse = SteamSupportedAPIList;
export interface SteamGetServerInfoResponse {
	servertime: number;
	servertimestring: string;
}
export interface SteamResolveVanityURLResponse {
	steamid?: string;
	success: number;
	message?: string;
}
export type SteamGetPlayerSummariesResponse = SteamAccountSummary;
export type SteamGetPlayerBansResponse = SteamPlayerBans;
export interface SteamGetFriendListResponse {
	friendslist?: {friends: {steamid: string; relationship: string; friend_since: number}[]};
}
export interface SteamGetUserGroupListResponse {
	success: boolean;
	groups: {gid: string}[];
}
export interface SteamGetOwnedGamesResponse {
	game_count: number;
	games: SteamOwnedGame[];
}
export interface SteamGetRecentlyPlayedGamesResponse {
	total_count: number;
	games: SteamOwnedGame[];
}
export interface SteamGetSteamLevelResponse {
	player_level: number;
}
export interface SteamBadge {
	badgeid: number;
	appid: number;
	level: number;
	completion_time: number;
	xp: number;
	scarcity: number;
}
export interface SteamGetBadgesResponse {
	badges: SteamBadge[];
	player_xp: number;
	player_level: number;
	player_xp_needed_to_level_up: number;
	player_xp_needed_current_level: number;
}
export type SteamCommunityBadgeProgressResponse = Record<string, unknown>;
export interface SteamGetPlayerAchievementsResponse {
	steamID: string;
	gameName: string;
	achievements: SteamAchievement[];
	success: boolean;
}
export interface SteamGetUserStatsForGameResponse {
	steamID: string;
	gameName: string;
	stats: SteamUserStat[];
	achievements: SteamAchievement[];
}
export interface SteamGetGlobalAchievementPercentagesResponse {
	achievementpercentages: {
		achievements: {name: string; percent: number}[];
	};
}
export interface SteamGetGlobalStatsForGameResponse {
	result: number;
	stats: {name: string; total: number}[];
}
export interface SteamGetNumberOfCurrentPlayersResponse {
	player_count: number;
	result: number;
}
export interface SteamApp {
	appid: number;
	name: string;
}
export interface SteamGetAppListResponse {
	applist: {apps: SteamApp[]};
}
export interface SteamGetServersAtAddressResponse {
	success: boolean;
	servers: SteamGameServer[];
}
export interface SteamCheckAppVersionResponse {
	success: boolean;
	up_to_date: boolean;
	version_is_available: boolean;
	required_version: number;
	message?: string;
}
export interface SteamGetNewsForAppResponse {
	appnews: {appid: number; newsitems: SteamNewsItem[]; count: number};
}

export interface SteamOwnedGamesOptions {
	includeAppInfo?: boolean;
	includePlayedFreeGames?: boolean;
	appIdsFilter?: number[];
}

export interface SteamNewsOptions {
	count?: number;
	maxLength?: number;
	endDate?: number;
	feeds?: string[];
}