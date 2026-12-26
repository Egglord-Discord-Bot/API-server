export type TwitchData = {
	id: string,
	login: string,
	display_name: string,
	type: string,
	broadcaster_type: string,
	description: string,
	profile_image_url: string,
	offline_image_url: string,
	view_count: number,
	created_at: string,
}

export type TwitchStreamSummary = {
	title: string,
	game: string,
	started_at: string,
	viewer_count: number,
	is_mature: boolean,
	thumbnail_url: string,
}

export type TwitchAccount = TwitchData & {
	followers: number,
	steaming: TwitchStreamSummary | null,
}

export interface TwitchRequest {
	total?: number,
	data: TwitchData[],
}

export interface TwitchLivestreamRequest {
	data: TwitchLivestreamData[],
}

export type TwitchLivestreamData = {
	id: string,
	user_id: string,
	user_login: string,
	user_name: string,
	game_id: string,
	game_name: string,
	type: string,
	title: string,
	viewer_count: number,
	started_at: string,
	language: string,
	thumbnail_url: string,
	tag_ids: string[],
	tags: string[],
	is_mature: boolean,
}

export class TwitchAccountBuilder {
	private streamSummary: TwitchStreamSummary | null = null;

	constructor(
		private readonly user: TwitchData,
		private readonly followers: number,
	) {}

	withStream(stream?: TwitchLivestreamData): this {
		if (stream?.viewer_count) {
			this.streamSummary = {
				title: stream.title,
				game: stream.game_name,
				started_at: stream.started_at,
				viewer_count: stream.viewer_count,
				is_mature: stream.is_mature,
				thumbnail_url: stream.thumbnail_url,
			};
		}
		return this;
	}

	build(): TwitchAccount {
		return {
			...this.user,
			followers: this.followers,
			steaming: this.streamSummary,
		};
	}
}

export interface TwitchFollowersRequest {
	total: number,
	data: TwitchFollowersData[],
}

export type TwitchFollowersData = {
	from_id: string,
	from_login: string,
	from_name: string,
	to_id: string,
	to_login: string,
	to_name: string,
	followed_at: string,
}

export type TwitchApiResponse = TwitchRequest | TwitchLivestreamRequest | TwitchFollowersRequest;

export type TwitchApiError = {
	error?: string,
	message?: string,
	status?: number,
}
