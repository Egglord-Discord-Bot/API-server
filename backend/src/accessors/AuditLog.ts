import type { FullAuditLogListener, CreateAuditLogEntryParams, FetchAuditLogsParams, AddAuditLogListenerParams, UpdateAuditLogListenerParams } from '@/types/accessors/AuditLogs';
import { AuditLog, AuditLogListener, AuditLogNames, AuditLogResourceType } from '@/types/generated/client';
import { skip } from '@/types/generated/internal/prismaNamespace';
import { AsnResponse, CityResponse, Reader } from 'mmdb-lib';
import type Client from '@/helpers/Client';
import { UAParser } from 'ua-parser-js';
import { readFileSync } from 'fs';
import { Utils } from '@/utils';
import client from '.';

// Initialize GeoIP readers
const db = readFileSync('./src/assets/GeoLite2-City.mmdb');
const db2 = readFileSync('./src/assets/GeoLite2-ASN.mmdb');
const cityReader = new Reader<CityResponse>(db);
const asnReader = new Reader<AsnResponse>(db2);

export default class AuditLogAccessor {
	listeners: Map<string, FullAuditLogListener>;
	gclient: Client;

	constructor(gclient: Client) {
		this.listeners = new Map();
		this.gclient = gclient;

		// Fetch all listeners on load
		this.fetchAllListeners();
	}

