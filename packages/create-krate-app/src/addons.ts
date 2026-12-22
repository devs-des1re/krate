import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { copyTemplate } from './template.js';

export type AddonName = 'auth' | 'drizzle' | 'vitest';

export const ADDON_NAMES: readonly AddonName[] = ['auth', 'drizzle', 'vitest'];

export function parseAddons(value: string): AddonName[] | undefined {
  const names = value
    .split(',')
    .map((name) => name.trim().toLowerCase())
    .filter(Boolean);
  if (names.length === 0) return undefined;
  for (const name of names) if (!(ADDON_NAMES as readonly string[]).includes(name)) return undefined;
  return ADDON_NAMES.filter((name) => names.includes(name));
}

type Manifest = Record<string, unknown>;

const MERGED_FIELDS = ['scripts', 'dependencies', 'devDependencies'] as const;

export function mergeManifest(base: Manifest, extra: Manifest): Manifest {
  const out: Manifest = { ...base };
  for (const field of MERGED_FIELDS) {
    if (!extra[field]) continue;
    const merged = { ...(base[field] as Record<string, string>), ...(extra[field] as Record<string, string>) };
    out[field] = field === 'scripts' ? merged : Object.fromEntries(Object.entries(merged).sort(([a], [b]) => (a < b ? -1 : 1)));
  }
  return out;
}

export function applyAddons(templatesRoot: string, destDir: string, addons: readonly AddonName[], vars: Record<string, string>): void {
  if (addons.length === 0) return;
  const manifestPath = join(destDir, 'package.json');
  let manifest = JSON.parse(readFileSync(manifestPath, 'utf-8')) as Manifest;
  const dirs: string[] = [...addons];
  if (addons.includes('auth') && addons.includes('drizzle')) dirs.push('auth-drizzle');

  for (const name of dirs) {
    const dir = join(templatesRoot, 'addons', name);
    copyTemplate(dir, destDir, vars, new Set(['package.json']));
    const extra = join(dir, 'package.json');
    if (!existsSync(extra)) continue;
    const text = Object.entries(vars).reduce((acc, [key, value]) => acc.split(key).join(value), readFileSync(extra, 'utf-8'));
    manifest = mergeManifest(manifest, JSON.parse(text) as Manifest);
  }
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);

  if (addons.includes('drizzle')) {
    const ignorePath = join(destDir, '.gitignore');
    writeFileSync(ignorePath, `${readFileSync(ignorePath, 'utf-8').trimEnd()}\n\n*.db\n*.db-*\n`);
  }
}
