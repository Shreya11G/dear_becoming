import './env.js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const { Pool } = pg;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const pooledUrl = normalizeSslUrl(process.env.DATABASE_URL);
const directUrl = normalizeSslUrl(process.env.DATABASE_URL_UNPOOLED) || pooledUrl;

function normalizeSslUrl(url) {
  if (!url) return url;
  if (url.includes('sslmode=require') && !url.includes('uselibpqcompat=')) {
    const sep = url.includes('?') ? '&' : '?';
    return `${url}${sep}uselibpqcompat=true`;
  }
  return url;
}

function needsSsl(url) {
  if (process.env.DATABASE_SSL === 'true') return true;
  if (!url) return false;
  return url.includes('sslmode=require') || url.includes('.neon.tech');
}

// Application query traffic uses Neon's pooled DATABASE_URL
export const pool = new Pool({
  connectionString: pooledUrl,
  ssl: needsSsl(pooledUrl) ? { rejectUnauthorized: false } : false,
});

// Schema initialization/migrations use Neon's direct DATABASE_URL_UNPOOLED
export async function initDb() {
  if (!directUrl || directUrl.includes('YOUR_POSTGRES_PASSWORD')) {
    console.warn(
      '[DB] DATABASE_URL is not configured with real credentials yet. Run `neon deploy` or update .env.local / backend/.env.'
    );
    return false;
  }

  const schemaPath = path.resolve(__dirname, '../../schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');

  const migrationPool = new Pool({
    connectionString: directUrl,
    ssl: needsSsl(directUrl) ? { rejectUnauthorized: false } : false,
  });

  try {
    await migrationPool.query(schemaSql);
    const branch = process.env.NEON_BRANCH || 'postgres';
    console.log(`[DB] Lakebase Postgres connected (${branch}) and schema verified.`);
    return true;
  } finally {
    await migrationPool.end();
  }
}
