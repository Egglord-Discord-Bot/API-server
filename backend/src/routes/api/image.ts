import { get3000years, getAffect, getApproved, getBeautiful, getBed, getBlur, getChangemymind, getCircle, getClyde, getColour,
	getDeepfry, getDistracted, getFacepalm, getGreyscale, getInvert, getJokeOverHead, getKiss, getOhno, getQrcode, getRip,
	getSlap, getSpank, getTrigger, getWanted, getWasted, getWhowouldwin } from '@/controllers/api/image';
import { checkLoggedIn, parseImageUploads } from '@/middleware';
import { Router, type RequestHandler } from 'express';
import type Client from '@/helpers/Client';

const router = Router();

/**
  * @openapi
  * components:
  *   requestBodies:
  *     ImageUpload1:
  *       required: true
  *       content:
  *         multipart/form-data:
  *           schema:
  *             type: object
  *             properties:
  *               file1:
  *                 type: string
  *                 format: binary
  *                 description: The image for image1
  *     ImageUpload2:
  *       required: true
  *       content:
  *         multipart/form-data:
  *           schema:
  *             type: object
  *             properties:
  *               file1:
  *                 type: string
  *                 format: binary
  *                 description: The image for image1
  *               file2:
  *                 type: string
  *                 format: binary
  *                 description: The image for image2
  *     ImageUpload3:
  *       required: true
  *       content:
  *         multipart/form-data:
  *           schema:
  *             type: object
  *             properties:
  *               file1:
  *                 type: string
  *                 format: binary
  *                 description: The image for image1
  *               file2:
  *                 type: string
  *                 format: binary
  *                 description: The image for image2
  *               file3:
  *                 type: string
  *                 format: binary
  *                 description: The image for image3
*/

/**
  * @openapi
  * paths:
  *   /api/image/3000years:
  *     post:
  *       description: Create a 3000 years image from an uploaded image file
  *       requestBody:
  *         $ref: '#/components/requestBodies/ImageUpload1'
  *   /api/image/affect:
  *     post:
  *       description: Create an affect image
  *       requestBody:
  *         $ref: '#/components/requestBodies/ImageUpload1'
  *   /api/image/approved:
  *     post:
  *       description: Create an approved image
  *       requestBody:
  *         $ref: '#/components/requestBodies/ImageUpload1'
  *   /api/image/beautiful:
  *     post:
  *       description: Create a beautiful image
  *       requestBody:
  *         $ref: '#/components/requestBodies/ImageUpload1'
  *   /api/image/bed:
  *     post:
  *       description: Create a bed image
  *       requestBody:
  *         $ref: '#/components/requestBodies/ImageUpload2'
  *   /api/image/blur:
  *     post:
  *       description: Create a blurred image
  *       requestBody:
  *         $ref: '#/components/requestBodies/ImageUpload1'
  *   /api/image/circle:
  *     post:
  *       description: Create a circular image
  *       requestBody:
  *         $ref: '#/components/requestBodies/ImageUpload1'
  *   /api/image/deepfry:
  *     post:
  *       description: Create a deep-fried image
  *       requestBody:
  *         $ref: '#/components/requestBodies/ImageUpload1'
  *   /api/image/distracted:
  *     post:
  *       description: Create a distracted image
  *       requestBody:
  *         $ref: '#/components/requestBodies/ImageUpload3'
  *   /api/image/facepalm:
  *     post:
  *       description: Create a facepalm image
  *       requestBody:
  *         $ref: '#/components/requestBodies/ImageUpload1'
  *   /api/image/greyscale:
  *     post:
  *       description: Create a greyscale image
  *       requestBody:
  *         $ref: '#/components/requestBodies/ImageUpload1'
  *   /api/image/invert:
  *     post:
  *       description: Create an inverted image
  *       requestBody:
  *         $ref: '#/components/requestBodies/ImageUpload1'
  *   /api/image/joke-over-head:
  *     post:
  *       description: Create a joke-over-head image
  *       requestBody:
  *         $ref: '#/components/requestBodies/ImageUpload1'
  *   /api/image/kiss:
  *     post:
  *       description: Create a kissing image
  *       requestBody:
  *         $ref: '#/components/requestBodies/ImageUpload2'
  *   /api/image/rip:
  *     post:
  *       description: Create a RIP image
  *       requestBody:
  *         $ref: '#/components/requestBodies/ImageUpload1'
  *   /api/image/slap:
  *     post:
  *       description: Create a slap image
  *       requestBody:
  *         $ref: '#/components/requestBodies/ImageUpload2'
  *   /api/image/spank:
  *     post:
  *       description: Create a spank image
  *       requestBody:
  *         $ref: '#/components/requestBodies/ImageUpload2'
  *   /api/image/trigger:
  *     post:
  *       description: Create a triggered image
  *       requestBody:
  *         $ref: '#/components/requestBodies/ImageUpload1'
  *   /api/image/wanted:
  *     post:
  *       description: Create a wanted image
  *       requestBody:
  *         $ref: '#/components/requestBodies/ImageUpload1'
  *   /api/image/wasted:
  *     post:
  *       description: Create a wasted image
  *       requestBody:
  *         $ref: '#/components/requestBodies/ImageUpload1'
  *   /api/image/whowouldwin:
  *     post:
  *       description: Create a who-would-win image
  *       requestBody:
  *         $ref: '#/components/requestBodies/ImageUpload2'
*/

