import type { HistoryGraphResponse, HistoryResponse, RegenerateTokenResponse, NotificationsResponse, Stats } from '@/types/Services';
import API from './index';

export default class APISession {
	/**
	  *
	  * @param {AbortSignal} signal - The abort signal to cancel the request if needed.
	  * @returns {Stats}
	*/
	async fetchStatistics(signal: AbortSignal): Promise<Stats> {
		return API.fetch<Stats>('/api/session/stats', { signal });
	}

	/**
	 *
	 * @param signal
	 * @returns
	 */
	async getNotifications(signal: AbortSignal, page: number) {
		return API.fetch<NotificationsResponse>(`/api/session/notifications?page=${page}`, { signal });
	}

	/**
	 *
	 * @param signal
	 * @param page
	 * @returns
	 */
	getHistory(signal: AbortSignal, page?: number) {
		const query = page === undefined ? '' : `?page=${page}`;
		return API.fetch<HistoryResponse>(`/api/session/history${query}`, { signal });
	}

	/**
	 *
	 * @param signal
	 * @returns
	 */
	getHistoryGraph(signal: AbortSignal) {
		return API.fetch<HistoryGraphResponse>('/api/session/history/distribution', { signal });
	}

	/**
	 *
	 * @param signal
	 * @returns
	 */
	regenerateToken() {
		return API.fetch<RegenerateTokenResponse>('/api/session/regenerate-key', { method: 'POST' });
	}

	deleteNotification(id: string) {
		return API.fetch(`/api/session/notification/${id}`, { method: 'DELETE' });
	}
}