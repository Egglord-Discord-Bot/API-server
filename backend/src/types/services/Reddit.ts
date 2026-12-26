/** A post item in a Reddit listing response. */
export type RedditPost = {
	data: RedditPostData
}

/** A text or emoji element in Reddit flair. */
export type RedditFlairRichText = {
	e: string
	t?: string
	a?: string
	u?: string
}

/** Embed information Reddit may include for linked media. */
export type RedditMediaEmbed = {
	content?: string
	height?: number
	width?: number
	scrolling?: boolean
}

/** Video metadata Reddit may include for a post. */
export type RedditVideo = {
	fallback_url?: string
	height?: number
	width?: number
	scrubber_media_url?: string
	dash_url?: string
	duration?: number
	hls_url?: string
	is_gif?: boolean
	transcoding_status?: string
}

/** Provider information Reddit may include for embedded content. */
export type RedditOEmbed = {
	title?: string
	description?: string
	thumbnail_url?: string
	provider_name?: string
	height?: number
	width?: number
	html?: string
}

/** Media metadata attached to a Reddit post. */
export type RedditMedia = {
	reddit_video?: RedditVideo
	oembed?: RedditOEmbed
}

/** Award information attached to a Reddit post. */
export type RedditAward = {
	id?: string
	name?: string
	description?: string
	icon_url?: string
	static_icon_url?: string
	icon_width?: number
	icon_height?: number
	static_icon_width?: number
	static_icon_height?: number
	count?: number
	coin_price?: number
	coin_reward?: number
	days_of_premium?: number
	award_type?: string
	award_sub_type?: string
	subreddit_id?: string | null
}

/** A user report containing a reason and the number of reports. */
export type RedditUserReport = [reason: string, count: number]

/** A moderator report containing a reason and moderator name. */
export type RedditModeratorReport = [reason: string, moderator: string | null]

/** Raw Reddit listing post data; unconsumed API fields are optional. */
export interface RedditPostData {
	title: string
	url: string
	thumbnail: string | null
	created_utc: number
	permalink: string
	selftext: string
	over_18: boolean
	is_video: boolean
	pinned: boolean
	author: string | null
	subreddit: string
	subreddit_subscribers: number
	ups: number
	downs: number

	approved_at_utc?: number | null
	author_fullname?: string | null
	saved?: boolean
	mod_reason_title?: string | null
	gilded?: number
	clicked?: boolean
	link_flair_richtext?: RedditFlairRichText[]
	subreddit_name_prefixed?: string
	hidden?: boolean
	pwls?: number | null
	link_flair_css_class?: string | null
	thumbnail_height?: number | null
	top_awarded_type?: string | null
	hide_score?: boolean
	name?: string
	quarantine?: boolean
	link_flair_text_color?: string
	upvote_ratio?: number
	author_flair_background_color?: string | null
	subreddit_type?: string
	total_awards_received?: number
	media_embed?: RedditMediaEmbed
	thumbnail_width?: number | null
	author_flair_template_id?: string | null
	is_original_content?: boolean
	user_reports?: RedditUserReport[]
	secure_media?: RedditMedia | null
	is_reddit_media_domain?: boolean
	is_meta?: boolean
	category?: string | null
	secure_media_embed?: RedditMediaEmbed
	link_flair_text?: string | null
	can_mod_post?: boolean
	score?: number
	approved_by?: string | null
	is_created_from_ads_ui?: boolean
	author_premium?: boolean
	edited?: boolean | number
	author_flair_css_class?: string | null
	author_flair_richtext?: RedditFlairRichText[]
	gildings?: Record<string, number>
	content_categories?: string[] | null
	is_self?: boolean
	mod_note?: string | null
	created?: number
	link_flair_type?: string
	wls?: number | null
	removed_by_category?: string | null
	banned_by?: string | null
	author_flair_type?: string
	domain?: string
	allow_live_comments?: boolean
	selftext_html?: string | null
	likes?: boolean | null
	suggested_sort?: string | null
	banned_at_utc?: number | null
	view_count?: number | null
	archived?: boolean
	no_follow?: boolean
	is_crosspostable?: boolean
	all_awardings?: RedditAward[]
	awarders?: string[]
	media_only?: boolean
	can_gild?: boolean
	spoiler?: boolean
	locked?: boolean
	author_flair_text?: string | null
	treatment_tags?: string[]
	visited?: boolean
	removed_by?: string | null
	num_reports?: number | null
	distinguished?: string | null
	subreddit_id?: string
	mod_reports?: RedditModeratorReport[]
	author_is_blocked?: boolean
	mod_reason_by?: string | null
	removal_reason?: string | null
	link_flair_background_color?: string | null
	id?: string
	is_robot_indexable?: boolean
	report_reasons?: string[] | null
	discussion_type?: string | null
	num_comments?: number
	send_replies?: boolean
	contest_mode?: boolean
	author_patreon_flair?: boolean
	author_flair_text_color?: string | null
	stickied?: boolean
	num_crossposts?: number
	media?: RedditMedia | null
}

export type RedditData = {
	children: RedditPost[]
}

export type RedditResponse = {
	data: RedditData
}

export type RedditTokenResponse = {
	access_token: string
	expires_in: number
	refresh_token?: string
}

export type RedditTarget = 'subreddit' | 'user'
export type RedditListingType = 'hot' | 'new' | 'top' | 'best' | 'rising'

export type LinkedRedditAccount = {
	id: string
	accessToken: string | null
	accessTokenExpiresAt: Date | null
	refreshToken: string | null
}

export type RedditHandlerErrorCode = 'ACCOUNT_NOT_LINKED' | 'TARGET_NOT_FOUND' | 'TARGET_UNAVAILABLE' | 'INVALID_RESPONSE' | 'NO_ACCOUNT_SAVED'