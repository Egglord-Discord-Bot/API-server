import oldUserHistory from './database-export/UserHistory.json';
import { HTTPMethod } from '../src/types/generated/enums';
import { generateId } from '@better-auth/core/utils/id';
import oldUsers from './database-export/User.json';
import prisma from '../src/accessors';

async function seedFromOldData() {
	const userIdByAccountId = new Map<string, string>();

	// Seed old users to new system
	for (const user of oldUsers) {
		const userId = generateId();

		const seededUser = await prisma.user.upsert({
			where: { email: user.email },
			create: {
				id: userId,
				name: user.username,
				email: user.email,
				emailVerified: false,
				image: user.avatar,
				role: user.role === 'ADMIN' ? 'ADMIN' : 'USER',
				createdAt: new Date(user.created_at),
				accounts: {
					create: {
						id: generateId(),
						accountId: user.id,
						providerId: 'discord',
						accessToken: user.access_token,
						refreshToken: user.refresh_token,
						accessTokenExpiresAt: new Date(user.expiresAt),
						scope: 'guilds,email,identify',
						createdAt: new Date(user.created_at),
					},
				},
			},
			update: {},
			select: { id: true },
		});

		await prisma.apikey.upsert({
			where: {
				userId: seededUser.id,
			},
			create: {
				user: {
					connect: {
						id: seededUser.id,
					},
				},
				key: user.token,
			},
			update: {},
		});

		userIdByAccountId.set(user.id, seededUser.id);
	}

	await prisma.endpoint.deleteMany();

	// Seed old user history to new system
	const historyRows = oldUserHistory.flatMap((history) => {
		const userId = history.userId ? userIdByAccountId.get(history.userId) ?? null : null;
		if (history.userId && !userId) throw new Error(`No seeded user found for Discord account ${history.userId}`);
		if (history.endpointName == '/api/games/mc') history.endpointName = '/api/games/minecraft'
		if (history.endpointName == '/api/info/reddit') history.endpointName = '/api/socials/reddit'


		return [{
			userId,
			endpointPath: history.endpointName,
			statusCode: history.statusCode,
			method: HTTPMethod.GET,
			responseTime: history.responseTime,
			createdAt: new Date(history.createdAt),
		}];
	});

	const endpointPaths = [...new Set(historyRows.map(({ endpointPath }) => endpointPath))];
	await prisma.endpoint.createMany({
		data: endpointPaths.map((path) => ({ path, isValid: false })),
		skipDuplicates: true,
	});

	await prisma.userHistory.createMany({ data: historyRows });
	console.log('Finished');
}

seedFromOldData()
	.catch(console.error)
	.finally(() => prisma.$disconnect());