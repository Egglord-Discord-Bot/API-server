import { getUsers, getStats, searchUsers, getUserGrowth, getUserById } from '@/controllers/admin/users';
import type Client from '@/helpers/Client';
import { checkAdmin } from '@/middleware';
import { Router } from 'express';
const router = Router();

export default async function(client: Client) {
	router.use(await checkAdmin());

	router.get('/', getUsers(client));

	router.get('/stats', getStats(client));

	router.get('/search', searchUsers(client));

	router.get('/growth', getUserGrowth(client));

	router.get('/:id', getUserById(client));

	return router;
}
