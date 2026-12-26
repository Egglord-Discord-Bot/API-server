import { validateString } from '..';
import { z } from 'zod';

export const validateDiscordUserIdSchema = z.object({
	userId: z.string()
		.regex(/^\d{17,20}$/, 'Invalid Discord user ID.'),
});

export const validateGithubSchema = z.object({
	username: validateString('username'),
	repo: validateString('repo').optional(),
});

export const validateUsernameSchema = z.object({
	username: validateString('username'),
});
