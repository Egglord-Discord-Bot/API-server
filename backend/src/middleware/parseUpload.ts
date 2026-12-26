import { readFile, unlink } from 'node:fs/promises';
import type { RequestHandler } from 'express';
import type { CustomRequest } from '@/types';
import { Error as APIError } from '@/utils';
import type Client from '@/helpers/Client';
import formidable from 'formidable';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const uploadFieldPattern = /^file(?:[1-3])?$/;

export default function parseImageUploads(client: Client): RequestHandler {
	return async (req, res, next) => {
		const filePaths: string[] = [];

		try {
			const [, files] = await formidable({
				maxFiles: 3,
				maxFileSize: MAX_FILE_SIZE,
				maxTotalFileSize: MAX_FILE_SIZE * 3,
				allowEmptyFiles: false,
			}).parse(req);
			const uploadedImages: Record<string, Buffer> = {};

			for (const [field, fieldFiles] of Object.entries(files)) {
				const uploadedFieldFiles = fieldFiles ?? [];
				filePaths.push(...uploadedFieldFiles.map(file => file.filepath));
				if (!uploadFieldPattern.test(field) || uploadedFieldFiles.length !== 1) {
					return APIError.IncorrectQuery(res, [{ message: 'Use one image file for each image input.' }]);
				}

				const file = uploadedFieldFiles[0];
				if (!file) continue;

				if (!file.mimetype?.startsWith('image/')) {
					return APIError.IncorrectQuery(res, [{ message: 'Uploaded files must be images.' }]);
				}
				uploadedImages[field] = await readFile(file.filepath);
			}

			(req as CustomRequest).uploadedImages = uploadedImages;
			return next();
		} catch (err) {
			client.logger.error(err);
			if (err instanceof Error && 'httpCode' in err && err.httpCode === 413) {
				return res.status(413).json({ error: 'Uploaded images must be 10 MB or smaller.', code: 'FILE_TOO_LARGE' });
			}
			return APIError.GenericError(res, 'Failed to process uploaded image.');
		} finally {
			await Promise.all(filePaths.map(path => unlink(path).catch(err => client.logger.error(err))));
		}
	};
}
