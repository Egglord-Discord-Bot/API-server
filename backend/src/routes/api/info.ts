import { getCovid, getRadio, getNpm, getTranslate, getLyrics, getUrbanDictionary, getWeather, getPlace } from '@/controllers/api/info';
import { checkLoggedIn } from '@/middleware';
import type Client from '@/helpers/Client';
import { Router } from 'express';

const router = Router();
export default async function(client: Client) {
	router.use(await checkLoggedIn());

	/**
	  * @openapi
		* /api/info/covid:
	  *  get:
	  *    description: Get COVID stats on a country or the world.
	  *    parameters:
		*       - name: country
 	  *         description: The country to get COVID stats from
 	  *         required: false
 	  *         type: string
		*         default: all
	*/
	router.get('/covid', getCovid(client));

	/**
	  * @openapi
		* /api/info/radio:
	  *  get:
	  *    description: Get a list of radio stations
	  *    parameters:
		*       - name: search
 	  *         description: The query to search for radio station
 	  *         required: true
 	  *         type: string
	*/
	router.get('/radio', getRadio(client));

	/**
	  * @openapi
		* /api/info/npm:
	  *  get:
	  *    description: Get information on a NPM package
	  *    tags: info
	  *    parameters:
	  *       - name: package
	  *         description: The package name or its npmjs.com package page URL
	  *         required: true
	  *         type: string
	*/
	router.get('/npm', getNpm(client));

	/**
	  * @openapi
		* /api/info/translate:
	  *  get:
	  *    description: Translate a message
	  *    tags: info
	  *    parameters:
	  *       - name: text
	  *         description: The text to translate
	  *         required: true
	  *         type: string
	  *       - name: lang
	  *         description: The language to translate to
	  *         required: false
	  *         type: string
	  *         default: English
	*/
	router.get('/translate', getTranslate(client));

	/**
	  * @openapi
		* /api/info/lyrics:
	  *  get:
	  *    description: Get lyrics of a song
	  *    tags: info
	  *    parameters:
	  *       - name: title
	  *         description: The title of the song
	  *         required: true
	  *         type: string
	  *       - name: artist
	  *         description: The artist of the song
	  *         required: false
	  *         type: string
	*/
	router.get('/lyrics', getLyrics(client));

	/**
	  * @openapi
		* /api/info/urban-dictionary:
	  *  get:
	  *    description: Translate a message
	  *    tags: info
	  *    parameters:
	  *       - name: phrase
	  *         description: The text to translate
	  *         required: true
	  *         type: string
	*/
	router.get('/urban-dictionary', getUrbanDictionary(client));

	/**
	  * @openapi
		* /api/info/weather:
	  *  get:
	  *    description: Get the weather of a location
	  *    tags: info
	  *    parameters:
	  *       - name: location
	  *         description: The location for the weather
	  *         required: true
	  *         type: string
	*/
	router.get('/weather', getWeather(client));

	/**
	  * @openapi
		* /api/info/place:
	  *  get:
	  *    description: Get a list of places
	  *    tags: info
	  *    parameters:
	  *       - name: location
	  *         description: The name of location
	  *         required: true
	  *         type: string
	*/
	router.get('/place', getPlace());

	return router;
}

