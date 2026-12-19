import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const backendDir = path.resolve(__dirname, '../..');
const rootDir = path.resolve(backendDir, '..');

// Load Neon-pulled root .env.local first, then root .env, then backend/.env
// Later files do not overwrite already-set variables unless override is needed.
for (const envPath of [
  path.join(rootDir, '.env.local'),
  path.join(rootDir, '.env'),
  path.join(backendDir, '.env'),
]) {
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath });
  }
}
