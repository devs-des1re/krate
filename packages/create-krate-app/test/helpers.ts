import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach } from 'vitest';

const here = dirname(fileURLToPath(import.meta.url));
export const templatesRoot = join(here, '..', 'templates');
export const cli = join(here, '..', 'dist', 'index.js');
export const vars = { __PROJECT_NAME__: 'demo', __PROJECT_DISPLAY_NAME__: 'Demo', __KRATE_VERSION__: '^0.6.0' };
const made: string[] = [];

afterEach(() => {
  for (const dir of made.splice(0)) rmSync(dir, { recursive: true, force: true });
});

export function temp(): string {
  const dir = mkdtempSync(join(tmpdir(), 'create-krate-app-'));
  made.push(dir);
  return dir;
}

export function files(dir: string) {
  return { dir, read: (file: string) => readFileSync(join(dir, file), 'utf-8'), has: (file: string) => existsSync(join(dir, file)) };
}

export function run(...args: string[]) {
  const cwd = temp();
  const res = spawnSync(process.execPath, [cli, 'app', '--skip-install', '--no-git', ...args], { cwd, encoding: 'utf-8', stdio: ['ignore', 'pipe', 'pipe'] });
  return { res, ...files(join(cwd, 'app')) };
}
