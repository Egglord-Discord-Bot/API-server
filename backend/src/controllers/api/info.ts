import { lyricsSchema, locationSchema, npmSchema, phraseSchema, radioSchema, translateSchema } from '@/validators/endpoints/info';
import { Covid19AllResults, Covid19CountryResults, WeatherResponse } from '@/types/info';
import { validateCountrySchema } from '@/validators/endpoints/info';
import radioStationData from '@/assets/JSON/radio-stations.json';
import { translate } from '@vitalets/google-translate-api';
import languages from '@/assets/JSON/languages.json';
import { authenticatedHandler } from '@/middleware';
import locations from '@/assets/JSON/cities.json';
import { AuthenticatedRequest } from '@/types';
import * as geniusLyrics from 'genius-lyrics';
import type Client from '@/helpers/Client';
import { CacheHandler } from '@/helpers';
import type { Response } from 'express';
import { Utils, Error } from '@/utils';
import axios from 'axios';

type LanguageName = keyof typeof languages;
type NpmResponse = { versions: Record<string, unknown>, description?: string, contributors?: unknown, homepage?: string, keywords?: unknown, repository?: unknown, bugs?: unknown, license?: string };
type UrbanDictionaryResponse = { list?: unknown[] };
type PlaceLocation = { name: string, lat: string, lng: string };
type RadioStation = { website: string, name: string, audio: string };

// Endpoint: GET /api/info/covid
export function getCovid(client: Client) {
	const CovidHandler = new CacheHandler<Covid19AllResults | Covid19CountryResults>();
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		const result = validateCountrySchema.safeParse(req.query);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);

		let tempdata = CovidHandler.get(result.data.country);
		if (!tempdata) {
			try {
				if (result.data.country != 'all') {
					const { data } = await axios.get<Covid19CountryResults>(`https://disease.sh/v3/covid-19/countries/${result.data.country}`);
					CovidHandler.set(result.data.country, data);
					tempdata = data;
				} else {
					const { data } = await axios.get<Covid19AllResults>('https://disease.sh/v3/covid-19/all');
					CovidHandler.set('all', data);
					tempdata = data;
				}
			} catch (err) {
				client.logger.error(axios.isAxiosError(err) ? JSON.stringify(err.response?.data) : err);
				return Error.GenericError(res, `Failed to look up COVID-19 statisic ${result.data.country !== 'all' ? `in country ${result.data.country}.` : '.'}`);
			}
		}
		return res.json({ data: tempdata });
	});
}

// Endpoint: GET /api/info/radio
export function getRadio(_client: Client) {
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		const result = radioSchema.safeParse(req.query);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);
		const { search: query } = result.data;

		// Check if it's a website or not
		const WEBSITE_REGEX = /(https:\/\/www\.|http:\/\/www\.|https:\/\/|http:\/\/)?[a-zA-Z0-9]{2,}(\.[a-zA-Z0-9]{2,})(\.[a-zA-Z0-9]{2,})?/,
			radioStations = radioStationData as unknown as RadioStation[],
			stations: RadioStation[] = [];
		if (WEBSITE_REGEX.test(query)) {
			stations.push(...radioStations.filter(station => station.website === query));
		} else {
			stations.push(...radioStations.filter(station => station.name.toLowerCase().startsWith(query.toLowerCase())).slice(0, 10));
		}

		return res.json({ data: stations });
	});
}

// Endpoint: GET /api/info/npm
export function getNpm(client: Client) {
	const NPMHandler = new CacheHandler();
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		const result = npmSchema.safeParse(req.query);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);
		const npmPackage = Utils.getNpmPackageName(result.data.package);

		let sentData = {};
		if (NPMHandler.get(npmPackage)) {
			sentData = NPMHandler.get(npmPackage) as object;
		} else {
			try {
				const { data } = await axios.get<NpmResponse>(`https://registry.npmjs.com/${encodeURIComponent(npmPackage)}`);
				const resp = {
					version: Object.keys(data.versions).reverse(),
					description: data.description,
					contributors: data.contributors,
					homepage:  data.homepage,
					keywords: data.keywords,
					repository: data.repository,
					bugs: data.bugs,
					license: data.license,
				};
				NPMHandler.set(npmPackage, resp);
				sentData = resp;
			} catch (err) {
				const error = `Failed to fetch NPM data with name: ${npmPackage}.`;
				if (axios.isAxiosError(err)) {
					client.logger.error(JSON.stringify(err.response?.data));
					return Error.GenericError(res, err.response?.status == 404 ? `No Package with the name ${npmPackage} exists on NPM.` : error);
				} else {
					client.logger.error(err);
					return Error.GenericError(res, error);
				}
			}
		}

		return res.json({ data: sentData });
	});
}

