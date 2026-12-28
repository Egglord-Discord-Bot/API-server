import { AuditLogEventName, AuditLogResourceType } from '@/types/generated/enums';
import z from 'zod';

export function validateString(name: string) {
	return z
		.string({ error: `${name} must be a string.` })
		.trim()
		.min(1, { error: `${name} is required.` });
}

export const validateURL = z.object({
	url: z.url(),
});

export const pageSchema = z.coerce.number().int().min(0).default(0);

export const sortOrderSchema = z.enum(['asc', 'desc']).optional();

export const intervalNames = ['Yearly', 'Monthly', 'Daily', 'Hourly'];
export const validateInterval = z.enum(intervalNames, {
	message: `interval must be one of the following: ${new Intl.ListFormat('en-GB', { style: 'short', type: 'disjunction' }).format(intervalNames)}`,
});

const auditLogResourceTypes = {
	[AuditLogEventName.USER_REGISTERED]: AuditLogResourceType.USER,
	[AuditLogEventName.USER_LOGIN]: AuditLogResourceType.USER,
	[AuditLogEventName.USER_UPDATE]: AuditLogResourceType.USER,
	[AuditLogEventName.USER_TOKEN_REFRESH]: AuditLogResourceType.USER,
	[AuditLogEventName.LISTENER_UPDATED]: AuditLogResourceType.SYSTEM,
	[AuditLogEventName.LISTENER_ADDED]: AuditLogResourceType.SYSTEM,
	[AuditLogEventName.LISTENER_DELETED]: AuditLogResourceType.SYSTEM,
	[AuditLogEventName.SYSTEM_ONLINE]: AuditLogResourceType.SYSTEM,
	[AuditLogEventName.RATE_LIMIT_ABUSE]: AuditLogResourceType.SYSTEM,
} satisfies Record<AuditLogEventName, AuditLogResourceType>;

export const validateAuditLog = z
	.object({
		eventName: z.enum(AuditLogEventName),
		message: z.string().optional(),
		resourceType: z.enum(AuditLogResourceType),
		resourceId: z.string().optional(),
		success: z.boolean(),
		userId: z.string().trim().min(1, { error: 'userId must not be empty.' }).optional(),
		ip: z.union([z.ipv4(), z.ipv6()]).optional(),
		userAgent: z.string().optional(),
	})
	.superRefine((auditLog, ctx) => {
		if (auditLog.resourceType !== auditLogResourceTypes[auditLog.eventName]) {
			ctx.addIssue({
				code: 'custom',
				path: ['resourceType'],
				message: `resourceType must be ${auditLogResourceTypes[auditLog.eventName]} for ${auditLog.eventName}.`,
			});
		}
	})
	.transform(({ eventName, resourceType, success, message, resourceId, userId, ip, userAgent }) => ({
		eventName,
		resourceType,
		success,
		...(message === undefined ? {} : { message }),
		...(resourceId === undefined ? {} : { resourceId }),
		...(userId === undefined ? {} : { userId }),
		...(ip === undefined ? {} : { ip }),
		...(userAgent === undefined ? {} : { userAgent }),
	}));