import { createBackup, listBackups, deleteBackup } from '@/controllers/admin/database';
import { checkAdmin } from '@/middleware';
import type { Client } from '@/helpers';
import { Router } from 'express';

const router = Router();
export default async function(client: Client) {
	router.use(await checkAdmin());

	router.post('/backups', createBackup(client));

	router.get('/backups', listBackups(client));

	router.delete('/backups/:name', deleteBackup(client));

	return router;
}
