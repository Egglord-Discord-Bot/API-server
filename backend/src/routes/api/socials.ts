import { getDiscord, getGithub, getReddit, getSteam, getTwitch } from '@/controllers/api/socials';
import { checkLoggedIn } from '@/middleware';
import type Client from '@/helpers/Client';
import { Router } from 'express';

const router = Router();
export default async function(client: Client) {
	router.use(await checkLoggedIn());

	/**
	  * @openapi
	  * /api/socials/discord:
	  *  get:
	  *    description: Get information on a Discord user
	  *    tags: social
	  *    parameters:
	  *       - name: userId
	  *         description: The ID of the discord user
	  *         required: true
	  *         type: number
	  *         minimum: 10000000000000000
 	  *         maximum: 99999999999999999999
	*/
	router.get('/discord', getDiscord(client));

	/**
	  * @openapi
	  * /api/socials/github:
	  *  get:
	  *    description: Get information on a Github user or repository
	  *    tags: social
	  *    parameters:
	  *       - name: username
	  *         description: The username of Github user
	  *         required: true
	  *         type: string
	  *       - name: repo
	  *         description: The name of the repository, the user owns.
	  *         required: false
	  *         type: string
	*/
	router.get('/github', getGithub(client));

	/**
	  * @openapi
    * /api/socials/steam:
    *  get:
    *    description: Get information on a steam account
    *    tags: socials
    *    parameters:
    *       - name: username
    *         description: The Steam vanity name or its steamcommunity.com/id/ profile URL
    *         required: true
    *         type: string
  */
	router.get('/steam', getSteam(client));

	/**
	  * @openapi
    * /api/socials/twitch:
    *  get:
    *    description: Get information on a twitch username
    *    tags: social
    *    parameters:
    *       - name: username
    *         description: The username / URL of the twitch account.
    *         required: true
    *         type: string
  */
	router.get('/twitch', getTwitch(client));

	/**
		* @openapi
		* /api/socials/reddit:
		*  get:
		*    description: Get posts from a subreddit or a Reddit user's profile.
		*    tags: info
		*    parameters:
		*       - name: target
		*         description: The type of Reddit resource to retrieve.
		*         required: false
		*         default: subreddit
		*         enum: [subreddit, user]
		*         type: string
		*       - name: name
		*         description: The subreddit name or Reddit username, depending on target.
		*         required: true
		*         type: string
		*       - name: type
		*         description: The listing type or sort order for the selected target.
		*         required: false
		*         default: new
		*         enum: [new, hot, top, best, rising]
		*         type: string
	*/
	router.get('/reddit', getReddit(client));

	return router;
}