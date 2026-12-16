import { Pool } from 'pg';

let pool: Pool | undefined;

export function database() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL fehlt.');
  return pool ??= new Pool({ connectionString });
}
