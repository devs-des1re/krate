import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { applyAddons, mergeManifest, parseAddons, type AddonName } from '../src/addons.js';
import { writeEnvFiles } from '../src/env.js';
import { copyScaffold } from '../src/template.js';
import { cli, files, run, temp, templatesRoot, vars } from './helpers.js';

function scaffold(addons: AddonName[]) {
  const dir = temp();
  copyScaffold(templatesRoot, 'react', dir, vars);
  applyAddons(templatesRoot, dir, addons, vars);
  writeEnvFiles(dir, addons);
  return files(dir);
}

describe('add-ons', () => {
  it('parses lists and rejects unknown names', () => {
    expect(parseAddons('drizzle, auth')).toEqual(['auth', 'drizzle']);
    expect(parseAddons('vitest,vitest')).toEqual(['vitest']);
    expect(parseAddons('prisma')).toBeUndefined();
    expect(parseAddons('')).toBeUndefined();
  });

  it('adds nothing to a plain scaffold', () => {
    const { has } = scaffold([]);
    expect(has('src/auth.ts')).toBe(false);
    expect(has('addons')).toBe(false);
  });

  it('adds auth and a secret only to .env', () => {
    const { read } = scaffold(['auth']);
    expect(read('src/auth.ts')).toContain('providers: [github()]');
    expect(read('src/auth.ts')).not.toContain('DrizzleAdapter');
    expect(read('.env')).toMatch(/^AUTH_SECRET=\S{40,}$/m);
    expect(read('.env.example')).toMatch(/^AUTH_SECRET=$/m);
    expect(JSON.parse(read('package.json')).dependencies['@krate/auth']).toBe('^0.6.0');
  });

  it('stores auth in the database when both are chosen', () => {
    const { read } = scaffold(['auth', 'drizzle']);
    expect(read('src/auth.ts')).toContain('DrizzleAdapter');
    expect(read('src/db/schema.ts')).toContain('createSqliteSchema');
    expect(read('src/db/schema.ts')).toContain('posts');
    expect(read('.gitignore')).toContain('*.db');
  });

  it('adds a test script for vitest', () => {
    const pkg = JSON.parse(scaffold(['vitest']).read('package.json'));
    expect(pkg.scripts.test).toBe('vitest run');
    expect(pkg.scripts.dev).toBe('krate dev');
    expect(pkg.devDependencies['@types/react']).toBeDefined();
  });

  it('merges manifests without dropping fields', () => {
    expect(mergeManifest({ name: 'a', scripts: { dev: 'x' } }, { scripts: { test: 'y' }, dependencies: { b: '1' } })).toEqual({
      name: 'a',
      scripts: { dev: 'x', test: 'y' },
      dependencies: { b: '1' },
    });
  });
});

describe.skipIf(!existsSync(cli))('--with', () => {
  it('can be repeated', () => {
    const { res, has, read } = run('--with', 'auth', '--with=vitest', '--use-pnpm');
    expect(res.stderr).toBe('');
    expect(res.status).toBe(0);
    expect(has('middleware.ts')).toBe(true);
    expect(has('vitest.config.ts')).toBe(true);
    expect(read('README.md')).not.toMatch(/(?<!p)npm run/);
  });

  it('rejects an unknown add-on before creating anything', () => {
    const { res, dir } = run('--with', 'prisma');
    expect(res.status).toBe(1);
    expect(res.stderr).toContain('auth, drizzle, vitest');
    expect(existsSync(dir)).toBe(false);
  });
});
