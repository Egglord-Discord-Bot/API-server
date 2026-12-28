import type { AdminOverviewResponse, AdminSystemResponse, BackupsResponse, DiscordUserResponse,
	EndpointsResponse, GeneratedResponse, GrowthResponse, UpdateAdminUserRequest, UsersResponse } from '@/types/Services';
import type { Endpoint, UserHistory } from '@/types/generated/browser';
import type { UserWithCount } from '@/types/accessors';
import type { timeInterval } from '@/types';
import APIAdminLogs from './admin/logs';
import API from './index';

export type RedditIntegrationStatus = {
	connected: boolean
	accountId?: string
	linkedBy?: string
	updatedAt?: string
};

export default class APIAdmin {
	public LOGS: APIAdminLogs = new APIAdminLogs();

	getAdminOverview(signal?: AbortSignal) {
		return API.fetch<AdminOverviewResponse>('/api/admin/stats', { signal });
	}

	getAdminSystem(signal?: AbortSignal) {
		return API.fetch<AdminSystemResponse>('/api/admin/system', { signal });
	}

	getRedditIntegration() {
		return API.fetch<RedditIntegrationStatus>('/api/admin/reddit/status');
	}

	startRedditIntegration() {
		return API.fetch<{ url: string }>('/api/admin/reddit/connect', { method: 'POST' });
	}

	disconnectRedditIntegration() {
		return API.fetch('/api/admin/reddit/disconnect', { method: 'POST' });
	}

	getAdminHistoryGrowth(frame: timeInterval, signal?: AbortSignal) {
		return API.fetch<GrowthResponse>(`/api/admin/history/growth?interval=${frame}`, { signal });
	}

	getAdminEndpoints(signal: AbortSignal, params: URLSearchParams) {
		return API.fetch<EndpointsResponse>(`/api/admin/endpoints?${params}`, { signal });
	}

	getAdminHistory(signal: AbortSignal, params: URLSearchParams) {
		return API.fetch<{history: UserHistory[], total: number}>(`/api/admin/history?${params}`, { signal });
	}

	getAdminUserGrowth(frame: timeInterval, signal?: AbortSignal) {
		return API.fetch<GrowthResponse>(`/api/admin/users/growth?interval=${frame}`, { signal });
	}

	updateEndpoint(endpoint: Endpoint) {
		return API.fetch('/api/admin/endpoints/update', {
			method: 'PATCH',
			body: JSON.stringify(endpoint),
		});
	}

	getAdminUsers(signal: AbortSignal, params: URLSearchParams) {
		return API.fetch<UsersResponse>(`/api/admin/users?${params}`, { signal });
	}

	searchAdminUsers(name: string) {
		const query = name.length > 0 ? `/search?name=${encodeURIComponent(name)}` : '';
		return API.fetch<UsersResponse>(`/api/admin/users${query}`);
	}

	updateAdminUser(data: UpdateAdminUserRequest) {
		return API.fetch('/api/admin/users/update', {
			method: 'PATCH',
			body: JSON.stringify(data),
		});
	}

	getDiscordUser(userId: string) {
		return API.fetch<DiscordUserResponse>(`/api/socials/discord?userId=${encodeURIComponent(userId)}`);
	}

	regenerateAdminUserToken(userId: string) {
		return API.fetch(`/api/admin/users/regenerate?userId=${encodeURIComponent(userId)}`, { method: 'PATCH' });
	}

	getBackups(signal?: AbortSignal) {
		return API.fetch<BackupsResponse>('/api/admin/database/backups', { signal });
	}

	createBackup() {
		return API.fetch('/api/admin/database/backups', { method: 'POST' });
	}

	deleteBackup(name: string) {
		return API.fetch(`/api/admin/database/backups/${encodeURIComponent(name)}`, { method: 'DELETE' });
	}

	getGeneratedResponse(url: string) {
		return API.fetch<GeneratedResponse>(`${url}`);
	}

	getUserById(signal: AbortSignal, id: string) {
		return API.fetch<{user: UserWithCount}>(`/api/admin/users/${id}`, { signal });
	}
}
