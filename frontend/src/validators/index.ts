import { AuditLogEventName, ListenerType } from '@/types/generated/browser';
import z from 'zod';

export const nonEmptyStringSchema = z
	.string()
	.trim()
	.min(1, 'This field is missing.');

const auditEvents = Object.keys(AuditLogEventName);
export const createListenerSchema = z
	.object({
		name: nonEmptyStringSchema,
		type: z
			.enum(ListenerType),
		targetUrl: z
			.string()
			.trim(),
		events: z
			.array(z.enum(auditEvents))
			.min(1, 'This field is missing.'),
	})
	.superRefine(({ type, targetUrl }, ctx) => {
		if (type !== 'WEBHOOK') return;

		if (targetUrl.length === 0) {
			ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['targetUrl'], message: 'This field is missing.' });
			return;
		}

		try {
			new URL(targetUrl);
		} catch {
			ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['targetUrl'], message: 'Please enter a valid URL.' });
		}
	});

