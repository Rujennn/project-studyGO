import { contractFromJson } from '@prisma/orm-postgres/static';
import postgres from '@prisma/orm-postgres/runtime';
import type { Contract } from '../prisma/schema.d';
import schemaJson from '../prisma/schema.json';

export const contract = contractFromJson<Contract>(schemaJson);

const globalForPrisma = globalThis as unknown as {
  db: ReturnType<typeof postgres<Contract>> | undefined;
};

export const db =
  globalForPrisma.db ??
  postgres({
    contract,
    url: process.env['DATABASE_URL']!,
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.db = db;
}

export const prisma = db;
export default db;