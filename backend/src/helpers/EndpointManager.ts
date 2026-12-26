import { ExtendedEndpoint } from '@/types/accessors/Endpoint';
import EndpointData from '@/assets/JSON/endpoints.json';
import EndpointAccessor from '@/accessors/Endpoint';
import { SwaggerJsdocType } from '@/types';
import type { Router }from 'express';
import type Client from './Client';
import { Utils } from '@/utils';
import { join } from 'path';

type RouteModule = {
	default: (client: Client) => Router | Promise<Router>
};

export default class EndpointManager extends EndpointAccessor {

	/**
		* Create an endpoint data
		* @returns The new endpoint data
	*/
	async fetchEndpointData(includeHistory?: boolean): Promise<ExtendedEndpoint[]> {
		const endpoints = await this.fetchAll(includeHistory);
		const endpointsWithData = endpoints.map(e => {
			const definition = (EndpointData as unknown as SwaggerJsdocType).paths[e.path];
			const queryParameters = (definition?.get?.parameters ?? [])
				.filter(parameter => parameter.type !== 'file');
			const uploadParameters = queryParameters
				.filter(parameter => /^image\d+$/.test(parameter.name) || (e.path === '/api/nsfw/check' && parameter.name === 'url'))
				.map(parameter => ({
					name: parameter.name === 'url' ? 'file' : parameter.name.replace(/^image/, 'file'),
					description: parameter.name === 'url' ? 'Upload an image file to check.' : `Upload an image for ${parameter.name}.`,
					required: false,
					type: 'file' as const,
				}));

			return {
				...e,
				parameters: [...queryParameters, ...uploadParameters],
				description: definition?.get?.description ?? definition?.post?.description ?? '',
			};
		});
		for (const endpoint of endpoints) this.cache.set(endpoint.path, endpoint);
		return endpointsWithData;
	}

	/**
		* Check to see if endpoints have changed
		* @param {Client} client The client for interacting with database
	*/
	async checkEndpointData(client: Client) {
		const endpointsBasedOnFiles = Utils.generateRoutes(join(__dirname, '../', 'routes')).filter(e => e.route !== '/index');
		const fileData = await Promise.all(endpointsBasedOnFiles.map(e => import(`${e.path}`) as Promise<RouteModule>));
		const funFunctions = await Promise.all(fileData.map(e => e.default(client)));
		const files = funFunctions
			.flatMap((router: Router, index) => {
				const paths = router.stack.flatMap((layer: { route?: { path?: string | string[] } }) => {
					const path = layer.route?.path;
					return path ? Array.isArray(path) ? path : [path] : [];
				});

				return [...new Set(paths)]
					.filter(path => path !== '/')
					.map(path => `${endpointsBasedOnFiles[index]!.route}/${path.replace(/^\//, '')}`);
			}).flat();

		// Make sure if they are on the database update it
		const endpoints = await this.fetchAll();
		for (const newEndpoint of files) {
			if (!endpoints.find(endpoint => endpoint.path === newEndpoint)?.isValid) {
				await this.create({ path: newEndpoint, isValid: true });
			}
		}
	}
}
