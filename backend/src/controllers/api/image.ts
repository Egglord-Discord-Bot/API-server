import { colourSchema, imageUrlSchema, textSchema } from '@/validators/endpoints/images';
import type { AuthenticatedRequest, ImageParam } from '@/types';
import { authenticatedHandler } from '@/middleware';
import type Client from '@/helpers/Client';
import { validateURL } from '@/validators';
import type { Response } from 'express';
import { PassThrough } from 'stream';
import { Image } from '@/helpers';
import { Error } from '@/utils';
import QRcode from 'qrcode';

type ImageInputResult =
	| { success: true; images: ImageParam[] }
	| { success: false; issues: { message: string }[] };

function parseImageInputs(req: AuthenticatedRequest, count: number, optionalImages: number[] = []): ImageInputResult {
	const uploads = req.uploadedImages ?? {};
	const unexpectedUpload = Object.keys(uploads).find(field => {
		const imageIndex = field === 'file' ? 1 : Number(field.replace('file', ''));
		return !Number.isInteger(imageIndex) || imageIndex < 1 || imageIndex > count;
	});
	if (unexpectedUpload) return { success: false, issues: [{ message: `${unexpectedUpload} is not valid for this endpoint.` }] };
	if (uploads['file'] && uploads['file1']) {
		return { success: false, issues: [{ message: 'Upload only one file for image1.' }] };
	}

	const images: ImageParam[] = [];
	const issues: { message: string }[] = [];
	for (let index = 1; index <= count; index++) {
		const uploaded = uploads[`file${index}`] ?? (index === 1 ? uploads['file'] : undefined);
		if (uploaded) {
			images.push(uploaded);
			continue;
		}

		const result = imageUrlSchema.safeParse(req.query[`image${index}`]);
		if (result.success) {
			images.push(result.data);
			continue;
		}
		if (optionalImages.includes(index) && req.query[`image${index}`] === undefined) continue;

		issues.push({ message: result.error.issues[0]?.message ?? `image${index} is required.` });
	}

	return issues.length > 0 ? { success: false, issues } : { success: true, images };
}

function imageEndpoint(client: Client, imageCount: number, filename: string, generate: (images: ImageParam[]) => Promise<Buffer | Uint8Array>, contentType = 'image/png', optionalImages: number[] = []) {
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		let images: ImageParam[];
		switch (req.method) {
			case 'GET':
			case 'POST': {
				const result = parseImageInputs(req, imageCount, optionalImages);
				if (!result.success) return Error.IncorrectQuery(res, result.issues);
				images = result.images;
				break;
			}
			default:
				return res.sendStatus(405);
		}

		try {
			const image = await generate(images);
			res.set('Content-Disposition', `inline; filename=${filename}`);
			res.setHeader('content-type', contentType);
			return res.send(image);
		} catch (err) {
			client.logger.error(err);
			return Error.GenericError(res, 'Failed to generate image.');
		}
	});
}

export function get3000years(client: Client) {
	return imageEndpoint(client, 1, '3000years.png', images => Image.threeThousandYears(images[0]!));
}

export function getAffect(client: Client) {
	return imageEndpoint(client, 1, 'affect.png', images => Image.affect(images[0]!));
}

export function getApproved(client: Client) {
	return imageEndpoint(client, 1, 'approved.png', images => Image.approved(images[0]!));
}

export function getBeautiful(client: Client) {
	return imageEndpoint(client, 1, 'beautiful.png', images => Image.beautiful(images[0]!));
}

export function getBed(client: Client) {
	return imageEndpoint(client, 2, 'bed.png', images => Image.bed(images[0]!, images[1]!));
}

export function getBlur(client: Client) {
	return imageEndpoint(client, 1, 'blur.png', images => Image.blur(images[0]!));
}

export function getChangemymind(client: Client) {
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		const result = textSchema.safeParse(req.query);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);

		try {
			const img = await Image.changemymind(result.data.text);
			res.set('Content-Disposition', 'inline; filename=changemymind.png');
			res.setHeader('content-type', 'image/png');
			return res.send(img);
		} catch (err) {
			client.logger.error(err);
			return Error.GenericError(res, 'Failed to generate image.');
		}
	});
}

