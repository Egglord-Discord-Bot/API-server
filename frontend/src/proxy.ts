import { NextRequest, NextResponse } from 'next/server';
import { getCookieCache } from 'better-auth/cookies';

export async function proxy(request: NextRequest) {
	try {
		const session = await getCookieCache(request, {
			cookiePrefix: process.env.NEXT_PUBLIC_COMPANY_NAME.trim().replace(/\s+/g, '-'),
			isSecure: process.env.BETTER_AUTH_URL?.startsWith('https://') ?? process.env.NODE_ENV === 'production',
			secret: process.env.BETTER_AUTH_SECRET,
			strategy: 'jwe',
		});
		if (!session) return NextResponse.redirect(new URL('/', request.url));

		// Extract user
		const user = session.user;
		const pathname = request.nextUrl.pathname;

		// Admin routes require an admin user
		if (pathname.startsWith('/admin') && user['role'] !== 'ADMIN') return NextResponse.redirect(new URL('/', request.url));

		// Files routes require an authenticated user
		if (pathname.startsWith('/files') && !user) return NextResponse.redirect(new URL('/', request.url));

		return NextResponse.next();
	} catch (error) {
		console.error('Proxy authentication error:', error);

		return NextResponse.redirect(new URL('/', request.url));
	}
}

export const config = { matcher: ['/admin/:path*', '/settings'] };
