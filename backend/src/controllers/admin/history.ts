import { buildYearlyHistory, buildMonthlyHistory, buildDailyHistory, buildHourlyHistory } from '@/utils/analyticTimeSeries';
import { adminListQuerySchema, searchNameSchema, validateIdSchema } from '@/validators/endpoints/admin';
import type { AuthenticatedRequest, CountMap } from '@/types';
import { authenticatedHandler } from '@/middleware';
import { validateInterval } from '@/validators';
import type Client from '@/helpers/Client';
import type { Response } from 'express';
import { Error } from '@/utils';

// Endpoint: GET /api/admin/history
export function getHistory(client: Client) {
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		const result = adminListQuerySchema.safeParse(req.query);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);

		const userId = result.data.userId;
		try {
			const historyQuery = userId
				? client.history.fetchEndpointUsagesPerUser({ page: result.data.page, userId })
				: client.history.fetchAll(result.data);
			const [history, total] = await Promise.all([
				historyQuery,
				client.history.fetchCount(userId),
			]);
			return res.json({ history, total });
		} catch (err) {
			client.logger.error(err);
			return Error.GenericError(res, 'Failed to fetch history');
		}
	});
}

// Endpoint: GET /api/admin/history/search
export function searchHistory(client: Client) {
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		const result = searchNameSchema.safeParse(req.query);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);
		const { name } = result.data;

		 try {
			const history = await client.history.fetchByName(name);
			return res.json({ history: history.map(i => ({ ...i, userId: `${i.userId}` })) });
		} catch (err) {
			client.logger.error(err);
			return Error.GenericError(res, 'Failed to search history');
		}
	});
}

// Endpoint: GET /api/admin/history/responseCode
export function getResponseCodes(client: Client) {
	return authenticatedHandler(async (_req: AuthenticatedRequest, res: Response) => {
		try {
			return res.json({ history: await client.history.fetchResponseCodeCounts() });
		} catch (err) {
			client.logger.error(err);
			return Error.GenericError(res, 'Failed to fetch response codes');
		}
	});
}

// Endpoint: DELETE /api/admin/history
export function deleteHistory(client: Client) {
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		const result = validateIdSchema.safeParse(req.body);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);

		try {
			await client.history.delete(Number(result.data.id));
			return res.json({ success: `Successfully deleted user history: ${result.data.id}` });
		} catch (err) {
			client.logger.error(err);
			return Error.GenericError(res, 'Failed to delete history');
		}
	});
}

// Endpoint: GET /api/admin/history/download
export function downloadHistory(client: Client) {
	return authenticatedHandler(async (_req: AuthenticatedRequest, res: Response) => {
		try {
			const history = await client.history.fetchAll({ page: 0 });
		 res.setHeader('Content-Type', 'application/json');
		 res.setHeader('Content-disposition', 'attachment; filename=history.json');
		 return res.send({ history: history.map(i => ({ ...i, userId: `${i.userId}` })) });
		} catch (err) {
			client.logger.error(err);
			return Error.GenericError(res, 'Failed to download history');
		}
	});
}

// Endpoint: GET /api/admin/history/growth
export function getHistoryGrowth(client: Client) {
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		const result = validateInterval.safeParse(req.query['interval']);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);

		let data: CountMap = {};
		switch (result.data) {
			case 'Yearly': {
				data = await buildYearlyHistory({ func: client.history.fetchActivityBetweenTwoDates, params: { } });
				return res.json({ data });
			}
			case 'Monthly': {
				data = await buildMonthlyHistory({ func: client.history.fetchActivityBetweenTwoDates, params: { } });
				return res.json({ data });
			}
			case 'Daily': {
				data = await buildDailyHistory({ func: client.history.fetchActivityBetweenTwoDates, params: { } });
				return res.json({ data });
			}
			case 'Hourly': {
				data = await buildHourlyHistory({ func: client.history.fetchActivityBetweenTwoDates, params: { } });
				return res.json({ data });
			}
			default:
				return Error.GenericError(res, 'asd');
		}
	});
}

// Endpoint: GET /api/admin/history/status-codes
export function getStatusCodeDistribution(client: Client) {
	return authenticatedHandler(async (_req: AuthenticatedRequest, res: Response) => {
		try {
			const codes = await client.history.fetchResponseCodeCounts();
			res.json({ codes });
		} catch (err) {
			client.logger.error(err);
			Error.GenericError(res, 'Failed to fetch status code distributions');
		}
	});
}