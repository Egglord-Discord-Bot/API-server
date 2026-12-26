import type { FullSession } from './accessors/Session';
import type { Session } from 'better-auth/types';
import type { Request, Response } from 'express';
import { SKRSContext2D } from '@napi-rs/canvas';
import { IncomingHttpHeaders } from 'http';
import { Socket } from 'net';

export type LoggerTypes = 'log' | 'warn' | 'error' | 'debug' | 'ready'

export type CustomRequest = Request & {
	_startTime: number
	_endTime: undefined | number
	session: FullSession | null
	uploadedImages?: Record<string, Buffer>
}
export type AuthenticatedRequest = CustomRequest & {
	session: NonNullable<CustomRequest['session']> & {
		user: NonNullable<NonNullable<CustomRequest['session']>['user']>
	}
}
export type CustomResponse = Response & { _startTime: number, _endTime: undefined | number, session: Session | null }
export interface MySQLConnectionOptions {
  username: string
	password: string
	host: string
	port: number
	database: string
}

export interface HTTPStripped {
	headers: IncomingHttpHeaders
	socket?: Socket
	ip: string | undefined
}

export type ImageParam = Buffer | string
export type GetLines = {
	text: string
	ctx: SKRSContext2D
	maxWidth: number
}

export type ParamAPIEndpoint = {
	name: string
	description: string
	required: boolean
	type: 'string' | 'number' | 'file'
	default?: string | number
  minimum?: number
  maximum?: number
	enum?: Array<string | number>
}

export type APIEndpointData = {
	endpoint: string
	method: string
	description: string
	tag: string
	responses: Array<string>
	parameters?: Array<ParamAPIEndpoint>
}

type SwaggerPath = {
	[key:string]: {
		get?: APIEndpointData
		post?: {
			description?: string
			requestBody?: {
				required?: boolean
				content?: {
					'multipart/form-data'?: {
						schema?: {
							properties?: Record<string, { type?: string; format?: string; description?: string }>
							required?: string[]
						}
					}
				}
			}
		}
	}
}

export interface SwaggerJsdocType {
	openapi: number
  info: {
		title: string,
		version: string
	}
  paths: SwaggerPath
	tags: Array<string>
}

export type CountMap = { [key: string]: number }

export type EntityCountMap = { [key: string | number]: {
	user: number
	system: number
	session: number
} }

export type Task<T> = () => Promise<T>;

export interface QueuedTask<T> {
  task: Task<T>;
  resolve: (value: T) => void;
  reject: (reason?: unknown) => void;
}

export type QueueKeys = 'NOTIFICATIONS' | 'AUDIT_LOGS'

export type ClientConfig = {
	[K in keyof NodeJS.ProcessEnv as K extends 'PORT' | 'DEBUG' ? never : K]:
		NodeJS.ProcessEnv[K];
} & {
	PORT: number;
	DEBUG: boolean;
};