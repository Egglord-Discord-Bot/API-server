import { TokenGenerator, TokenBase } from 'ts-token-generator';
import { historySchema } from '@/validators/endpoints/session';
import { pageSchema, validateString } from '@/validators';
import { authenticatedHandler } from '@/middleware';
import { AuthenticatedRequest } from '@/types';
import type Client from '@/helpers/Client';
import type { Response } from 'express';
import { Error, Utils } from '@/utils';

// Endpoint: GET /api/session/history
export function getSessionHistory(client: Client) {
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		const result = historySchema.safeParse(req.query);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);
		const { page } = result.data;

		try {
			const [history, total] = await Promise.all([client.history.fetchEndpointUsagesPerUser({ userId: req.session.userId, page, excludeSessionEndpoints: true }),
				client.history.fetchCountByUserId(req.session.userId, true)]);

			return res.json({ history: history.map(h => ({ ...h, userId: req.session.userId })), total });
		} catch (err) {
			client.logger.error(err);
			return Error.GenericError(res, 'Failed to fetch user\'s history.');
		}
	});
}

// Endpoint: GET /api/session/history/distribution
export function getSessionHistoryDistribution(client: Client) {
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		try {
			const data = await client.history.fetchEndpointCountByUser(req.session.userId, true);
			return res.json({ data });
		} catch (err) {
			client.logger.error(err);
			return Error.GenericError(res, 'Failed to fetch user\'s history graph data.');
		}
	});
}

// Endpoint: GET /api/session/regenerate-key
export function getRegenerate(client: Client) {
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		try {
			const newKey = new TokenGenerator({ bitSize: 512, baseEncoding: TokenBase.BASE62 }).generate();
			await client.users.updateAPIKey(req.session.userId, newKey);

			client.QueueManager.addToQueue('AUDIT_LOGS', async () => {
				await client.AuditLogManager.create({
					userId: req.session.user.id,
					resourceType: 'USER',
					eventName: 'USER_TOKEN_REFRESH',
					message: 'Successfully refreshed API key.',
					resourceId: req.session.userId,
					ip: Utils.getIP(req),
					userAgent: req.headers['user-agent'],
					success: true,
				});
			});
			return res.json({ success: 'Successfully updated users token', newKey });
		} catch (err) {
			client.logger.error(err);

			client.QueueManager.addToQueue('AUDIT_LOGS', async () => {
				await client.AuditLogManager.create({
					userId: req.session.user.id,
					resourceType: 'USER',
					eventName: 'USER_TOKEN_REFRESH',
					message: 'Failed to refresh API key.',
					resourceId: req.session.userId,
					ip: Utils.getIP(req),
					userAgent: req.headers['user-agent'],
					success: false,
				});
			});
			return Error.GenericError(res, 'Failed to regenerate API token.');
		}
	});
}

// Endpoint: GET /api/session/stats
export function getSessionStats(client: Client) {
	return authenticatedHandler(async (_req: AuthenticatedRequest, res: Response) => {
		try {
			const [users, endpoints, endpointUsage] = await Promise.all([client.users.fetchCount(), client.endpoints.fetchCount(), client.history.fetchCount()]);
			return res.json({ userCount: users, endpointCount: endpoints, historyCount: endpointUsage });
		} catch (err) {
			client.logger.error(err);
			return Error.GenericError(res, 'Failed to fetch user\'s stats.');
		}
	});
}

// Endpoint GET /api/session/notifications
export const getNotifications = (client: Client) => {
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		try {
			const result = pageSchema.safeParse(req.query['page']);
			if (!result.success) return Error.IncorrectQuery(res, result.error.issues);

			// Fetch notifications from the user
			const [notifications, total] = await Promise.all([
				client.notifications.fetchByUserId({ userId: req.session.user.id, page: result.data ?? 0 }),
				client.notifications.fetchCount(req.session.user.id),
			]);

			return res.json({ notifications: Utils.sanitiseObject(notifications), total });
		} catch (err) {
			client.logger.error(err);
			return Error.GenericError(res, 'Failed to fetch notifications.');
		}
	});
};

// Endpoint DELETE /api/session/notifications/:id
export const deleteNotification = (client: Client) => {
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		const result = validateString('id').safeParse(req.params['id']);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);

		try {
			// Get the notification from the database and make sure it exists and is owned by the person in session.
			const notification = await client.notifications.fetchById(result.data);
			if (!notification) return Error.MissingResource(res);
			if (notification.userId !== req.session.user.id) return Error.InvalidSession(res);

			await client.notifications.delete(result.data);
			res.json({ success: 'Successfully deleted notification.' });
		} catch (err) {
			client.logger.error(err);
			Error.GenericError(res, 'Failed to delete notification.');
		}
	});
};