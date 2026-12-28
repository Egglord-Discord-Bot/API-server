import type { UserHistory, Notification } from '../generated/browser';
import type { EndpointWithCount, UserWithCount } from '../accessors';
import type { ExtendedEndpoint, ResponseCode } from '../';

export type Stats = {
	userCount: number
	endpointCount: number
	historyCount: number
};

export type AdminOverviewResponse = {
	historyCount: number
	userCount: number
	responseCodes: ResponseCode[]
	mostAccessedEndpoints: EndpointWithCount[]
};

export type AdminSystemResponse = {
	cpu: {
		usage: number,
		cores:number
	},
	users: number
	requests: number,
	memory: {
		using: number
		total: number
	},
	uptime: number
};

export type EndpointsResponse = { endpoints: (EndpointWithCount & Pick<ExtendedEndpoint, 'description' | 'parameters'>)[] };
export type UsersResponse = { users: UserWithCount[], total: number };
export type Backup = { name: string; size: number; creationDate: Date };
export type BackupsResponse = { backups: Backup[] };

export type UpdateAdminUserRequest = { userId: string; role?: string; username?: string; avatar?: string };
export type DiscordUserResponse = { error?: string; data?: { username: string; avatar: string } };
export type GeneratedResponse = Record<string, unknown>;

export type HistoryResponse = { history: UserHistory[]; total: number };
export type HistoryGraphResponse = { data: Record<string, number> };
export type GrowthResponse = {
	data: Record<string, number>
};
export type RegenerateTokenResponse = { newKey: string };
export type NotificationsResponse = { notifications: Notification[], total: number };
