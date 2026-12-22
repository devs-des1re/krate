import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { envFiles, writeEnvFiles } from '../src/env.js';
import { copyScaffold } from '../src/template.js';
import { cli, files, run, temp, templatesRoot, vars } from './helpers.js';

describe('env files', () => {
  it('ignores .env but not .env.example', () => {
    const dir = temp();
    copyScaffold(templatesRoot, 'react', dir, vars);
    writeEnvFiles(dir);
    const { read } = files(dir);
    const lines = read('.gitignore').split(/\r?\n/);
    expect(lines).toContain('.env');
    expect(lines).toContain('!.env.example');
    expect(read('.env')).toBe('SITE_URL=http://localhost:3000\n');
  });

  it('keeps the keys of both files in step', () => {
    const { env, example } = envFiles(['auth', 'drizzle'], () => 'secret');
    const keys = (text: string) => text.trim().split('\n').map((line) => line.split('=')[0]);
    expect(keys(env)).toEqual(keys(example));
    expect(example).not.toContain('=secret');
  });

  it.skipIf(!existsSync(cli))('writes both from the CLI', () => {
    const { has } = run();
    expect(has('.env')).toBe(true);
    expect(has('.env.example')).toBe(true);
  });
});
