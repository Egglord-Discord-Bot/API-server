import { postInternalAuditLog } from '@/controllers/api/internal';
import type Client from '@/helpers/Client';
import { Router } from 'express';

const router = Router();
export default async function(client: Client) {
	router.post('/', postInternalAuditLog(client));

	return router;
}

