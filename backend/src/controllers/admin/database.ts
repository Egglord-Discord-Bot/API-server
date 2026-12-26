import { nameSchema } from '@/validators/endpoints/admin';
import { authenticatedHandler } from '@/middleware';
import type { AuthenticatedRequest } from '@/types';
import type Client from '@/helpers/Client';
import type { Response } from 'express';
import { Error, Utils } from '@/utils';
import { exec } from 'child_process';
import fs from 'node:fs/promises';
import path from 'node:path';

// Endpoint: POST /api/admin/backups
export function createBackup(client: Client) {
	return authenticatedHandler(async (_req: AuthenticatedRequest, res: Response) => {
		const args = Utils.parseMySQLConnectionString(client.config.DATABASE_URL);
		const folder = `${process.cwd()}/prisma/backups`;

		try {
			await fs.access(folder);
			return exec(`mysqldump -u ${args.username} -p${args.password} -n ${args.database} > "${folder}/${Date.now()}.dump.sql"`, err =>
				err ?
					res.json({ error: 'An error occured when backing up MySQL data.' }) :
					res.json({ Success: 'Successfully backed up database.' }));
		} catch (err) {
			client.logger.error(err);
			return Error.GenericError(res, 'Failed to create backup of database.');
		}
	});
}

// Endpoint: GET /api/admin/backups
export function listBackups(client: Client) {
	return authenticatedHandler(async (_req: AuthenticatedRequest, res: Response) => {
		const folder = `${process.cwd()}/prisma/backups`;
		try {
			await fs.access(folder);
			const backups = [];
			for (const name of await fs.readdir(folder)) {
				const stats = await fs.stat(`${folder}/${name}`);
				if (stats.isFile()) backups.push({ name, size: stats.size, creationDate: stats.birthtime });
			}
			return res.json({ backups });
		} catch (err) {
			client.logger.error(err);
			return Error.GenericError(res, 'Failed to get list of database backups.');
		}
	});
}

// Endpoint: DELETE /api/admin/backups/:name
export function deleteBackup(client: Client) {
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		const result = nameSchema.safeParse(req.params);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);

		const { name } = result.data;
		const backupDir = path.resolve(process.cwd(), 'backups');
		const backupPath = path.resolve(backupDir, name);

		// Validate filename and prevent directory traversal
		if (!name || name !== path.basename(name) || name.includes('..') || name.includes('\0') || path.isAbsolute(name) || !backupPath.startsWith(`${backupDir}${path.sep}`)) {
			return res.status(400).json({ error: 'Invalid backup filename.' });
		}

		try {
			// Check that the target exists and is a regular file
			const stats = await fs.lstat(backupPath);
			if (!stats.isFile()) return res.status(400).json({ error: 'The specified backup is not a valid file.' });

			await fs.rm(backupPath, { force: false });
			return res.json({ success: `Successfully deleted backup: ${name}` });
		} catch (err) {
			client.logger.error(err);
			if (err instanceof Error && 'code' in err && err.code === 'ENOENT') return res.status(404).json({ error: 'Backup file not found.' });
			return Error.GenericError(res, 'Failed to delete database backup.');
		}
	});
}
