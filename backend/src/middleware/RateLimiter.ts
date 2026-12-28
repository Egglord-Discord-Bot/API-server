import type { CustomRequest, CustomResponse } from '@/types';
import type { HTTPMethod } from '@/types/generated/enums';
import type { NextFunction } from 'express';
import { Error, Utils } from '@/utils';
import onFinished from 'on-finished';
import { Client } from '@/helpers';

export default class RateLimit {
	client: Client;
	private requestWindows = new Map<string, { timestamps: number[], windowMs: number }>();
	private nextCleanupAt = 0;
	private globalRatelimits: {
		USER: number,
		PREMIUM: number
	};
	private shouldAdminIgnoreLimits: boolean;

	constructor(client: Client) {
		this.client = client;
		this.globalRatelimits = {
			USER: 90,
			PREMIUM: 180,
		};
		this.shouldAdminIgnoreLimits = false;
	}

	/**
	  * Checks endpoint access and request limits before dispatching a request.
	  * Request history is registered before any checks so rejected requests are tracked too.
	  * @param req The incoming request.
	  * @param res The outgoing response.
	  * @param next Express handler for continuing the request.
	  * @returns A promise that resolves after the request is continued or rejected.
	*/
	async checkRateLimit(req: CustomRequest, res: CustomResponse, next: NextFunction) {
		if (req.originalUrl.split('?')[0]!.startsWith('/socket.io/')) return next();
		this._saveRequest(req, res);

		// Get user
		const user = await this._getUser(req);
		if (user == null) return Error.InvalidAccess(res);

		// Get endpoint
		const endpointUrl = req.originalUrl.split('?')[0]!;
		const endpoint = await this.client.endpoints.fetchByPath(endpointUrl);
		if (endpoint == null) return Error.MissingEndpoint(res);

		// Might be a session endpoint which we can ignore
		if (endpoint.path.startsWith('/api/admin') || endpoint.path.startsWith('/api/session')) return next();

		// Check if endpoint is blocked
		if (endpoint.isBlocked) return Error.DisabledEndpoint(res);

		// Check if endpoint is premium only or not
		if (endpoint.isPremiumOnly && user?.['role'] !== 'PREMIUM') return Error.InvalidAccess(res);

		// Check if user is exempt from ratelimits
		const isAdminExempt = this.shouldAdminIgnoreLimits && user?.role === 'ADMIN';
		if (!isAdminExempt) {
			const identity = user?.id ?? Utils.getIP(req);
			const now = Date.now();
			const endpointKey = `endpoint:${identity}:${endpoint.path}`;
			const globalKey = `global:${identity}`;
			const globalLimit = user?.role === 'PREMIUM' ? this.globalRatelimits.PREMIUM : this.globalRatelimits.USER;

			this._cleanupRequestWindows(now);
			if (!this._isWithinLimit(endpointKey, endpoint.maxRequests, endpoint.maxRequestsPer, now) || !this._isWithinLimit(globalKey, globalLimit, 60_000, now)) {
				await this.client.AuditLogManager.create({
					eventName: 'RATE_LIMIT_ABUSE',
					resourceType: 'USER',
					resourceId: identity,
					ip: Utils.getIP(req),
					userAgent: req.headers['user-agent'] || '',
					success: true,
					message: 'Rate limit abuse detected.',
				});

				return Error.RateLimited(res);
			}

			this._recordRequest(endpointKey, endpoint.maxRequestsPer, now);
			this._recordRequest(globalKey, 60_000, now);
		}

		return next();
	}

	/**
	  * Determines whether the request window has capacity for another request.
	  * @param key The client and limit identifier.
	  * @param maxRequests The maximum number of requests allowed in the window.
	  * @param windowMs The window duration in milliseconds.
	  * @param now The current time in milliseconds.
	  * @returns Whether another request is allowed.
	*/
	private _isWithinLimit(key: string, maxRequests: number, windowMs: number, now: number) {
		const window = this.requestWindows.get(key);
		if (window == null) return maxRequests > 0;

		while (window.timestamps[0] != null && window.timestamps[0] <= now - windowMs) window.timestamps.shift();
		return window.timestamps.length < maxRequests;
	}

	/** Records an accepted request in its sliding window. */
	private _recordRequest(key: string, windowMs: number, now: number) {
		const window = this.requestWindows.get(key);
		if (window == null) {
			this.requestWindows.set(key, { timestamps: [now], windowMs });
			return;
		}

		window.windowMs = windowMs;
		window.timestamps.push(now);
	}

	/** Removes expired request windows periodically to bound retained state. */
	private _cleanupRequestWindows(now: number) {
		if (now < this.nextCleanupAt) return;
		this.nextCleanupAt = now + 60_000;

		for (const [key, window] of this.requestWindows) {
			while (window.timestamps[0] != null && window.timestamps[0] <= now - window.windowMs) window.timestamps.shift();
			if (window.timestamps.length === 0) this.requestWindows.delete(key);
		}
	}

	/**
	  * Saves request history after the request and response have finished.
	  * @param req The incoming request.
	  * @param res The outgoing response.
	  * @returns A promise that resolves after history tracking is registered.
	*/
	private async _saveRequest(req: CustomRequest, res: CustomResponse) {
		onFinished(req, () => {
			req._endTime = new Date().getTime();
			onFinished(res, async () => {
				res._endTime = new Date().getTime();

				// Get additional information
				const status = res.statusCode;

				// How long did it take for the page to load
				let response_time = 0;
				if (res._endTime && req._endTime) response_time = (res._endTime + req._endTime) - (res._startTime + req._startTime);

				// Save to users' history
				await this.client.history.create({
					userId: req.session?.userId,
					endpointPath: req.originalUrl.split('?')[0]!,
					statusCode: status,
					responseTime: response_time,
					method: req.method as HTTPMethod,
					ip: Utils.getIP(req),
					agent: req.headers['user-agent'] ?? '',
				});
			});
		});
	}

	/**
	  * Fetches the user making the request, if authenticated by session or API key.
	  * @param req The incoming request.
	  * @returns The authenticated user, or null for an anonymous request.
	*/
	private async _getUser(req: CustomRequest) {
		// Check if they are connecting via session
		if (req.session == null) {
			// Check if they are using API token
			const token = req.headers.authorization;
			if (token == null) return null;

			const user = await this.client.users.fetchByAPIKey(token);
			return user;
		} else {
			return req.session.user;
		}
	}
}
