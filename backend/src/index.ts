import { addSession, getSession } from './middleware';
import { Utils, Error as APIError } from './utils';
import RateLimiter from './middleware/RateLimiter';
import type { CustomResponse } from './types';
import swaggerJsdoc from 'swagger-jsdoc';
import { createServer } from 'node:http';
import compression from 'compression';
import Client from './helpers/Client';
import onFinished from 'on-finished';
import { Server } from 'socket.io';
import express from 'express';
import { join } from 'path';
import cors from 'cors';
import fs from 'fs';
const app = express();

// Checks if the file module is an express router function or not
function isRouteModule(value: unknown): value is { default: (client: Client) => Promise<express.Router> } {
	if (typeof value !== 'object' || value === null || !('default' in value)) return false;
	return typeof (value as Record<string, unknown>)['default'] === 'function';
}

const server = createServer(app);
const io = new Server(server, {
	cors: {
		origin: process.env['FRONTEND_URL']!,
		methods: ['GET', 'POST'],
	},
});

const start = new Date();
(async () => {
	const client = new Client(io);
	const RateLimiterHandler = new RateLimiter(client);
	const endpoints = Utils.generateRoutes(join(__dirname, './', 'routes')).filter(e => e.route !== '/index');
	const openapiSpecification = swaggerJsdoc({
		failOnErrors: true,
		definition: {
			openapi: '3.0.0',
			info: {
				title: 'Hello World',
				version: '1.0.0',
			},
		},
		apis: ['./src/routes/api/*.ts'],
	});
	fs.writeFileSync(`${process.cwd()}/src/assets/JSON/endpoints.json`, JSON.stringify(openapiSpecification), 'utf8');

	try {
		await client.endpoints.checkEndpointData(client);
	} catch (err) {
		client.logger.error(err);
		process.exit(0);
	}

	// The web server
	app
		.disable('x-powered-by')
		.set('trust proxy', true)
		.use(cors({
			origin: process.env['FRONTEND_URL'],
			methods: ['GET', 'POST'],
		}))
		.use(express.json())
		.use(compression())
		.use(async (req, res, next) => {
			const newReq = await addSession(client, req);
			const newRes = res as CustomResponse;

			// Add time to request
			newReq._startTime = new Date().getTime();
			newReq._endTime = 0;

			// Add time to response
			newRes._startTime = new Date().getTime();
			newRes._endTime = 0;

			onFinished(res, async () => {
				await client.logger.connection(newReq, newRes);
			});

			// Display actually response
			next();
		})
		.use(RateLimiterHandler.checkRateLimit.bind(RateLimiterHandler) as express.RequestHandler);

	// Dynamically load all endpoints
	for (const endpoint of endpoints) {
		const routeModule: unknown = await import(endpoint.path);
		if (!isRouteModule(routeModule)) throw new Error(`Invalid route module: ${endpoint.path}`);
		app.use(endpoint.route, await routeModule.default(client));
	}

	// Handle socket.io connections
	io.on('connection', async (socket) => {
		const session = await getSession(client, socket.handshake.headers);
		if (session == null) {
			client.logger.error('Invalid session for socket connection');
			socket.disconnect();
			return;
		}

		// Handle latency checks
		socket.on('latency', () => socket.emit('latency'));

		client.logger.log(`Socket connected: ${session.user.name} (${session.user.id})`);
		socket.join(session.user.id);
	});

	// Run the server on port
	app.use((_req, res) => APIError.MissingEndpoint(res));
	server.listen(client.config['PORT'], () => client.logger.ready(`Started on PORT: ${client.config['PORT']}`));

	// Log system online
	await client.AuditLogManager.create({
		eventName: 'SYSTEM_ONLINE',
		resourceType: 'SYSTEM',
		success: true,
		message: `System started in ${new Date().getTime() - start.getTime()}ms.`,
	});
})();