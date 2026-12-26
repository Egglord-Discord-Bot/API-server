import { getHistory, searchHistory, getResponseCodes, deleteHistory, downloadHistory, getHistoryGrowth, getStatusCodeDistribution } from '@/controllers/admin/history';
import type Client from '@/helpers/Client';
import { checkAdmin } from '@/middleware';
import { Router } from 'express';
const router = Router();

export default async function(client: Client) {
	router.use(await checkAdmin());
	router.get('/', getHistory(client));

	router.get('/search', searchHistory(client));

	router.get('/responseCode', getResponseCodes(client));

	router.delete('/', deleteHistory(client));

	router.get('/download', downloadHistory(client));

	router.get('/growth', getHistoryGrowth(client));

	router.get('/status-codes', getStatusCodeDistribution(client));

	return router;
}