export function getTranslate(client: Client) {
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		// Get text to translate
		const result = translateSchema.safeParse(req.query);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);
		const { text, lang: requestedLanguage } = result.data;
		const languageName = requestedLanguage ?? 'English';
		if (!(languageName in languages)) return res.json({ error: 'Invalid language' });
		const lang = languages[languageName as LanguageName];
		if (!lang) return res.json({ error: 'Invalid language' });

		try {
			const { text: response } = await translate(text, { to: lang });
			return res.json({ data: response });
		} catch (err) {
			client.logger.error(err);
			return Error.GenericError(res, `Failed to translate text to language: ${lang}.`);
		}
	});
}

export function getLyrics(client: Client) {
	const LyricsFetcher = new geniusLyrics.Client(client.config['GENIUS_TOKEN']);
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		// Get text to translate
		const result = lyricsSchema.safeParse(req.query);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);
		const { title, artist } = result.data;

		try {
			const searchQuery = (artist == undefined) ? title : `${artist} - ${title}`;
			const search = await LyricsFetcher.songs.search(searchQuery);
			if (search.length == 0) return Error.GenericError(res, `No lyrics could be found from a song called: ${title}.`);

			const song = search[0];
			if (!song) return Error.GenericError(res, `No lyrics could be found from a song called: ${title}.`);
			const lyrics = await song.lyrics();
			return res.json({ data: {
				name: song.title,
				artist: song.artist.name,
				lyrics: lyrics.split('\n'),
			},
			});
		} catch (err) {
			client.logger.error(err);
			return Error.GenericError(res, `Failed to fetch lyrics from song: ${title}.`);
		}
	});
}

export function getUrbanDictionary(client: Client) {
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		// Get text to translate
		const result = phraseSchema.safeParse(req.query);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);
		const { phrase } = result.data;

		try {
			const { data } = await axios.get<UrbanDictionaryResponse>(`https://api.urbandictionary.com/v0/define?term=${phrase}`);
			return res.json({ data });
		} catch (err) {
			client.logger.error(axios.isAxiosError(err) ? JSON.stringify(err.response?.data) : err);
			return Error.GenericError(res, `Failed to fetch definition(s) of word: ${phrase}.`);
		}
	});
}

// Endpoint: GET /api/info/weather
export function getWeather(client: Client) {
	const WeatherHandler = new CacheHandler<WeatherResponse>();
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		const result = locationSchema.safeParse(req.query);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);
		const location = encodeURIComponent(result.data.location);

		let sentData = undefined;
		if (WeatherHandler.get(location)) {
			sentData = WeatherHandler.get(location);
		} else {
			try {
				const { data } = await axios.get<WeatherResponse>(`https://api.weatherapi.com/v1/current.json?key=${client.config['WEATHER_TOKEN']}&q=${location}`);
				WeatherHandler.set(location, data);
				sentData = data;
			} catch (err) {
				client.logger.error(axios.isAxiosError(err) ? JSON.stringify(err.response?.data) : err);
				return Error.GenericError(res, `Failed to get weather for location: ${location}.`);
			}
		}
		return res.json({ data: sentData });
	});
}

// Endpoint: GET /api/info/place
export function getPlace() {
	return authenticatedHandler(async (req: AuthenticatedRequest, res: Response) => {
		const result = locationSchema.safeParse(req.query);
		if (!result.success) return Error.IncorrectQuery(res, result.error.issues);
		const { location: query } = result.data;

		const matchedLocations = (locations as unknown as PlaceLocation[]).filter(location => location.name.toUpperCase().startsWith(query.toUpperCase())).slice(0, 10);
		return res.json({ data: matchedLocations.map(l => ({ name: l.name, lat: l.lat, lng: l.lng })) });
	});
}
