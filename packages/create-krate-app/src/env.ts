import { randomBytes } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

const LOCAL_URL = 'http://localhost:3000';

export function envFiles(addons: readonly string[] = [], secret: () => string = () => randomBytes(33).toString('base64')): { env: string; example: string } {
  const rows: [key: string, value: string, example: string][] = [['SITE_URL', LOCAL_URL, LOCAL_URL]];
  if (addons.includes('auth')) rows.push(['AUTH_URL', LOCAL_URL, LOCAL_URL], ['AUTH_SECRET', secret(), ''], ['AUTH_GITHUB_ID', '', ''], ['AUTH_GITHUB_SECRET', '', '']);
  if (addons.includes('drizzle')) rows.push(['DATABASE_URL', 'file:local.db', 'file:local.db']);
  return {
    env: rows.map(([key, value]) => `${key}=${value}\n`).join(''),
    example: rows.map(([key, , value]) => `${key}=${value}\n`).join(''),
  };
}

export function writeEnvFiles(destDir: string, addons: readonly string[] = []): void {
  const { env, example } = envFiles(addons);
  writeFileSync(join(destDir, '.env'), env);
  writeFileSync(join(destDir, '.env.example'), example);
}
