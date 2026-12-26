import { validateString } from '..';
import z from 'zod';

export const validateCountrySchema = z.object({
	country: validateString('country'),
});

export const radioSchema = z.object({ search: validateString('search') });

export const redditSchema = z.object({
	target: z.enum(['subreddit', 'user']).default('subreddit'),
	name: validateString('name'),
	type: z.enum(['hot', 'new', 'top', 'best', 'rising']).default('new'),
});

export const npmSchema = z.object({ package: validateString('package') });

export const translateSchema = z.object({
	text: validateString('text'),
	lang: validateString('lang').optional(),
});

export const lyricsSchema = z.object({
	title: validateString('title'),
	artist: validateString('artist').optional(),
});

export const phraseSchema = z.object({ phrase: validateString('phrase') });

export const locationSchema = z.object({ location: validateString('location') });
