import { prismaAdapter } from 'better-auth/adapters/prisma';
import { getIP } from '@/utils/functions';
import { betterAuth } from 'better-auth';
import client from './prisma';

type InternalAuditLogPayload = {
	eventName: 'USER_REGISTERED' | 'USER_LOGIN';
	resourceType: 'USER';
	userId: string;
	message: string;
	success: boolean;
	resourceId?: string;
	ip?: string;
	userAgent?: string;
};

async function postInternalAuditLog(payload: InternalAuditLogPayload) {
	const backendUrl = process.env['BACKEND_INTERNAL_URL'] || process.env['NEXT_PUBLIC_BACKEND_URL'];
	const secret = process.env['BETTER_AUTH_SECRET'];
	if (!backendUrl) throw new Error('Backend URL is not configured.');
	if (!secret) throw new Error('BETTER_AUTH_SECRET is not configured.');

	const response = await fetch(new URL('/api/internal', backendUrl), {
		method: 'POST',
		headers: {
			Authorization: `Bearer ${secret}`,
			'Content-Type': 'application/json',
		},
		body: JSON.stringify(payload),
		signal: AbortSignal.timeout(5000),
	});

	if (!response.ok) throw new Error(`Internal audit log request failed with status ${response.status}.`);
}

export const auth = betterAuth({
	advanced: {
		cookiePrefix: process.env.NEXT_PUBLIC_COMPANY_NAME.trim().replace(/\s+/g, '-'),
		database: {
			joins: true,
		},
	},
	appName: process.env.NEXT_PUBLIC_COMPANY_NAME,
	database: prismaAdapter(client, {
		provider: 'mysql',
	}),
	account: {
		encryptOAuthTokens: true,
	},
	user: {
		additionalFields: {
			role: {
				type: 'string',
				required: true,
				input: false,
				defaultValue: 'USER',
			},
		},
	},
	session: {
		cookieCache: {
			enabled: true,
			maxAge: 5 * 60,
			strategy: 'jwe',
		},
	},
	socialProviders: {
		discord: {
			clientId: process.env['DISCORD_CLIENT_ID'],
			clientSecret: process.env['DISCORD_CLIENT_SECRET'],
		},
	},
	databaseHooks: {
		user: {
			create: {
				after: async (user, ctx) => {
					try {
						const ip = getIP(ctx?.request);
						const userAgent = ctx?.request?.headers.get('user-agent') ?? undefined;
						await postInternalAuditLog({
							userId: user.id,
							eventName: 'USER_REGISTERED',
							resourceType: 'USER',
							message: '',
							success: true,
							resourceId: user.id,
							...(ip ? { ip } : {}),
							...(userAgent ? { userAgent } : {}),
						});
					} catch (err) {
						console.error(err);
					}
				},
			},
		},
		session: {
			create: {
				after: async (session, ctx) => {
					try {
						const ip = getIP(ctx?.request);
						const userAgent = ctx?.request?.headers.get('user-agent') ?? undefined;
						await postInternalAuditLog({
							userId: session.userId,
							eventName: 'USER_LOGIN',
							resourceType: 'USER',
							message: 'User has logged in',
							success: true,
							resourceId: session.id,
							...(ip ? { ip } : {}),
							...(userAgent ? { userAgent } : {}),
						});
					} catch (err) {
						console.error(err);

					}
				},
			},
		},
	},
});

export type Session = typeof auth.$Infer.Session
