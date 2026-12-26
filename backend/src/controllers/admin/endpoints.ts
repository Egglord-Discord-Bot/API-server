import { validateEndpointListSchema, updateEndpointSchema } from '@/validators/endpoints/admin';
import { authenticatedHandler } from '@/middleware';
import type { AuthenticatedRequest } from '@/types';
import type Client from '@/helpers/Client';
import type { Response } from 'express';
import { Error } from '@/utils';

// Endpoint: GET /api/admin/endpoints
export function getEndpoints(client: Client) {
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		const result = validateEndpointListSchema.safeParse(req.query);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);

		try {
			const endpoints = await client.endpoints.fetchEndpointData(result.data.includeHistory ?? result.data.sortType === 'requests');
			const direction = result.data.sortOrder === 'desc' ? -1 : 1;
			const filteredEndpoints = endpoints.filter(e => !(e.path.startsWith('/api/admin') || e.path.startsWith('/api/session')) && e.isValid && e.path.startsWith(result.data.search ?? ''));
			filteredEndpoints.sort((a, b) => {
				const comparison = result.data.sortType === 'requests'
					? a._count.history - b._count.history
					: a.path.localeCompare(b.path);
				return comparison * direction;
			});
			return res.json({ endpoints: filteredEndpoints });
		} catch (err) {
			client.logger.error(err);
			return Error.GenericError(res, 'Failed to fetch endpoints.');
		}
	});
}

// Endpoint: PATCH /api/admin/endpoints/update
export function updateEndpoint(client: Client) {
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		const result = updateEndpointSchema.safeParse(req.body);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);

		try {
			const endpoint = await client.endpoints.update(result.data);
			return res.json({ success: `Successfully updated endpoint: ${endpoint.path}` });
		} catch (err) {
			client.logger.error(err);
			return Error.GenericError(res, 'Failed to update endpoint.');
		}
	});
}