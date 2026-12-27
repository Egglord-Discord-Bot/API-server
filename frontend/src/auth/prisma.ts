import { parseMySQLConnectionString } from '@/utils/functions';
import { PrismaClient } from '@/types/generated/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';

const dbConnObj = parseMySQLConnectionString(process.env['DATABASE_URL']);
const globalPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

if (!globalPrisma.prisma) {
	const adapter = new PrismaMariaDb({
		host: dbConnObj.host,
		user: dbConnObj.username,
		password: dbConnObj.password,
		database: dbConnObj.database,
		connectionLimit: 30,
	});

	globalPrisma.prisma = new PrismaClient({ log: [
		{ level: 'query', emit: 'event' },
		{ level: 'info', emit: 'event' },
		{ level: 'warn', emit: 'event' },
		{ level: 'error', emit: 'event' },
	], adapter });
}

export default globalPrisma.prisma!;
