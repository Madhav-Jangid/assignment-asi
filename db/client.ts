import { drizzle } from "drizzle-orm/node-postgres";
import { Pool, type PoolConfig } from "pg";

let dbInstance: ReturnType<typeof drizzle> | null = null;

function getPoolConfigFromEnv(): PoolConfig {
  const databaseUrl = process.env.DATABASE_URL?.trim();

  if (databaseUrl) {
    try {
      const parsed = new URL(databaseUrl);
      return { connectionString: parsed.toString() };
    } catch {
      throw new Error(
        "Invalid DATABASE_URL. If your password contains special characters like '@', encode them (for example '@' -> '%40').",
      );
    }
  }

  if (process.env.PGHOST && process.env.PGUSER && process.env.PGDATABASE) {
    return {
      host: process.env.PGHOST,
      port: process.env.PGPORT ? Number(process.env.PGPORT) : 5432,
      user: process.env.PGUSER,
      password: process.env.PGPASSWORD,
      database: process.env.PGDATABASE,
      ssl: process.env.PGSSLMODE === "disable" ? false : { rejectUnauthorized: false },
    };
  }

  throw new Error(
    "Database env is missing. Set DATABASE_URL or PGHOST/PGPORT/PGUSER/PGPASSWORD/PGDATABASE.",
  );
}

export function getDb() {
  if (dbInstance) return dbInstance;

  const pool = new Pool(getPoolConfigFromEnv());
  dbInstance = drizzle(pool);
  return dbInstance;
}
