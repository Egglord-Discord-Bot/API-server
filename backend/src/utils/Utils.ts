import type { HTTPStripped, MySQLConnectionOptions } from '@/types';
import { skip } from '@prisma/client/runtime/client';
import { readdirSync, statSync } from 'fs';
import { join, parse, sep } from 'path';
import CONSTANTS from './CONSTANTS';
import axios from 'axios';

interface FileOptions {
	path: string,
	route: string,
}

export default class Utils {
	/**
		* Get all files in a directory (including sub-directories)
		* @param {string} directory The response to the requestee
		* @returns An array of file paths
	*/
	public static generateRoutes(directory: string) {
		const seperator = '/';
		const results: FileOptions[] = [];
		for (const path of this.searchDirectory(directory)) {
			const { dir, name } = parse(path);
			const basePath = directory.split(sep).pop() as string;
			const dirIndex = dir.indexOf(basePath);
			const directoryRoute = dir.slice(dirIndex).split(sep).join(seperator).toString().replace(basePath, !basePath.startsWith(seperator) ? '' : seperator);
			results.push({ path, route: `${this.validateDynamicRoute(directoryRoute)}${this.validateDynamicRoute(name, true)}` });
		}
		return results;
	}

	/**
		* Create the full path
		* @param {string} context The name of the file or directory
		* @param {boolean} isFile Whether or not the context if a file or not
		* @returns An array of file paths
	*/
	private static validateDynamicRoute(context: string, isFile = false) {
		const seperator = '/';
		const dynamicRouteValidator = /(?<=\[).+?(?=\])/gi;
		const validate = (dynamicRouteValidator.exec(context));
		if(!validate) return isFile ? `${seperator}${context}` : context;
		return context.replace(`[${validate[0]}]`, isFile ? `${seperator}:${validate[0]}` : `:${validate[0]}`);
	}

	/**
		* Get the entries from a directory and check if they are more files or another directory
		* @param {string} directory The name of the directory
		* @param {Array<string>} files The files for saving context
		* @returns An array of file paths
	*/
	public static searchDirectory(directory: string, files: string[] = []) {
		for(const file of readdirSync(directory)) {
			const path = join(directory, file);
			const is = statSync(path);
			if (is.isFile()) files.push(path);
			if (is.isDirectory()) files = files.concat(this.searchDirectory(path));
		}
		return files;
	}

	/**
		* Generate a random integer
		* @param {string} num1 The name of the directory
		* @returns A number
	*/
	public static randomInteger = (num1: number, num2 = 1) => Math.floor(Math.random() * num1) + num2;

	/**
 * Parses a MySQL connection string into its components.
 * @param {string | undefined} connectionString mysql://username:password@host:port/database
 * @returns {MySQLConnectionOptions} An object containing the parsed components.
 */
	public static parseMySQLConnectionString(connectionString: string | undefined): MySQLConnectionOptions {
		if (!connectionString) throw new Error('DATABASE_URL is not defined.');

		const regex = /^mysql:\/\/([^:]+):([^/]+)@([^/:]+):(\d+)\/(.+)$/;
		const match = connectionString.match(regex);
		if (!match) throw new Error('Invalid MySQL connection string format');

		// Destructure the matched query and ensure nothing is missing
		const [, username, password, host, port, database] = match;
		if (!username || !password || !host || !port || !database) throw new Error('Invalid MySQL connection string format');

		return { username, password, host, database, port: parseInt(port, 10) };
	}

	/**
		* Retrieves the client's IP address from the request headers or socket.
		* @param {HTTPStripped} req The incoming request object.
		* @returns {string} The client's IP address.
	*/
	public static getIP(req: HTTPStripped): string {
		// Regular expression to validate IPv4 and IPv6 addresses
		const normalizeIP = (ip: string): string => {
			if (ip.startsWith('::ffff:')) return ip.substring(7);
			if (ip.startsWith('[') && ip.endsWith(']')) return ip.slice(1, -1);
			return ip;
		};

		if (req.headers) {
			const ipHeaderNames = ['x-client-ip', 'cf-connecting-ip', 'fastly-client-ip', 'true-client-ip', 'x-real-ip', 'x-cluster-client-ip', 'x-forwarded-for', 'forwarded-for', 'forwarded'];

			for (const headerName of ipHeaderNames) {
				const rawHeaderValue = req.headers[headerName];

				const headerValue = typeof rawHeaderValue === 'string' ? rawHeaderValue : Array.isArray(rawHeaderValue) ? rawHeaderValue[0] : undefined;
				if (!headerValue) continue;

				const ipAddress = headerValue.split(',')[0]?.trim();
				if (!ipAddress) continue;

				if (CONSTANTS.ipRegex.test(ipAddress)) {
					return normalizeIP(ipAddress);
				}
			}
		}

		// Remote address fallback
		const remote = req.socket?.remoteAddress;
		if (remote && CONSTANTS.ipRegex.test(remote)) return normalizeIP(remote);
		return normalizeIP(`${req.ip}`);
	}

	public static getNpmPackageName(value: string): string {
		if (!value.startsWith('http://') && !value.startsWith('https://')) return value;

		try {
			const url = new URL(value);
			if (url.protocol !== 'https:' || !['npmjs.com', 'www.npmjs.com'].includes(url.hostname)) return value;

			const segments = url.pathname.split('/').filter(Boolean);
			if (segments[0] !== 'package' || segments.length < 2 || segments.length > 3) return value;

			return segments.slice(1).map(segment => decodeURIComponent(segment)).join('/');
		} catch {
			return value;
		}
	}

	/**
		* Sanitizes an object by converting BigInt values to Numbers.
		* @param {unknown} obj The object to sanitize.
		* @returns {unknown} The sanitized object.
	*/
	public static sanitiseObject(obj: unknown): unknown {
		return JSON.parse(JSON.stringify(obj, (_, value: unknown) =>
			typeof value === 'bigint' ? value.toString() : value,
		));
	}

	public static skipUndefined = <T>(value: T | undefined): T | typeof skip => value === undefined ? skip : value;

	public static async fetchImageBufferFromURL(parsedURL: string) {
	// Only allow HTTPS
		const url = new URL(parsedURL);
		if (url.protocol !== 'https:') throw 'Invalid image URL protocol.';

		// Fetch image buffer
		const response = await axios.get<ArrayBuffer>(url.href, {
			responseType: 'arraybuffer',
			timeout: 10_000,
			maxContentLength: CONSTANTS.MAX_IMAGE_SIZE,
			maxBodyLength: CONSTANTS.MAX_IMAGE_SIZE,
			maxRedirects: 0,
			validateStatus: status => status === 200,
			headers: {
				'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36',
			},
		});

		// Validate the response MIME type.
		const rawContentType: unknown = response.headers['content-type'];
		const contentType = typeof rawContentType === 'string' ? rawContentType.split(';')[0]?.trim().toLowerCase() : undefined;
		if (!contentType || !CONSTANTS.ALLOWED_CONTENT_TYPES.includes(contentType)) throw 'Unsupported image format.';

		// Validate image buffer size
		const imageBuffer = Buffer.from(response.data);
		if (imageBuffer.length > CONSTANTS.MAX_IMAGE_SIZE) throw 'Image exceeds maximum permitted size.';

		return imageBuffer;
	}
}
