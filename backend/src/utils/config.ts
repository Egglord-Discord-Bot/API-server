import type { ClientConfig } from '@/types';
import * as dotenv from 'dotenv';
dotenv.config();

function loadConfig(): ClientConfig {
	return {
		...process.env,
		PORT: Number(process.env.PORT ?? 3000),
		DEBUG: process.env['DEBUG'] === 'true',
	} as ClientConfig;
}

export const config = loadConfig();