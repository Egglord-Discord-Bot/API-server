import { buildYearlyHistory, buildMonthlyHistory, buildDailyHistory, buildHourlyHistory } from '@/utils/analyticTimeSeries';
import { searchNameSchema, validateIdSchema, validateUsersFetchSchema } from '@/validators/endpoints/admin';
import type { AuthenticatedRequest, CountMap } from '@/types';
import { authenticatedHandler } from '@/middleware';
import { validateInterval } from '@/validators';
import type Client from '@/helpers/Client';
import type { Response } from 'express';
import { Error } from '@/utils';

// Endpoint: GET /api/admin/users
export function getUsers(client: Client) {
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		const result = validateUsersFetchSchema.safeParse(req.query);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);
		const { page, sortOrder, sortType, query } = result.data;

		try {
			const [users, total] = await Promise.all([
				client.users.fetchAll({ page, sortOrder, sortType, query, excludeSessionEndpoints: true }),
				client.users.fetchCount(query),
			]);
			return res.json({ users: users.map(i => ({ ...i, id: `${i.id}` })), total });
		} catch (err) {
			client.logger.error(err);
			return Error.GenericError(res, 'Failed to fetch users.');
		}
	});
}

// Endpoint: GET /api/admin/users/stats
export function getStats(client: Client) {
	return authenticatedHandler(async (_req: AuthenticatedRequest, res: Response) => {
		try {
			const [total, roles] = await Promise.all([client.users.fetchCount(), client.users.fetchRoleCounts()]);
			return res.json({ total, roles });
		} catch (err) {
			client.logger.error(err);
			return Error.GenericError(res, 'Failed to fetch user stats.');
		}
	});
}

// Endpoint: GET /api/admin/users/search
export function searchUsers(client: Client) {
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		const result = searchNameSchema.safeParse(req.query);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);
		const { name } = result.data;

		try {
			const users = await client.users.searchByName(name);
			return res.json({ users: users.map(i => ({ ...i, id: `${i.id}` })) });
		} catch (err) {
			client.logger.error(err);
			return Error.GenericError(res, 'Failed to search for user.');
		}
	});
}

// Endpoint: GET /api/admin/users/growth
export function getUserGrowth(client: Client) {
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		const result = validateInterval.safeParse(req.query['interval']);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);

		let data: CountMap = {};
		switch (result.data) {
			case 'Yearly': {
				data = await buildYearlyHistory({ func: client.users.fetchUserJoinesBetweenTwoDates, params: { } });
				return res.json({ data });
			}
			case 'Monthly': {
				data = await buildMonthlyHistory({ func: client.users.fetchUserJoinesBetweenTwoDates, params: { } });
				return res.json({ data });
			}
			case 'Daily': {
				data = await buildDailyHistory({ func: client.users.fetchUserJoinesBetweenTwoDates, params: { } });
				return res.json({ data });
			}
			case 'Hourly': {
				data = await buildHourlyHistory({ func: client.users.fetchUserJoinesBetweenTwoDates, params: { } });
				return res.json({ data });
			}
			default:
				return Error.GenericError(res, 'asd');
		}
	});
}

// Endpoint GET: /api/admin/users/{id}
export function getUserById(client: Client) {
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		try {
			const result = validateIdSchema.safeParse(req.params);
			if (!result.success) return Error.IncorrectQuery(res, result.error.issues);

			const user = await client.users.fetchById(result.data.id);
			res.json({ user });
		} catch (err) {
			client.logger.error(err);
			return Error.GenericError(res, 'Failed to fetch user.');
		}
	});
}