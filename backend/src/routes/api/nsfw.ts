import { getNSFWCheck, getNSFWImage } from '@/controllers/api/nsfw';
import { checkLoggedIn, parseImageUploads } from '@/middleware';
import type Client from '@/helpers/Client';
import { Router } from 'express';

const router = Router();
export default async function(client: Client) {
	router.use(await checkLoggedIn());

	/**
		* @openapi
		* /api/nsfw/check:
		*  get:
		*    description: Check if an image is NSFW or not
		*    parameters:
		*       - name: url
	  *         description: The url of the image.
	  *         required: true
	  *         type: string
		*  post:
		*    description: Check if an uploaded image is NSFW or not
		*    requestBody:
		*      required: true
		*      content:
		*        multipart/form-data:
		*          schema:
		*            type: object
		*            required:
		*              - file
		*            properties:
		*              file:
		*                type: string
		*                format: binary
	*/
	const checkNSFW = await getNSFWCheck(client);
	router.route('/check').get(checkNSFW).post(parseImageUploads(client), checkNSFW);

	/**
		* @openapi
		* /api/nsfw/image:
		*  get:
		*    description: Get a link to a NSFW image
		*    parameters:
		*       - name: type
	  *         description: Type of image
	  *         required: true
		*         enum: [hentai, ass, pgif, thigh, hass, boobs, hboobs, pussy, paizuri, pantsu, lewdneko, feet, hyuri, hthigh, hmidriff, anal, blowjob, gonewild, hkitsune, tentacle, 4k, hentai_anal, neko, holo, kemonomimi]
	  *         type: string
	*/
	router.get('/image', getNSFWImage(client));

	return router;
}

