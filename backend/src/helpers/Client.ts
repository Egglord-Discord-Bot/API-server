import { AuditLogListener } from '@/types/generated/browser';
import { FullAuditLog } from '@/types/accessors/AuditLogs';
import NotificationManager from '@/accessors/Notification';
import UserHistoryAccessor from '@/accessors/UserHistory';
import AuditLogAccessor from '@/accessors/AuditLog';
import SessionManager from '@/accessors/Session';
import EndpointManager from './EndpointManager';
import type { ClientConfig } from '@/types';
import UserManager from '@/accessors/User';
import QueueManager from './QueueManager';
import { config } from '../utils/config';
import { Server } from 'socket.io';
import { Logger } from '@/utils';

export default class Client {
	static readonly config: ClientConfig = config;
	readonly config: ClientConfig;
	users: UserManager;
	history: UserHistoryAccessor;
	sessions: SessionManager;
	endpoints: EndpointManager;
	AuditLogManager: AuditLogAccessor;
	logger: Logger;
	notifications: NotificationManager;
	QueueManager: QueueManager;

	constructor(io: Server) {
		this.config = Client.config;
		this.users = new UserManager();
		this.logger = new Logger(this.config);
		this.sessions = new SessionManager();
		this.endpoints = new EndpointManager();
		this.history = new UserHistoryAccessor();
		this.AuditLogManager = new AuditLogAccessor(this);
		this.QueueManager = new QueueManager();
		this.notifications = new NotificationManager(io);
	}

	/**
	  * Sends a webhook to the specified listener with the provided log data.
	  * @param {AuditLogListener} listener
	  * @param {FullAuditLog} log
	  * @returns {Promise<void>}
	*/
	async sendWebhook(listener: AuditLogListener, log: FullAuditLog) {
		let userAgent = '';

		if (log.userAgent) {
			const parsedUserAgent = this.AuditLogManager.parseUserAgent(log.userAgent);
			userAgent = `${parsedUserAgent.browserName} ${parsedUserAgent.browserVersion} on ${parsedUserAgent.osName} ${parsedUserAgent.osVersion}`;
		}

		const params = {
			embeds: [{
				title: `${log.event.displayName}`,
				description: log.message || 'No message provided.',
				fields: [
					{
						name: '👤 User',
						value: log.user !== null ? log.userId : 'Unknown',
						inline: true,
					},
					{
						name: '🕒 Timestamp',
						value: new Date(log.createdAt).toLocaleString('en-GB', {
							dateStyle: 'medium',
							timeStyle: 'short',
						}),
						inline: true,
					},
					{
						name: '✅ Success',
						value: log.success ? 'Yes' : 'No',
						inline: true,
					},
					...(log.ipAddress ? [
						{
							name: '🌍 IP Address',
							value: log.ipAddress,
							inline: true,
						},
					]	: []),
					...(log.userAgent ? [
						{
							name: '💻 User Agent',
							value: userAgent,
							inline: true,
						},
					]	: []),
					...(log.message ? [
						{
							name: '📋 Details',
							value: log.message.slice(0, 1000),
							inline: false,
						},
					] : []),
				],
				footer: {
					text: `Audit Log ID: ${log.id}`,
				},
			}],
		};

		// Send webhook
		if (!listener.targetUrl) return;
		await fetch(listener.targetUrl, {
			method: 'POST',
			headers: {
				'Content-type': 'application/json',
			},
			body: JSON.stringify(params),
		});
	}

	/**
	  * Sends a notification to the specified listener with the provided log data.
	  * @param {AuditLogListener} listener
	  * @param {FullAuditLog} log
	  * @returns {Promise<void>}
	*/
	async sendNotification(listener: AuditLogListener, log: FullAuditLog) {
		let userAgent = '';

		if (log.userAgent) {
			const parsedUserAgent = this.AuditLogManager.parseUserAgent(log.userAgent);
			userAgent = `${parsedUserAgent.browserName} ${parsedUserAgent.browserVersion} on ${parsedUserAgent.osName} ${parsedUserAgent.osVersion}`;
		}

		await this.notifications.create({
			text: `${log.message} ${userAgent} ${log.ipAddress || ''}`,
			title: `Audit Log: ${log.event.displayName}`,
			userId: listener.adminId,
			url: `/admin/logs/${log.id}`,
		});
	}
}