	/**
	  * Create an audit log and send to listeners (if set up)
	  * @param {CreateAuditLogEntryParams} params The audit log data.
		* @returns {AuditLog} The audit log.
	*/
	async create(params: CreateAuditLogEntryParams): Promise<AuditLog> {
		const ip = params.ip ? this.parseIP(params.ip) : undefined;
		const userAgent = params.userAgent ? this.parseUserAgent(params.userAgent) : undefined;
		const displayName = params.eventName.split('_').join(' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());

		const log = await client.auditLog.create({
			data: {
				event: {
					connectOrCreate: {
						where: {
							name: params.eventName,
						},
						create: {
							name: params.eventName,
							resourceType: params.resourceType,
							displayName: displayName,
						},
					},
				},
				message: Utils.skipUndefined(params.message),
				success: params.success,
				resourceId: Utils.skipUndefined(params.resourceId),
				user: params.userId ? {
					connect: {
						id: params.userId,
					},
				} : skip,
				ipCon: params.ip ? {
					connectOrCreate: {
						where: {
							ip: params.ip,
						},
						create: {
							...ip, ip: params.ip,
						},
					},
				} : skip,
				userAgentCon: params.userAgent ? {
					connectOrCreate: {
						where: {
							agent: params.userAgent,
						},
						create: {
							...userAgent, agent: params.userAgent,
						},
					},
				} : skip,
			},
			include: {
				user: true,
				event: true,
			},
		});

		// Notify listeners
		const listeners = this.listeners.size == 0 ? await this.fetchAllListeners() : this.listeners;
		const interestedListeners = [...listeners.values()].filter(l => l.events.some(e => e.eventId === params.eventName) && l.enabled);
		for (const listener of interestedListeners) {
			if (listener.type === 'WEBHOOK' && listener.targetUrl) this.gclient.sendWebhook(listener, log);
			if (listener.type == 'NOTIFICATION') this.gclient.sendNotification(listener, log);
		}

		return log;
	}

	/**
	  * Fetch a list of audit logs
	  * @param {FetchAuditLogsParams} data The filter data
		* @returns {{logs: AuditLog[], total: number}} The list of logs and a total
	*/
	async fetchAll(data: FetchAuditLogsParams): Promise<{logs: AuditLog[], total: number}> {
		const [logs, total] = await Promise.all([
			client.auditLog.findMany({
				where: {
					userId: Utils.skipUndefined(data.userId),
					eventId: Utils.skipUndefined(data.eventName),
				},
				orderBy: {
					createdAt: data.sortOrder ?? 'desc',
				},
				take: 20,
				skip: data.page ? data.page * 20 : 0,
			}),
			client.auditLog.count({
				where: {
					userId: Utils.skipUndefined(data.userId),
					eventId: Utils.skipUndefined(data.eventName),
				},
			}),
		]);

		return { logs, total };
	}

	/**
	  * Fetch all event names
		* @returns {AuditLogNames[]} The list of event names
	*/
	async fetchAllEvents(): Promise<AuditLogNames[]> {
		return client.auditLogNames.findMany();
	}

	/**
	  * Fetch total audit logs
		* @returns {number} The total number of audit logs
	*/
	async fetchTotal(): Promise<number> {
		return client.auditLog.count();
	}

	/**
	  * Fetch total logs with a certain resource type
	*/
	async fetchCountByResourceType() {
		const rows = await client.$queryRaw<{ resourceType: AuditLogResourceType; count: bigint }[]>`
			SELECT
					n.resourceType,
					COUNT(l.id) AS count
			FROM AuditLogNames n
			LEFT JOIN AuditLog l ON l.eventId = n.name
			GROUP BY n.resourceType
    `;

		return Object.fromEntries(rows.map(({ resourceType, count }) => [resourceType, Number(count)])) as Record<AuditLogResourceType, number>;
	}

	/**
	  * Add a new audit log listener
		* @param {AddAuditLogListenerParams} data The listener data
		* @returns {AuditLogListener} The new listener
	*/
	async addListener(data: AddAuditLogListenerParams): Promise<AuditLogListener> {
		const listener = await client.auditLogListener.create({
			data: {
				admin: {
					connect: {
						id: data.userId,
					},
				},
				name: data.name,
				type: data.type,
				targetUrl: Utils.skipUndefined(data.targetUrl),
				enabled: true,
			},
		});

		await client.auditLogEventSubscription.createMany({
			data: data.eventNames.map(eventName => ({
				listenerId: listener.id,
				eventId: eventName,
			})),
			skipDuplicates: true,
		});

		// Fetch new listener with events
		const fullListener = await client.auditLogListener.findUnique({
			where: {
				id: listener.id,
			},
			include: {
				events: true,
			},
		});

		this.listeners.set(fullListener!.id, fullListener!);
		return listener;
	}

	/**
	  * Remove an audit log listener
		* @param {string} id The listener Id
		* @returns {AuditLogListener} The deleted listener
	*/
	async removeListener(id: string): Promise<AuditLogListener> {
		const listener = await client.auditLogListener.delete({
			where: { id	},
		});

		this.listeners.delete(listener.id);
		return listener;
	}

	/**
	  * Update an existing audit log listener
		* @param {AddAuditLogListenerParams} data The listener data
		* @returns {AuditLogListener} The new listener
	*/
	async updateListener(data: UpdateAuditLogListenerParams): Promise<AuditLogListener> {
		const listener = await client.auditLogListener.update({
			where: {
				id: data.id,
			},
			data: {
				name: data.name,
				type: data.type,
				targetUrl: Utils.skipUndefined(data.targetUrl),
				enabled: Utils.skipUndefined(data.enabled),
			},
		});

		const existingSubs = await client.auditLogEventSubscription.findMany({
			where: { listenerId: listener.id },
			select: { eventId: true },
		});

		const existingEventIds = existingSubs.map(e => e.eventId);
		const newEventIds = data.eventNames;

		const toAdd = newEventIds.filter(id => !existingEventIds.includes(id));
		const toRemove = existingEventIds.filter(id => !newEventIds.includes(id));

		await client.$transaction([
			client.auditLogEventSubscription.deleteMany({
				where: {
					listenerId: listener.id,
					eventId: { in: toRemove },
				},
			}),
			client.auditLogEventSubscription.createMany({
				data: toAdd.map(eventId => ({
					listenerId: listener.id,
					eventId,
				})),
				skipDuplicates: true,
			}),
		]);

		const fullListener = await client.auditLogListener.findUnique({
			where: { id: listener.id },
			include: { events: true },
		});

		this.listeners.set(fullListener!.id, fullListener!);
		return fullListener!;
	}

	/**
	  * Fetch all audit log listeners
		* @returns {FullAuditLogListener[]} The list of listeners
	*/
	async fetchAllListeners(): Promise<FullAuditLogListener[]> {
		const listeners = await client.auditLogListener.findMany({
			include: {
				events: true,
			},
		});

		listeners.forEach(l => this.listeners.set(l.id, l));
		return listeners;
	}

	/**
		* Fetch the total logs by a resource type between 2 dates
		* @param {Date} oldDate The old date.
		* @param {Date} newDate The new date.
	*/
	async fetchActivityByResourceTypeBetweenTwoDates(oldDate: Date, newDate: Date) {
		const rows = await client.$queryRaw<{ resourceType: AuditLogResourceType; count: bigint }[]>`
			SELECT
				n.resourceType,
				COUNT(l.id) AS count
			FROM AuditLogNames n
			LEFT JOIN AuditLog l
				ON l.eventId = n.name
				AND l.createdAt >= ${oldDate}
				AND l.createdAt <= ${newDate}
			GROUP BY n.resourceType
    `;

		const counts = Object.fromEntries(Object.values(AuditLogResourceType).map((resourceType) => [resourceType, 0])) as Record<AuditLogResourceType, number>;
		for (const { resourceType, count } of rows) counts[resourceType] = Number(count);
		return counts;
	}

	/**
	 * Fetch the success rate of audit logs
	 * @returns {{[key:string]: number}} The count of successful and failed audit logs
	*/
	async fetchSuccessRate(): Promise<{[key:string]: number}> {
		const res = await client.auditLog.groupBy({
			by: ['success'],
			_count: true,
		});

		const codesWithCount: { [key: string]: number } = {};
		for (const item of res) {
			codesWithCount[`${item.success}`] = item._count;
		}

		return codesWithCount;
	}

	/**
		* Parses an IP address using MaxMind GeoIP databases.
		* @param {string} ip - The IP address to parse.
	*/
	parseIP(ip: string): {
		country: string;
		city: string;
		latitude: number;
		longitude: number;
		isp: string;
		isVPN: boolean;
		isCrawler: boolean;
	} {
		let city: CityResponse | null = null;
		let asn: AsnResponse | null = null;

		try {
			city = cityReader.get(ip);
			asn = asnReader.get(ip);
		} catch {
			return {
				country: '',
				city: '',
				latitude: 0,
				longitude: 0,
				isp: '',
				isVPN: false,
				isCrawler: false,
			};
		}

		return {
			country: city?.country?.names.en || '',
			city: city?.city?.names.en || '',
			latitude: city?.location?.latitude || 0,
			longitude: city?.location?.longitude || 0,
			isp: asn?.autonomous_system_organization || '',
			isVPN: false,
			isCrawler: false,
		};
	}

	/**
		* Parses a user agent string using UAParser.
		* @param {string} userAgent - The raw user agent string.
	*/
	parseUserAgent(userAgent: string) {
		const parsed = UAParser(userAgent);

		return {
			browserName: parsed.browser.name || '',
			browserVersion: parsed.browser.version || '',
			osName: parsed.os.name || '',
			osVersion: parsed.os.version || '',
			isBot: false,
		};
	}
}