const ipRegex = /^((\d|[1-9]\d|1\d{2}|2[0-4]\d|25[0-5])(\.(?!$)|$)){4}$|^(([\da-fA-F]{1,4}:){7}[\da-fA-F]{1,4}|::(?:ffff:(\d|[1-9]\d|1\d{2}|2[0-4]\d|25[0-5])(\.\d{1,3}){3})?)$/;

const ERRORS = {
	INVALID_SESSION: 'Session is invalid, please try logout and sign in again.',
	INVALID_ACCESS: 'You do not have permission to access this resource.',
	MISSING_RESOURCE: 'The resource you have requested has not been found.',
	RATELIMITED: 'Too many requests. Please wait a second and try again.',
	BLOCKED_ENDPOINT: 'This endpoint is currently disabled.',
};

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_CONTENT_TYPES = [
	'image/bmp',
	'image/jpeg',
	'image/png',
	'image/gif',
];

export default {
	ipRegex, ERRORS, MAX_IMAGE_SIZE, ALLOWED_CONTENT_TYPES,
};