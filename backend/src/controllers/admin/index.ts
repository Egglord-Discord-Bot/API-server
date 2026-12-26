import { validateAdminEndpoint } from '@/validators/endpoints/admin';
import { getCPU, getMemory } from '@/helpers/SystemManager';
import { authenticatedHandler } from '@/middleware';
import type { AuthenticatedRequest } from '@/types';
import type Client from '@/helpers/Client';
import type { Response } from 'express';
import { Error } from '@/utils';

// Endpoint: PATCH /api/admin/endpoint
export function patchAdminEndpoint(client: Client) {
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		const result = validateAdminEndpoint.safeParse(req.body);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);

		try {
			await client.endpoints.update(result.data);
			return res.json({ success: `Successfully updated endpoint: ${result.data.path}` });
		} catch (err) {
			client.logger.error(err);
			return Error.GenericError(res, 'Failed to patch endpoint');
		}
	});
}

// Endpoint: GET /api/admin/stats
export function getAdminStats(client: Client) {
  	return authenticatedHandler(async (_req: AuthenticatedRequest, res: Response) => {
		try {
			const [hisTotal, userTotal, mostAccessedEndpoints] = await Promise.all([
				client.history.fetchCount(),
				client.users.fetchCount(),
				client.endpoints.fetchMostAccessEndpoints(true),
			]);

			res.json({ historyCount: hisTotal, userCount: userTotal, mostAccessedEndpoints });
		} catch (err) {
			client.logger.error(err);
			Error.GenericError(res, 'Failed to get admin list endpoint');
		}
	});
}

// Endpoint: GET /api/admin/system
export function getAdminSystem(client: Client) {
	return authenticatedHandler(async (_req: AuthenticatedRequest, res: Response) => {
		try {
			const [users, cpu, requests] = await Promise.all([client.users.fetchCount(), getCPU(), client.history.fetchCount()]);

			res.json({
				cpu, users, requests,
				memory: getMemory(),
				uptime: process.uptime(),
			});
		} catch (err) {
			client.logger.error(err);
			Error.GenericError(res, 'Failed to fetch system data');
		}
	});
}