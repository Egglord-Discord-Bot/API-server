import { AuditLogEventName, ListenerType } from '@/types/generated/enums';
import { sortOrderSchema, pageSchema, validateString } from '..';
import z from 'zod';

export const nameSchema = z.object({
	name: validateString('name'),
});

export const validateUsersFetchSchema = z.object({
	page: pageSchema,
	sortOrder: sortOrderSchema,
	sortType: z.enum(['joinedAt', 'requests']).optional(),
	query: validateString('query').optional(),
});

export const adminListQuerySchema = z.object({
	page: pageSchema,
	sortOrder: sortOrderSchema,
	sortType: z.enum(['accessedAt', 'statusCode']).optional(),
	userId: validateString('userId').optional(),
});

export const searchNameSchema = z.object({
	name: validateString('name'),
});

export const userIdSchema = z.object({
	userId: validateString('userId'),
});

export const validateEndpointListSchema = z.object({
	includeHistory: z.preprocess((value) => {
		if (value === 'true') return true;
		if (value === 'false') return false;
		return value;
	}, z.boolean().optional()),
	search: validateString('search').optional(),
	sortOrder: sortOrderSchema,
	sortType: z.enum(['name', 'requests']),
});

export const updateEndpointSchema = z.object({
	path: z.string()
		.trim()
		.min(1, 'Endpoint path is required.'),
	cooldown: z.coerce.number()
		.min(0, 'Cooldown cannot be negative.'),
	maxRequests: z.coerce.number()
		.int()
		.min(1, 'Maximum requests must be at least 1.'),
	maxRequestsPer: z.coerce.number()
		.int()
		.min(1, 'Request period must be at least 1.'),
	isBlocked: z.boolean(),
	isPremiumOnly: z.boolean(),
});

export const validateIdSchema = z.object({
	id: validateString('id'),
});

export const validateAdminEndpoint = z.object({
	path: validateString('path'),
	isBlocked: z.boolean(),
});

export const validateAdminLogs = z.object({
	userId: validateString('userId').optional(),
	page: pageSchema,
	eventName: z
		.enum(AuditLogEventName, {
			message: 'eventName is invalid',
		})
		.optional(),
	sortOrder: z
		.enum(['asc', 'desc'], {
			message: 'sortOrder is invalid',
		})
		.optional(),
});

export const validateLogListener = z
	.object({
		type: z.enum(ListenerType, {
			message: 'Invalid listener type provided.',
		}),
		events: z.array(
			z.enum(AuditLogEventName, {
				message: 'Invalid events provided.',
			}),
		),
		name: validateString('name'),
		targetUrl: z.string()
			.trim()
			.optional(),
		enabled: z
			.boolean(),
	})
	.superRefine((data, ctx) => {
		if (data.type == ListenerType.WEBHOOK && data.targetUrl?.trim() == '') {
			ctx.addIssue({
				path: ['targetUrl'],
				code: 'custom',
				message: 'Invalid targetUrl provided.',
			});
		}
	});