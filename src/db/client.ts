import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "@/db/schema";

export type Db = PostgresJsDatabase<typeof schema>;

const globalForDb = globalThis as typeof globalThis & {
  __inkmoriSql?: postgres.Sql;
  __inkmoriDb?: Db;
};

export const hasDatabaseUrl = Boolean(process.env.DATABASE_URL);

export function getDb(): Db | null {
  if (!hasDatabaseUrl) {
    return null;
  }

  if (!globalForDb.__inkmoriSql) {
    globalForDb.__inkmoriSql = postgres(process.env.DATABASE_URL!, {
      max: 5,
      prepare: false,
      ssl: process.env.DATABASE_SSL === "true" ? "require" : undefined,
    });
  }

  if (!globalForDb.__inkmoriDb) {
    globalForDb.__inkmoriDb = drizzle(globalForDb.__inkmoriSql, { schema });
  }

  return globalForDb.__inkmoriDb;
}
