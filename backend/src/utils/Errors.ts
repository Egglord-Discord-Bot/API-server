import type { Response } from 'express';
import CONSTANTS from './CONSTANTS';

export default class APIError {
	/**
		* Tell the requestee an error occured.
		* @param {Response} res The response to the requestee
		* @param {string} errMsg The error message
	*/
	public static GenericError(res: Response, errMsg: string) {
		res
			.status(500)
			.json({ error: `${errMsg} If this error keeps occurring, please contact support.`, code: 'GENERIC' });
	}

	/**
		* Tell the requestee they do not have permission to access the endpoint.
		* @param {Response} res The response to the requestee
	*/
	public static InvalidSession(res: Response) {
		res
			.status(403)
			.json({ error: CONSTANTS.ERRORS.INVALID_SESSION, code: 'INVALID_SESSION' });
	}

	/**
		* Tell the requestee they do not have permission to access the endpoint.
		* @param {Response} res The response to the requestee
	*/
	public static InvalidAccess(res: Response) {
		res
			.status(401)
			.json({ error: CONSTANTS.ERRORS.INVALID_ACCESS, code: 'INVALID_ACCESS' });
	}

	/**
		* Tell the requestee the requested data doesn't exists
		* @param {Response} res The response to the requestee
	*/
	public static MissingEndpoint(res: Response) {
		res
			.status(404)
			.json({ error: CONSTANTS.ERRORS.MISSING_RESOURCE, code: 'MISSING_RESOURCE' });
	}

	/**
		* Tell the requestee their query is invalid
		* @param {Response} res The response to the requestee
		* @param {$ZodIssue[]} errors The error message
	*/
	public static IncorrectQuery(res: Response, errors: {message: string}[]) {
		const issue = errors.at(0);
		if (!issue) return res.status(412).json({ error: 'Unknown validation error.', code: 'INCORRECT_QUERY' });

		return res.status(412).json({ error: issue.message, code: 'INCORRECT_QUERY' });
	}

	/**
	  * Tell the requestee they are being rate limited
	  * @param {Response} res The response to the requestee
	*/
	public static RateLimited(res: Response, retryAfter?: number, global?: boolean) {
		res
			.status(429)
			.json({
				error: CONSTANTS.ERRORS.RATELIMITED,
				code: 'RATELIMITED',
				...(retryAfter !== undefined ? { retry_after: retryAfter } : {}),
				...(global !== undefined ? { global } : {}),
			});
	}

	/**
		* Tell the requestee the endpoint is currently disabled.
		* @param {Response} res The response to the requestee
		* @returns Response
	*/
	public static DisabledEndpoint(res: Response) {
		return res
			.status(423)
			.json({ error: CONSTANTS.ERRORS.BLOCKED_ENDPOINT, code: 'BLOCKED_ENDPOINT' });
	}

	/**
		* Tell the requestee the requested data doesn't exists
		* @param {Response} res The response to the requestee
	*/
	public static MissingResource(res: Response) {
		res
			.status(404)
			.json({ error: CONSTANTS.ERRORS.MISSING_RESOURCE, code: 'MISSING_RESOURCE' });
	}
}