import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '@/types/generated/client';
import { config } from '@/utils/config';
import { Logger, Utils } from '@/utils';
const LoggerClass = new Logger(config);

const database = Utils.parseMySQLConnectionString(config.DATABASE_URL);
const adapter = new PrismaMariaDb({
	host: database.host,
	user: database.username,
	password: database.password,
	database: database.database,
	connectionLimit: 30,
});

const client = new PrismaClient({ log: [
	{ level: 'query', emit: 'event' },
	{ level: 'info', emit: 'event' },
	{ level: 'warn', emit: 'event' },
	{ level: 'error', emit: 'event' },
], adapter });

client.$on('info', (e) => {
	LoggerClass.log(e.message);
});

client.$on('warn', (e) => {
	LoggerClass.warn(e.message);
});

client.$on('error', (e) => {
	LoggerClass.error(e.message);
});

const prismaClient = client.$extends({
	query: {
		$allModels: {
			async $allOperations({ model, operation, args, query }) {
				const startTime = Date.now();
				const result = await query(args);
				const timeTook = Date.now() - startTime;

				LoggerClass.debug(`Query ${model}.${operation} took ${timeTook}ms`);
				return result;
			},
		},
	},
});

export default prismaClient;
