import { getEndpoints, updateEndpoint } from '@/controllers/admin/endpoints';
import type Client from '@/helpers/Client';
import { checkAdmin } from '@/middleware';
import { Router } from 'express';

const router = Router();
export default async function(client: Client) {
	router.get('/', getEndpoints(client));

	router.use(await checkAdmin());
	router.patch('/update', updateEndpoint(client));

	return router;
}
