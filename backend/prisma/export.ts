import fs from 'node:fs/promises';
import prisma from '@/accessors';
import path from 'node:path';

const EXPORT_DIR = path.join(process.cwd(), 'database-export');
async function exportDatabase() {
	try {
		await fs.mkdir(EXPORT_DIR, { recursive: true });

		const tables = await prisma.$queryRaw<{ TABLE_NAME: string }[]
>`
    SELECT TABLE_NAME
    FROM information_schema.TABLES
    WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_TYPE = 'BASE TABLE'
    `;

		for (const { TABLE_NAME } of tables) {
			console.log(`Exporting ${TABLE_NAME}...`);

			const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(`SELECT * FROM \`${TABLE_NAME.replace(/`/g, '``')}\``);
			const filePath = path.join(EXPORT_DIR, `${TABLE_NAME}.json`);

			await fs.writeFile(filePath, JSON.stringify(rows, (_, value) => typeof value === 'bigint' ? value.toString() : value, 4), 'utf8');
			console.log(`Exported ${rows.length} records.`);
		}

		console.log(`\nDatabase export completed: ${EXPORT_DIR}`);
	} catch (error) {
		console.error('Database export failed:', error);
		throw error;
	} finally {
		await prisma.$disconnect();
	}
}

exportDatabase()
	.catch(console.error)
	.finally(() => prisma.$disconnect());