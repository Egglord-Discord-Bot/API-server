import { createHmac, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import type { NextApiRequest, NextApiResponse } from 'next';
import { symmetricEncrypt } from 'better-auth/crypto';
import { fromNodeHeaders } from 'better-auth/node';
import { auth } from '@/auth/server';
import prisma from '@/auth/prisma';

const STATE_COOKIE = 'reddit_oauth_state';
const CALLBACK_PATH = '/api/admin/reddit/callback';
const REDDIT_USER_AGENT = `${process.env['NEXT_PUBLIC_COMPANY_NAME'] || 'API Server'}/1.0`;

type RedditTokenResponse = {
	access_token: string
	refresh_token: string
	expires_in: number
	scope?: string
};
type RedditProfile = {
	id: string
	name: string
};

function isRedditTokenResponse(value: unknown): value is RedditTokenResponse {
	if (typeof value !== 'object' || value === null) return false;
	if (!('access_token' in value) || typeof value.access_token !== 'string' || !value.access_token) return false;
	if (!('refresh_token' in value) || typeof value.refresh_token !== 'string' || !value.refresh_token) return false;
	if (!('expires_in' in value) || typeof value.expires_in !== 'number' || !Number.isFinite(value.expires_in) || value.expires_in <= 0) return false;
	return !('scope' in value) || typeof value.scope === 'string';
}

function isRedditProfile(value: unknown): value is RedditProfile {
	return typeof value === 'object' && value !== null
		&& 'id' in value && typeof value.id === 'string' && value.id.length > 0
		&& 'name' in value && typeof value.name === 'string' && value.name.length > 0;
}

function getRedirectUri(): URL {
	const authUrl = process.env['BETTER_AUTH_URL'];
	if (!authUrl) throw new Error('BETTER_AUTH_URL is not configured.');

	const redirect = new URL(`${authUrl.replace(/\/+$/, '')}${CALLBACK_PATH}`);
	if (!['http:', 'https:'].includes(redirect.protocol) || redirect.pathname !== CALLBACK_PATH || redirect.search || redirect.hash || redirect.username || redirect.password) {
		throw new Error(`BETTER_AUTH_URL must be the frontend base URL used for ${CALLBACK_PATH}.`);
	}
	if (process.env['NODE_ENV'] === 'production' && redirect.protocol !== 'https:') {
		throw new Error('BETTER_AUTH_URL must use HTTPS in production.');
	}
	return redirect;
}

function getOAuthSecret(): string {
	const secret = process.env['BETTER_AUTH_SECRET'];
	if (!secret) throw new Error('BETTER_AUTH_SECRET is not configured.');
	return secret;
}

async function getAdminUser(req: NextApiRequest, res: NextApiResponse) {
	const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
	if (!session) {
		res.status(401).json({ error: 'Authentication required.' });
		return null;
	}
	if (!('role' in session.user) || session.user.role !== 'ADMIN') {
		res.status(403).json({ error: 'Administrator access required.' });
		return null;
	}
	return session.user;
}

function setStateCookie(res: NextApiResponse, value: string, redirect: URL): void {
	const secure = redirect.protocol === 'https:' ? '; Secure' : '';
	res.setHeader('Set-Cookie', `${STATE_COOKIE}=${value}; Path=${CALLBACK_PATH}; HttpOnly; SameSite=Lax; Max-Age=600${secure}`);
}

function clearStateCookie(res: NextApiResponse, redirect: URL): void {
	const secure = redirect.protocol === 'https:' ? '; Secure' : '';
	res.setHeader('Set-Cookie', `${STATE_COOKIE}=; Path=${CALLBACK_PATH}; HttpOnly; SameSite=Lax; Max-Age=0${secure}`);
}

function hasTrustedOrigin(req: NextApiRequest): boolean {
	const origin = req.headers['origin'];
	const authUrl = process.env['BETTER_AUTH_URL'];
	if (typeof origin !== 'string' || !authUrl) return false;
	try {
		return new URL(origin).origin === new URL(authUrl).origin;
	} catch {
		return false;
	}
}

function getStateCookie(state: string, userId: string, secret: string): string {
	const user = Buffer.from(userId).toString('base64url');
	const signature = createHmac('sha256', secret).update(`${state}.${user}`).digest('base64url');
	return `${state}.${user}.${signature}`;
}

function validateStateCookie(cookie: string | undefined, state: string, userId: string, secret: string): boolean {
	if (!cookie) return false;
	const [storedState, storedUser, signature, extra] = cookie.split('.');
	if (extra !== undefined || !storedState || !storedUser || !signature || storedState !== state) return false;

	const expectedSignature = createHmac('sha256', secret).update(`${storedState}.${storedUser}`).digest();
	const receivedSignature = Buffer.from(signature, 'base64url');
	if (receivedSignature.length !== expectedSignature.length || !timingSafeEqual(receivedSignature, expectedSignature)) return false;

	try {
		return Buffer.from(storedUser, 'base64url').toString() === userId;
	} catch {
		return false;
	}
}

async function connect(req: NextApiRequest, res: NextApiResponse): Promise<void> {
	if (req.method !== 'POST') {
		res.setHeader('Allow', 'POST');
		res.status(405).end();
		return;
	}
	if (!hasTrustedOrigin(req)) {
		res.status(403).json({ error: 'Request origin is not allowed.' });
		return;
	}
	const user = await getAdminUser(req, res);
	if (!user) return;

	const clientId = process.env['REDDIT_ID'];
	if (!clientId || !process.env['REDDIT_SECRET']) {
		res.status(503).json({ error: 'Reddit OAuth is not configured.' });
		return;
	}

	const redirect = getRedirectUri();
	const state = randomBytes(32).toString('hex');
	setStateCookie(res, getStateCookie(state, user.id, getOAuthSecret()), redirect);

	const authorizationUrl = new URL('https://www.reddit.com/api/v1/authorize');
	authorizationUrl.search = new URLSearchParams({
		client_id: clientId,
		response_type: 'code',
		state,
		redirect_uri: redirect.toString(),
		duration: 'permanent',
		scope: 'identity read history',
	}).toString();
	res.status(200).json({ url: authorizationUrl.toString() });
}

async function callback(req: NextApiRequest, res: NextApiResponse): Promise<void> {
	if (req.method !== 'GET') {
		res.setHeader('Allow', 'GET');
		res.status(405).end();
		return;
	}
	const redirect = getRedirectUri();
	const state = typeof req.query['state'] === 'string' ? req.query['state'] : '';
	const cookie = req.cookies[STATE_COOKIE];
	const user = await getAdminUser(req, res);
	if (!user) {
		clearStateCookie(res, redirect);
		return;
	}

	if (!/^[\da-f]{64}$/i.test(state) || !validateStateCookie(cookie, state, user.id, getOAuthSecret())) {
		clearStateCookie(res, redirect);
		res.status(400).json({ error: 'Invalid Reddit OAuth state. Start the connection flow again.' });
		return;
	}

	clearStateCookie(res, redirect);
	if (typeof req.query['error'] === 'string') {
		res.redirect(303, '/admin/reddit?error=authorization_denied');
		return;
	}
	const code = typeof req.query['code'] === 'string' ? req.query['code'] : '';
	if (!code) {
		res.status(400).json({ error: 'Reddit did not return an authorization code.' });
		return;
	}

	try {
		const clientId = process.env['REDDIT_ID'];
		const clientSecret = process.env['REDDIT_SECRET'];
		if (!clientId || !clientSecret) throw new Error('Reddit OAuth is not configured.');

		const tokenResponse = await fetch('https://www.reddit.com/api/v1/access_token', {
			method: 'POST',
			signal: AbortSignal.timeout(15_000),
			headers: {
				Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
				'Content-Type': 'application/x-www-form-urlencoded',
				'User-Agent': REDDIT_USER_AGENT,
			},
			body: new URLSearchParams({
				grant_type: 'authorization_code',
				code,
				redirect_uri: redirect.toString(),
			}),
		});
		if (!tokenResponse.ok) throw new Error(`Reddit token exchange failed with HTTP ${tokenResponse.status}.`);
		const tokenData: unknown = await tokenResponse.json();
		if (!isRedditTokenResponse(tokenData)) {
			throw new Error('Reddit did not return valid permanent OAuth tokens.');
		}

		const profileResponse = await fetch('https://oauth.reddit.com/api/v1/me', {
			signal: AbortSignal.timeout(15_000),
			headers: { Authorization: `Bearer ${tokenData.access_token}`, 'User-Agent': REDDIT_USER_AGENT },
		});
		if (!profileResponse.ok) throw new Error(`Reddit profile lookup failed with HTTP ${profileResponse.status}.`);
		const profileData: unknown = await profileResponse.json();
		if (!isRedditProfile(profileData)) throw new Error('Reddit returned an invalid account profile.');

		const secret = getOAuthSecret();
		const [accessToken, refreshToken] = await Promise.all([
			symmetricEncrypt({ key: secret, data: tokenData.access_token }),
			symmetricEncrypt({ key: secret, data: tokenData.refresh_token }),
		]);

		await prisma.$transaction(async transaction => {
			await transaction.account.deleteMany({ where: { providerId: 'reddit' } });
			await transaction.account.create({
				data: {
					id: randomUUID(),
					userId: user.id,
					providerId: 'reddit',
					accountId: profileData.id,
					accessToken,
					refreshToken,
					accessTokenExpiresAt: new Date(Date.now() + tokenData.expires_in * 1000),
					scope: tokenData.scope ?? 'identity read',
				},
			});
		});

		res.redirect(303, '/admin/reddit?connected=1');
	} catch (error) {
		console.error('[Reddit OAuth] Failed to link account:', error instanceof Error ? error.message : String(error));
		res.redirect(303, '/admin/reddit?error=authorization_failed');
	}
}

async function status(req: NextApiRequest, res: NextApiResponse): Promise<void> {
	if (req.method !== 'GET') {
		res.setHeader('Allow', 'GET');
		res.status(405).end();
		return;
	}
	if (!await getAdminUser(req, res)) return;

	const account = await prisma.account.findFirst({
		where: { providerId: 'reddit', user: { role: 'ADMIN' } },
		select: { accountId: true, updatedAt: true, user: { select: { email: true } } },
	});
	res.status(200).json({
		connected: Boolean(account),
		accountId: account?.accountId,
		linkedBy: account?.user.email,
		updatedAt: account?.updatedAt.toISOString(),
	});
}

async function disconnect(req: NextApiRequest, res: NextApiResponse): Promise<void> {
	if (req.method !== 'POST') {
		res.setHeader('Allow', 'POST');
		res.status(405).end();
		return;
	}
	if (!hasTrustedOrigin(req)) {
		res.status(403).json({ error: 'Request origin is not allowed.' });
		return;
	}
	if (!await getAdminUser(req, res)) return;
	await prisma.account.deleteMany({ where: { providerId: 'reddit' } });
	res.status(200).json({ success: true });
}

export default async function handler(req: NextApiRequest, res: NextApiResponse): Promise<void> {
	try {
		switch (req.query['action']) {
			case 'connect':
				return await connect(req, res);
			case 'callback':
				return await callback(req, res);
			case 'status':
				return await status(req, res);
			case 'disconnect':
				return await disconnect(req, res);
			default:
				res.status(404).json({ error: 'Not found.' });
		}
	} catch (error) {
		console.error('[Reddit admin] Request failed:', error instanceof Error ? error.message : String(error));
		if (!res.headersSent) res.status(500).json({ error: 'Reddit account operation failed.' });
	}
}
