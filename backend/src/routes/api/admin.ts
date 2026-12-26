import { patchAdminEndpoint, getAdminStats, getAdminSystem } from '@/controllers/admin';
import type Client from '@/helpers/Client';
import { checkAdmin } from '@/middleware';
import { Router } from 'express';

const router = Router();
export default async function(client: Client) {
	router.use(await checkAdmin());
	router.get('/endpoint', patchAdminEndpoint(client));

	router.get('/stats', getAdminStats(client));

	router.get('/system', getAdminSystem(client));

	return router;
}
