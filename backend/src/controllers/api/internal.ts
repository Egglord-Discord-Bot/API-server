import type { Request, Response } from 'express';
import { validateAuditLog } from '@/validators';
import { timingSafeEqual } from 'node:crypto';
import { Client } from '@/helpers';
import { Error } from '@/utils';

export function postInternalAuditLog(client: Client) {
	return async (req: Request, res: Response) => {
		try {
			const secret = process.env['BETTER_AUTH_SECRET'];
			if (!secret) return Error.InvalidAccess(res);

			const actualAuthorization = Buffer.from(req.get('authorization') ?? '');
			const expectedAuthorization = Buffer.from(`Bearer ${secret}`);
			if (actualAuthorization.length !== expectedAuthorization.length || !timingSafeEqual(actualAuthorization, expectedAuthorization)) return Error.InvalidAccess(res);

			const result = validateAuditLog.safeParse(req.body);
			if (!result.success) return Error.IncorrectQuery(res, result.error.issues);

			await client.AuditLogManager.create(result.data);
			return res.json({ success: 'Successfully created audit log' });
		} catch (err) {
			client.logger.error(err);
			return Error.GenericError(res, `Failed to create audit log: ${err}.`);
		}
	};
}