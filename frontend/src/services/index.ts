import APISession from './session';
import APIAdmin from './admin';

export default class API {
	public static ADMIN: APIAdmin = new APIAdmin();
	public static SESSION: APISession = new APISession();

	/**
	  * Fetches data from the API with error handling and JSON parsing.
	  * @param url The URL to fetch data from.
	  * @param options Optional fetch options, including cache settings.
	  * @returns {T}
	*/
	static async fetch<T>(url: string, options?: RequestInit & { cache?: RequestCache }): Promise<T> {
		let res: Response;

		const headers = new Headers({ 'Content-Type': 'application/json' });
		if (options?.headers) {
			const customHeaders = new Headers(options.headers);

			customHeaders.forEach((value, key) => {
				headers.set(key, value);
			});
		}
		try {
			res = await fetch(url, {
				headers,
				...options,
				credentials: 'include',
				next: { revalidate: 60 },
			});
			if (res.status >= 500) throw '';

		} catch {
			throw new APIError('The service is temporarily unavailable.', 503);
		}

		const text = await res.text();
		let data: any;
		try {
			data = text ? JSON.parse(text) : {};
		} catch {
			throw new APIError('The server returned an invalid response.', res.status);
		}

		if (!res.ok) throw new APIError(data?.error ?? 'Unknown error', res.status);
		return data as T;
	}
}

export class APIError extends Error {
	public readonly status: number;

	constructor(message: string, status: number) {
		super(message);

		this.name = 'APIError';
		this.status = status;

		Object.setPrototypeOf(this, new.target.prototype);
	}
}