export function getCircle(client: Client) {
	return imageEndpoint(client, 1, 'circle.png', images => Image.circle(images[0]!));
}

export function getClyde(client: Client) {
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		const result = textSchema.safeParse(req.query);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);

		try {
			const img = await Image.clyde(result.data.text);
			res.set('Content-Disposition', 'inline; filename=clyde.png');
			res.setHeader('content-type', 'image/png');
			return res.send(img);
		} catch (err) {
			client.logger.error(err);
			return Error.GenericError(res, 'Failed to generate image.');
		}
	});
}

export function getColour(client: Client) {
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		const result = colourSchema.safeParse(req.query);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);

		try {
			const img = await Image.square(result.data.colour);
			res.set('Content-Disposition', 'inline; filename=colour.png');
			res.setHeader('content-type', 'image/png');
			return res.send(img);
		} catch (err) {
			client.logger.error(err);
			return Error.GenericError(res, 'Failed to generate image.');
		}
	});
}

export function getDeepfry(client: Client) {
	return imageEndpoint(client, 1, 'deepfry.png', images => Image.deepfry(images[0]!));
}

export function getDistracted(client: Client) {
	return imageEndpoint(
		client,
		3,
		'distracted.png',
		images => Image.distracted(images[0]!, images[1]!, images[2]),
		'image/png',
		[3],
	);
}

export function getFacepalm(client: Client) {
	return imageEndpoint(client, 1, 'facepalm.png', images => Image.facepalm(images[0]!));
}

export function getGreyscale(client: Client) {
	return imageEndpoint(client, 1, 'greyscale.png', images => Image.greyscale(images[0]!));
}

export function getInvert(client: Client) {
	return imageEndpoint(client, 1, 'invert.png', images => Image.invert(images[0]!));
}

export function getJokeOverHead(client: Client) {
	return imageEndpoint(client, 1, 'joke-over-head.png', images => Image.jokeOverHead(images[0]!));
}

export function getKiss(client: Client) {
	return imageEndpoint(client, 2, 'kiss.png', images => Image.kiss(images[0]!, images[1]!));
}

export function getOhno(client: Client) {
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		const result = textSchema.safeParse(req.query);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);

		try {
			const img = await Image.ohno(result.data.text);
			res.set('Content-Disposition', 'inline; filename=ohno.png');
			res.setHeader('content-type', 'image/png');
			return res.send(img);
		} catch (err) {
			client.logger.error(err);
			return Error.GenericError(res, 'Failed to generate image.');
		}
	});
}

export function getRip(client: Client) {
	return imageEndpoint(client, 1, 'rip.png', images => Image.rip(images[0]!));
}

export function getSlap(client: Client) {
	return imageEndpoint(client, 2, 'slap.png', images => Image.slap(images[0]!, images[1]!));
}

export function getSpank(client: Client) {
	return imageEndpoint(client, 2, 'spank.png', images => Image.spank(images[0]!, images[1]!));
}

export function getTrigger(client: Client) {
	return imageEndpoint(client, 1, 'trigger.gif', images => Image.trigger(images[0]!), 'image/gif');
}

export function getWanted(client: Client) {
	return imageEndpoint(client, 1, 'wanted.png', images => Image.wanted(images[0]!));
}

export function getWasted(client: Client) {
	return imageEndpoint(client, 1, 'wasted.png', images => Image.wasted(images[0]!));
}

export function getWhowouldwin(client: Client) {
	return imageEndpoint(client, 2, 'whowouldwin.png', images => Image.whowouldwin(images[0]!, images[1]!));
}

export function getQrcode(client: Client) {
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		const result = validateURL.safeParse(req.query);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);

		try {
			const qrStream = new PassThrough();
			await QRcode.toFileStream(qrStream, result.data.url, {
				type: 'png',
				width: 250,
				errorCorrectionLevel: 'H',
			});
			res.set('Content-Disposition', 'inline; filename=qrcode.png');
			res.setHeader('content-type', 'image/png');
			return qrStream.pipe(res);
		} catch (err) {
			client.logger.error(err);
			return Error.GenericError(res, 'Failed to create QR code.');
		}
	});
}
