import { Pool } from 'pg';

// Singleton pool — reused across hot-reloads in dev via globalThis
// TECH DEBT: access_token values should be encrypted at rest before production.
// Add a TOKEN_ENCRYPTION_KEY env var and wrap writes/reads with AES-256-GCM.

let pool;

function getPool() {
  if (!pool) {
    if (!process.env.DATABASE_URL) {
      throw new Error('DATABASE_URL environment variable is not set');
    }
    pool = new Pool({ connectionString: process.env.DATABASE_URL });
  }
  return pool;
}

/**
 * Run a parameterized query against the connection pool.
 * @param {string} text  - SQL query with $1, $2 ... placeholders
 * @param {Array}  params - Parameter values
 * @returns {Promise<import('pg').QueryResult>}
 */
export async function query(text, params) {
  return getPool().query(text, params);
}
