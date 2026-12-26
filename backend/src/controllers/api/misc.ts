import { animalSchema, pokemonSchema } from '@/validators/endpoints/misc';
import factList from '@/assets/JSON/random-facts.json';
import validAnimals from '@/assets/JSON/animals.json';
import dadJokes from '@/assets/JSON/dad-jokes.json';
import { authenticatedHandler } from '@/middleware';
import adviceList from '@/assets/JSON/advice.json';
import { AuthenticatedRequest } from '@/types';
import type Client from '@/helpers/Client';
import { validateURL } from '@/validators';
import type { Response } from 'express';
import Tesseract from 'tesseract.js';
import { Error } from '@/utils';
import axios from 'axios';

// Endpoint: GET /api/misc/advice
export function getAdvice(client: Client) {
	return authenticatedHandler(async (_req: AuthenticatedRequest, res: Response) => {
		try {
			const advice = adviceList[Math.floor((Math.random() * adviceList.length))];
			res.json({ data: advice });
		} catch (err) {
			client.logger.error(err);
			Error.GenericError(res, 'Failed to fetch advice message.');
		}
	});
}

// Endpoint: GET /api/misc/animal
export function getAnimal(client: Client) {
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		const result = animalSchema.safeParse(req.query);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);
		let name = result.data.name;

		// IF no animal was mentioned then do a random animal
		if (!name) {
			name = validAnimals[Math.floor(Math.random() * validAnimals.length)] ?? '';
		}

		// Search for animal picture
		try {

			return res.json({ data: 'Coming soon' });
		} catch (err) {
			client.logger.error(axios.isAxiosError(err) ? JSON.stringify(err.response?.data) : err);
			return Error.GenericError(res, 'Failed to search for images');
		}
	});
}

// Endpoint: GET /api/misc/pokemon
export function getPokemon(client: Client) {
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		const result = pokemonSchema.safeParse(req.query);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);
		const { pokemon } = result.data;

		try {
			const advice = await axios.get<{}>(`https://courses.cs.washington.edu/courses/cse154/webservices/pokedex/pokedex.php?pokemon=${pokemon}`);
			return res.json({ data: advice.data });
		} catch (err) {
			client.logger.error(err);
			return Error.GenericError(res, 'Failed to get pokemon data.');
		}
	});
}

// Endpoint: GET /api/misc/animal/raw
export function getAnimalRaw() {
	return authenticatedHandler(async (_req: AuthenticatedRequest, res: Response) => {
		res.json({ data: validAnimals });
	});
}

// Endpoint: GET /api/misc/get-text
export function getGetText(client: Client) {
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		const result = validateURL.safeParse(req.query);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);

		// TODO ensure URL is a direct image
		try {
			const { data } = await Tesseract.recognize(result.data.url, 'eng');
			if (!data.text) {
				return res.json({ error: 'No text was found!' });
			} else {
				return res.json({ data: data.text });
			}
		} catch (err) {
			client.logger.error(err);
			return Error.GenericError(res, 'Failed to get text from image.');
		}
	});
}

// Endpoint: GET /api/misc/random-fact
export function getRandomFact() {
	return authenticatedHandler(async (_req: AuthenticatedRequest, res: Response) => {
		const fact = factList.facts[Math.floor((Math.random() * factList.facts.length))];
		res.json({ data: fact });
	});
}

// Endpoint: GET /api/misc/dad-jokes
export function getDadJokes(client: Client) {
	return authenticatedHandler(async (_req: AuthenticatedRequest, res: Response) => {
		try {
			const dadJoke = dadJokes[Math.floor((Math.random() * dadJokes.length))];
			return res.json({ data: dadJoke });
		} catch (err) {
			client.logger.error(err);
			return Error.GenericError(res, 'Failed to fetch dad joke.');
		}
	});
}

