export interface DiscordAvatarDecorationData {
	asset: string;
	sku_id: string;
}

export interface DiscordNameplate {
	sku_id: string;
	asset: string;
	label: string;
	palette: string;
}

export interface DiscordCollectibles {
	nameplate?: DiscordNameplate;
}

export interface DiscordPrimaryGuild {
	identity_guild_id: string | null;
	identity_enabled: boolean | null;
	tag: string | null;
	badge: string | null;
}

export interface DiscordUser {
	id: string;
	username: string;
	discriminator: string;
	global_name: string | null;
	avatar: string | null;
	bot?: boolean;
	system?: boolean;
	mfa_enabled?: boolean;
	banner?: string | null;
	accent_color?: number | null;
	locale?: string;
	verified?: boolean;
	email?: string | null;
	flags?: number;
	premium_type?: number;
	public_flags?: number;
	avatar_decoration_data?: DiscordAvatarDecorationData | null;
	collectibles?: DiscordCollectibles;
	primary_guild?: DiscordPrimaryGuild | null;
}

export interface DiscordAccount extends Omit<DiscordUser, 'avatar'> {
	avatar: string;
}

export class DiscordAccount implements DiscordAccount {
	declare id: string;
	declare username: string;
	declare discriminator: string;
	declare global_name: string | null;
	declare avatarURL: string;
	declare bot?: boolean;
	declare system?: boolean;
	declare mfa_enabled?: boolean;
	declare banner?: string | null;
	declare accent_color?: number | null;
	declare locale?: string;
	declare verified?: boolean;
	declare email?: string | null;
	declare flags?: number;
	declare premium_type?: number;
	declare public_flags?: number;
	declare avatar_decoration_data?: DiscordAvatarDecorationData | null;
	declare collectibles?: DiscordCollectibles;
	declare primary_guild?: DiscordPrimaryGuild | null;

	constructor(data: DiscordUser) {
		Object.assign(this, data);
		this.avatarURL = this.formatAvatarURL(data.avatar, data.id, data.discriminator);
	}

	private formatAvatarURL(avatar: string | null, id: string, discriminator: string) {
		if (avatar === null) {
			const legacyDiscriminator = Number(discriminator);
			const defaultAvatarIndex = legacyDiscriminator !== 0
				? legacyDiscriminator % 5
				: Number(BigInt(id) >> BigInt(22)) % 6;
			return `https://cdn.discordapp.com/embed/avatars/${defaultAvatarIndex}.png`;
		}

		const extension = avatar.startsWith('a_') ? 'gif' : 'png';
		return `https://cdn.discordapp.com/avatars/${id}/${avatar}.${extension}`;
	}
}
