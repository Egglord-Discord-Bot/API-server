import { getAdvice, getAnimal, getPokemon, getAnimalRaw, getGetText, getRandomFact, getDadJokes } from '@/controllers/api/misc';
import { checkLoggedIn } from '@/middleware';
import type Client from '@/helpers/Client';
import { Router } from 'express';

const router = Router();
export default async function(client: Client) {
	router.use(await checkLoggedIn());

	/**
		* @openapi
		* /api/misc/advice:
		*  get:
		*    description: Get some advice
	*/
	router.get('/advice', getAdvice(client));

	/**
	  * @openapi
	  * /api/misc/animal:
	  *  get:
	  *    description: Get a link to a picture of an animal
	  *    tags: misc
	  *    parameters:
	  *       - name: name
	  *         description: The name of animal
	  *         required: true
	  *         type: string
	*/
	router.get('/animal', getAnimal(client));

	router.get('/animal/raw', getAnimalRaw());

	/**
	  * @openapi
	  * /api/misc/pokemon:
	  *  get:
	  *    description: Get information on a pokemon
	  *    tags: misc
	  *    parameters:
	  *       - name: pokemon
	  *         description: The name of the pokemon
	  *         required: true
	  *         type: string
	 */
	router.get('/pokemon', getPokemon(client));

	/**
	  * @openapi
	  * /api/misc/get-text:
	  *  get:
	  *    description: Update a users information
	  *    tags: misc
	  *    parameters:
	  *       - name: url
	  *         description: The URL of the image to extract text from.
	  *         required: true
	  *         type: string
	 */
	router.get('/get-text', getGetText(client));

	/**
	  * @openapi
	  * /api/misc/random-fact:
	  *  get:
	  *    description: Get a random fact
	  *    tags: misc
	 */
	router.get('/random-fact', getRandomFact());

	/**
		* @openapi
		* /api/misc/dad-jokes:
		*  get:
		*    description: Get a dad joke
	*/
	router.get('/dad-jokes', getDadJokes(client));

	return router;
}

