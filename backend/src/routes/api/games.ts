import { getFortnite, getR6, getLeagueOfLegends, getMinecraft } from '@/controllers/api/games';
import { checkLoggedIn } from '@/middleware';
import type Client from '@/helpers/Client';
import { Router } from 'express';

const router = Router();
export default async function(client: Client) {
	router.use(await checkLoggedIn());

	/**
	  * @openapi
	  * /api/games/fortnite:
	  *  get:
	  *   description: Get information on a fortnite player
	  *   parameters:
	  *       - name: platform
	  *         description: The platform, the user uses
	  *         required: true
	  *         type: string
	  *       - name: username
	  *         description: The username of the player
	  *         required: true
	  *         type: string
	*/
	router.get('/fortnite', getFortnite(client));

	/**
	  * @openapi
	  * /api/games/minecraft:
	  *  get:
	  *    description: Get information on a minecraft server
	  *    parameters:
	  *       - name: host
	  *         description: The IP/address of the MC server
	  *         required: true
	  *         type: string
	  *       - name: port
	  *         description: The port that the server runs on.
	  *         required: false
	  *         type: number
	  *         default: 25565
 	  *         minimum: 1
    *         maximum: 65536
	*/
	router.get('/minecraft', getMinecraft(client));

	/**
	  * @openapi
	  * /api/games/r6:
	  *  get:
	  *    description: Get information on a rainbow 6 siege player
	  *    parameters:
	  *       - name: platform
	  *         description: The platform the user plays on
	  *         required: true
	  *         type: string
	  *         enum: [uplay, psn, xbl]
	  *       - name: region
	  *         description: The region of the user
	  *         required: true
	  *         type: string
	  *         enum: [apac, emea, ncsa]
	  *       - name: username
	  *         description: The username of the player
	  *         required: true
	  *         type: string
	*/
	router.get('/r6', getR6(client));

	/**
	  * @openapi
	  * /api/games/league-of-legends:
	  *  get:
	  *    description: Get information on a league of legends player
	  *    parameters:
	  *       - name: name
	  *         description: The username of the player
	  *         required: true
	  *         type: string
	  *       - name: region
	  *         description: The region of the user
	  *         required: true
	  *         type: string
	  *         enum: [BR1, EUN1, EUW1, JP1, KR, LA1, LA2, NA1, OC1, PH2, RU, SG2, TH2, TR1, TW2, VN2]
	*/
	router.get('/league-of-legends', getLeagueOfLegends(client));

	return router;
}