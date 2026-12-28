import { Table } from '@egglord-discord-bot/components';
import { MySQLConnectionOptions } from '@/types';
import en from 'javascript-time-ago/locale/en';
import TimeAgo from 'javascript-time-ago';
import { UAParser } from 'ua-parser-js';
import { ReactNode } from 'react';

// Set relative time formatter to english
TimeAgo.addDefaultLocale(en);
const timeAgo = new TimeAgo('en-US');

export function nFormatter(num: number, digits: number) {
	const lookup = [
		{ value: 1, symbol: '' },
		{ value: 1e3, symbol: 'k' },
		{ value: 1e6, symbol: 'M' },
		{ value: 1e9, symbol: 'G' },
		{ value: 1e12, symbol: 'T' },
		{ value: 1e15, symbol: 'P' },
		{ value: 1e18, symbol: 'E' },
	];
	const rx = /\.0+$|(\.[0-9]*[1-9])0+$/;
	const item = lookup.slice().reverse().find((i) => num >= i.value);
	return item ? (num / item.value).toFixed(digits).replace(rx, '$1') + item.symbol : '0';
}

/**
  * Converts a byte value into a human-readable string using binary (base-1024) units.
  * @param {?number} bytes - The number of bytes to format.
  * @returns {string} A human-readable file size string. Returns `"0 Bytes"` if the value is `0` or `undefined`.
*/
export function formatBytes(bytes?: number): string {
	if (bytes == 0 || bytes == undefined) return '0 Bytes';
	const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'],
		i = Math.floor(Math.log(bytes) / Math.log(1024));

	return `${parseFloat((bytes / Math.pow(1024, i)).toFixed(2))} ${sizes[i]}`;
}

export function getStatusColour(code: number) {
	switch (code) {
		case 200:
		case 304:
			return 'green';
		case 401:
		case 404:
		case 412:
		case 429:
			return 'orange';
		default:
			return 'red';
	}
}

/**
  * Generates placeholder table rows for use while table data is loading.
  *
  * Each generated row contains animated skeleton cells to provide a visual
  * loading state until the actual data is available.
  *
  * @param {number} rows - The number of placeholder rows to generate.
  * @param {number} columns - The number of placeholder columns per row.
  * @returns {ReactNode[]} An array of React elements representing skeleton table rows.
*/
export function generatePlaceholderTable(rows: number, columns: number): ReactNode[] {
	return Array.from({ length: rows }, (_, i) => i).map((_, index) => (
		<Table.Row key={index}>
			{Array.from({ length: columns }, (__, i) => i).map((__) => (
				<Table.Cell className="animate-pulse" key={__}>
					<span className="block w-full h-4 bg-gray-300 rounded"></span>
				</Table.Cell>
			))}
		</Table.Row>
	));
}

export function convertMiliseconds(miliseconds: number) {
	const	total_seconds = Math.floor(miliseconds);
	const	total_minutes = Math.floor(total_seconds / 60);
	const	total_hours = Math.floor(total_minutes / 60);
	const	days = Math.floor(total_hours / 24);

	const	seconds = total_seconds % 60;
	const	minutes = total_minutes % 60;
	const	hours = total_hours % 24;

	let formatText = '';
	if (days > 0) formatText = formatText.concat(`${days} days `);
	if (hours > 0) formatText = formatText.concat(`${hours} hours `);
	if (minutes > 0) formatText = formatText.concat(`${minutes} minutes `);
	if (days <= 1 && hours <= 1) formatText = formatText.concat(`${seconds} seconds`);

	return formatText;
};

/**
 * Parses a MySQL connection string into its components.
 * @param {string} connectionString mysql://username:password@host:port/database
 * @returns {MySQLConnectionOptions} An object containing the parsed components.
 */
export function parseMySQLConnectionString(connectionString: string): MySQLConnectionOptions {
	const regex = /^mysql:\/\/([^:]+):([^/]+)@([^/:]+):(\d+)\/(.+)$/;
	const match = connectionString.match(regex);
	if (!match) throw new Error('Invalid MySQL connection string format');

	// Destructure the matched query and ensure nothing is missing
	const [, username, password, host, port, database] = match;
	if (!username || !password || !host || !port || !database) throw new Error('Invalid MySQL connection string format');

	return { username, password, host, database, port: parseInt(port, 10) };
}

/**
	* Sanitizes an object by converting BigInt values to Numbers.
	* @param {unknown} obj The object to sanitize.
	* @returns {unknown} The sanitized object.
*/
export function sanitiseObject(obj: unknown): unknown {
	return JSON.parse(JSON.stringify(obj, (_, value) =>
		typeof value === 'bigint' ? value.toString() : value,
	));
}

/**
  * Parses a user agent string into a human-readable browser and operating system description.
  * @param {string | null} userAgent - The user agent string to parse.
  * @returns {string} A formatted string in the form `"Browser Version on Operating System Version"`, or an empty string if no user agent is provided.
*/
export function parseUserAgent(userAgent?: string | null): string {
	if (userAgent == null) return '';
	const parser = new UAParser(userAgent);
	const browser = parser.getBrowser();
	const os = parser.getOS();

	return `${browser.name} ${browser.version} on ${os.name} ${os.version}`;
}

/**
  * Formats a date or timestamp as a human-readable relative time string.
  *
  * Examples:
  * - "just now"
  * - "5 minutes ago"
  * - "2 hours ago"
  * - "in 3 days"
  *
  * Returns `"N/A"` if the provided value is `null`, `undefined`, or an invalid
  * numeric timestamp (`NaN`).
  *
  * @param {Date | number} value - The date or Unix timestamp (in milliseconds) to format.
  * @returns {string} A localized relative time string, or `"N/A"` if the input is invalid.
*/
export function formatRelativeTime(value: Date): string {
	if ((typeof value == 'number' && isNaN(value)) || value == null) return 'N/A';
	return timeAgo.format(new Date().getTime() - (new Date().getTime() - value.getTime()));
}

/**
	* Retrieves the client's IP address from the request headers or socket.
	* @param {Request | undefined} req The incoming request object.
	* @returns {string} The client's IP address.
*/
export function getIP(req: Request | undefined): string {
	if (req == undefined) return '';

	const ipRegex = /^((\d|[1-9]\d|1\d{2}|2[0-4]\d|25[0-5])(\.(?!$)|$)){4}$|^(([\da-fA-F]{1,4}:){7}[\da-fA-F]{1,4}|::(?:ffff:(\d|[1-9]\d|1\d{2}|2[0-4]\d|25[0-5])(\.\d{1,3}){3})?)$/;

	// Regular expression to validate IPv4 and IPv6 addresses
	const normalizeIP = (ip: string): string => {
		if (ip.startsWith('::ffff:')) return ip.substring(7);
		if (ip.startsWith('[') && ip.endsWith(']')) return ip.slice(1, -1);
		return ip;
	};

	if (req.headers) {
		const ipHeaderNames = ['x-client-ip', 'cf-connecting-ip', 'fastly-client-ip', 'true-client-ip', 'x-real-ip', 'x-cluster-client-ip', 'x-forwarded-for', 'forwarded-for', 'forwarded'];

		for (const headerName of ipHeaderNames) {
			const rawHeaderValue = req.headers.get(headerName);

			const headerValue = rawHeaderValue ?? undefined;
			if (!headerValue) continue;

			const ipAddress = headerValue.split(',')[0]?.trim();
			if (!ipAddress) continue;

			if (ipRegex.test(ipAddress)) return normalizeIP(ipAddress);
		}
	}

	return '';
}