import { validateString } from '..';
import { z } from 'zod';

const hostnameSchema = z.string()
	.min(1)
	.max(253)
	.regex(/^(?=.{1,253}$)(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)(?:\.(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?))*$/, 'Invalid hostname.');

export const minecraftSchema = z.object({
	host: z.string()
		.trim()
		.min(1, 'Address is required.')
		.refine((value) => z.ipv4().safeParse(value).success || z.ipv6().safeParse(value).success || hostnameSchema.safeParse(value).success,
			'Must be a valid IP address or hostname.',
		),
	port: z.coerce.number()
		.int('Port must be an integer.')
		.min(1, 'Port must be between 1 and 65535.')
		.max(65535, 'Port must be between 1 and 65535.')
		.optional(),
});

export const fortniteSchema = z.object({
	platform: validateString('platform'),
	username: validateString('username'),
});

export const r6Schema = z.object({
	username: validateString('username'),
	platform: z.enum(['uplay', 'psn', 'xbl']),
	region: z.enum(['apac', 'emea', 'ncsa']),
});

export const leagueOfLegendsSchema = z.object({
	name: validateString('name'),
	region: z.enum(['BR1', 'EUN1', 'EUW1', 'JP1', 'KR', 'LA1', 'LA2', 'NA1', 'OC1', 'PH2', 'RU', 'SG2', 'TH2', 'TR1', 'TW2', 'VN2']),
});