export default async function(client: Client) {
	router.use(await checkLoggedIn());
	const uploadImages = parseImageUploads(client);
	const registerImageRoute = (path: string, handler: RequestHandler) => router.route(path).get(handler).post(uploadImages, handler);

	/**
	  * @openapi
	  * /api/image/3000years:
	  *  get:
	  *    description: Create an 3000years image
	  *    parameters:
	  *       - name: image1
	  *         description: The URL of the image
	  *         required: false
	  *         type: string
	*/
	registerImageRoute('/3000years', get3000years(client));

	/**
	  * @openapi
	  * /api/image/affect:
	  *  get:
	  *    description: Create an affect image
	  *    parameters:
	  *       - name: image1
	  *         description: The URL of the image
	  *         required: true
	  *         type: string
	*/
	registerImageRoute('/affect', getAffect(client));

	/**
	  * @openapi
	  * /api/image/approved:
	  *  get:
	  *    description: Create an approved image
	  *    parameters:
	  *       - name: image1
	  *         description: The URL of the image
	  *         required: true
	  *         type: string
	*/
	registerImageRoute('/approved', getApproved(client));

	/**
	  * @openapi
	  * /api/image/beautiful:
	  *  get:
	  *    description: Create an beautiful image
	  *    parameters:
	  *       - name: image1
	  *         description: The URL of the image
	  *         required: true
	  *         type: string
	*/
	registerImageRoute('/beautiful', getBeautiful(client));

	/**
	  * @openapi
	  * /api/image/bed:
	  *  get:
	  *    description: Create an bed image
	  *    parameters:
	  *       - name: image1
	  *         description: The URL of the image
	  *         required: true
	  *         type: string
	  *       - name: image2
	  *         description: The URL of the image
	  *         required: true
	  *         type: string
	*/
	registerImageRoute('/bed', getBed(client));

	/**
	  * @openapi
	  * /api/image/blur:
	  *  get:
	  *    description: Create an blur image
	  *    parameters:
	  *       - name: image1
	  *         description: The URL of the image
	  *         required: true
	  *         type: string
	*/
	registerImageRoute('/blur', getBlur(client));

	/**
	  * @openapi
	  * /api/image/changemymind:
	  *  get:
	  *    description: Create an change my mind image
	  *    parameters:
	  *       - name: text
	  *         description: The text to put on the sign
	  *         required: true
	  *         type: string
	*/
	router.get('/changemymind', getChangemymind(client));

	/**
	  * @openapi
	  * /api/image/circle:
	  *  get:
	  *    description: Create an circle image
	  *    parameters:
	  *       - name: image1
	  *         description: The URL of the image
	  *         required: true
	  *         type: string
	*/
	registerImageRoute('/circle', getCircle(client));

	/**
	  * @openapi
	  * /api/image/clyde:
	  *  get:
	  *    description: Create an clyde image
	  *    parameters:
		*       - name: text
 	 *         description: The text for clyde to show
 	 *         required: true
 	 *         type: string
	*/
	router.get('/clyde', getClyde(client));

	/**
	 * @openapi
	 * /image/colour:
	 *  get:
	 *    description: Update a users information
	 *    tags: misc
	 *    parameters:
	 *       - name: colour
	 *         description: The colour of the square
	 *         required: true
	 *         type: string
	 */
	router.get('/colour', getColour(client));

	/**
	  * @openapi
	  * /api/image/deepfry:
	  *  get:
	  *    description: Create an deepfry image
	  *    parameters:
	  *       - name: image1
	  *         description: The URL of the image
	  *         required: true
	  *         type: string
	*/
	registerImageRoute('/deepfry', getDeepfry(client));

	/**
	  * @openapi
	  * /api/image/distracted:
	  *  get:
	  *    description: Create an distracted image
	  *    tags: image
	  *    parameters:
	  *       - name: image1
	  *         description: The URL of the image
	  *         required: true
	  *         type: string
	  *       - name: image2
	  *         description: The URL of the image
	  *         required: true
	  *         type: string
	  *       - name: image3
	  *         description: The URL of the image
	  *         required: false
	  *         type: string
	*/
	registerImageRoute('/distracted', getDistracted(client));

	/**
	  * @openapi
	  * /api/image/facepalm:
	  *  get:
	  *    description: Create an facepalm image
	  *    parameters:
	  *       - name: image1
	  *         description: The URL of the image
	  *         required: true
	  *         type: string
	*/
	registerImageRoute('/facepalm', getFacepalm(client));

	/**
	  * @openapi
	  * /api/image/greyscale:
	  *  get:
	  *    description: Create an greyscale image
	  *    parameters:
	  *       - name: image1
	  *         description: The URL of the image
	  *         required: true
	  *         type: string
	*/
	registerImageRoute('/greyscale', getGreyscale(client));

	/**
	  * @openapi
	  * /api/image/invert:
	  *  get:
	  *    description: Create an invert image
	  *    parameters:
	  *       - name: image1
	  *         description: The URL of the image
	  *         required: true
	  *         type: string
	*/
	registerImageRoute('/invert', getInvert(client));

	/**
	  * @openapi
	  * /api/image/joke-over-head:
	  *  get:
	  *    description: Create an joke over head image
	  *    parameters:
	  *       - name: image1
	  *         description: The URL of the image
	  *         required: true
	  *         type: string
	*/
	registerImageRoute('/joke-over-head', getJokeOverHead(client));

	/**
	  * @openapi
	  * /api/image/kiss:
	  *  get:
	  *    description: Create an kiss image
	  *    parameters:
	  *       - name: image1
	  *         description: The URL of the image
	  *         required: true
	  *         type: string
		*       - name: image2
	  *         description: The URL of the image
	  *         required: true
	  *         type: string
	*/
	registerImageRoute('/kiss', getKiss(client));

	/**
	  * @openapi
	  * /api/image/ohno:
	  *  get:
	  *    description: Create an ohno image
	  *    tags: image
	  *    parameters:
	  *       - name: text
	  *         description: The text to for silly dog.
	  *         required: true
	  *         type: string
	*/
	router.get('/ohno', getOhno(client));

	/**
	  * @openapi
	  * /api/image/rip:
	  *  get:
	  *    description: Create an rip image
	  *    parameters:
	  *       - name: image1
	  *         description: The URL of the image
	  *         required: true
	  *         type: string
	*/
	registerImageRoute('/rip', getRip(client));

	/**
	  * @openapi
	  * /api/image/slap:
	  *  get:
	  *    description: Create an slap image
	  *    parameters:
	  *       - name: image1
	  *         description: The URL of the image
	  *         required: true
	  *         type: string
		*       - name: image2
	  *         description: The URL of the image
	  *         required: true
	  *         type: string
	*/
	registerImageRoute('/slap', getSlap(client));

	/**
	  * @openapi
	  * /api/image/spank:
	  *  get:
	  *    description: Create an spank image
	  *    parameters:
	  *       - name: image1
	  *         description: The URL of the image
	  *         required: true
	  *         type: string
		*       - name: image2
	  *         description: The URL of the image
	  *         required: true
	  *         type: string
	*/
	registerImageRoute('/spank', getSpank(client));

	/**
	  * @openapi
	  * /api/image/trigger:
	  *  get:
	  *    description: Create an trigger image
	  *    parameters:
	  *       - name: image1
	  *         description: The URL of the image
	  *         required: true
	  *         type: string
	*/
	registerImageRoute('/trigger', getTrigger(client));

	/**
	  * @openapi
	  * /api/image/wanted:
	  *  get:
	  *    description: Create an wanted image
	  *    parameters:
	  *       - name: image1
	  *         description: The URL of the image
	  *         required: true
	  *         type: string
	*/
	registerImageRoute('/wanted', getWanted(client));

	/**
	  * @openapi
	  * /api/image/wasted:
	  *  get:
	  *    description: Create an wasted image
	  *    parameters:
	  *       - name: image1
	  *         description: The URL of the image
	  *         required: true
	  *         type: string
	*/
	registerImageRoute('/wasted', getWasted(client));

	/**
	  * @openapi
	  * /api/image/whowouldwin:
	  *  get:
	  *    description: Create an who would win image
	  *    parameters:
	  *       - name: image1
	  *         description: The URL of the image
	  *         required: true
	  *         type: string
		*       - name: image2
	  *         description: The URL of the image
	  *         required: true
	  *         type: string
	*/
	registerImageRoute('/whowouldwin', getWhowouldwin(client));

	/**
	  * @openapi
	  * /api/image/qrcode:
	  *  get:
	  *    description: Create a QR code based on the URL
	  *    tags: misc
	  *    parameters:
	  *       - name: url
	  *         description: The URL for the Qrcode to be created from
	  *         required: true
	  *         type: string
	 */
	router.get('/qrcode', getQrcode(client));

	return router;
}