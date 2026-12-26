import { getSessionHistory, getSessionHistoryDistribution, getRegenerate, getSessionStats, deleteNotification, getNotifications } from '@/controllers/api/session';
import { checkLoggedIn } from '@/middleware';
import type Client from '@/helpers/Client';
import { Router } from 'express';

const router = Router();
export default async function(client: Client) {
	router.get('/stats', getSessionStats(client));

	router.use(await checkLoggedIn());

	router.get('/history', getSessionHistory(client));

	router.get('/history/distribution', getSessionHistoryDistribution(client));

	router.post('/regenerate-key', getRegenerate(client));

	router.get('/notifications', getNotifications(client));

	router.delete('/notifications/:id', deleteNotification(client));

	return router;
}

