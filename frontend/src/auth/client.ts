import { inferAdditionalFields } from 'better-auth/client/plugins';
import { createAuthClient } from 'better-auth/react';
import type { auth } from './server';

export const authClient = createAuthClient({
	baseURL: process.env['BETTER_AUTH_URL'],
	plugins: [
		inferAdditionalFields<typeof auth>(),
	],
});

export const { signIn, signUp, signOut, useSession } = authClient;