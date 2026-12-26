import { validateNSFWImageType } from '@/validators/endpoints/nsfw';
import { Tensor3D, Tensor4D } from '@tensorflow/tfjs-node';
import loadTensorflowNode from '@/utils/tensorflowNode';
import { authenticatedHandler } from '@/middleware';
import { CONSTANTS, Error, Utils } from '@/utils';
import { AuthenticatedRequest } from '@/types';
import type Client from '@/helpers/Client';
import { validateURL } from '@/validators';
import type { Response } from 'express';
import * as nsfwjs from 'nsfwjs';
import axios from 'axios';

// Endpoint GET & POST: /api/nsfw/check
export async function getNSFWCheck(client: Client) {
	const tf = loadTensorflowNode(client);
	const model = await nsfwjs.load();

	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		let imageBuffer: Uint8Array;
		switch (req.method) {
			case 'GET': {
				// validate URL
				const result = validateURL.safeParse(req.query);
				if (!result.success) return Error.IncorrectQuery(res, result.error.issues);

				imageBuffer = await Utils.fetchImageBufferFromURL(result.data.url);
				if (imageBuffer.length > CONSTANTS.MAX_IMAGE_SIZE) return Error.IncorrectQuery(res, [{ message: 'Image is too large.' }]);
				break;
			}
			case 'POST': {
				const uploadedImage = req.uploadedImages?.['file'];
				if (!uploadedImage) return Error.IncorrectQuery(res, [{ message: 'An image file is required.' }]);
				imageBuffer = uploadedImage;
				break;
			}
			default:
				return res.sendStatus(405);
		}

		let decodedImage: Tensor3D | Tensor4D | null = null;
		try {
			decodedImage = tf.node.decodeImage(imageBuffer, 3);
			const data = await model.classify(decodedImage);

			return res.json({
				data: {
					isNSFW: ['Porn', 'Hentai', 'Sexy'].includes(data[0]?.className ?? ''),
					probabilities: data,
				},
			});
		} catch (err) {
			if (axios.isAxiosError(err)) {
				client.logger.error(JSON.stringify(err.response?.data));
				return Error.GenericError(res, 'Failed to fetch image.');
			} else {
				client.logger.error(err);
				return Error.GenericError(res, 'Failed to decode image for NSFW content.');
			}
		} finally {
			if (decodedImage) decodedImage.dispose();
		}
	});
}

// Endpoint: GET /api/nsfw/image
export function getNSFWImage(client: Client) {
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		const result = validateNSFWImageType.safeParse(req.query);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);

		try {
			const { data } = await axios.get<NekobotNSFWImageResult>(`https://nekobot.xyz/api/image?type=${result.data.type}`);
			return res.json({ url: data.message });
		} catch (err) {
			client.logger.error(axios.isAxiosError(err) ? JSON.stringify(err.response?.data) : err);
			return Error.GenericError(res, 'Failed to retrieve image.');
		}
	});
}

