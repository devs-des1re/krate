import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const STYLES = 'src/styles/global.css';

export function applyTailwind(templatesRoot: string, destDir: string): void {
  const read = (dir: string) => readFileSync(join(dir, STYLES), 'utf-8').replace(/\r\n/g, '\n').trimEnd();
  const starter = read(destDir).replace(/^(?=.)/gm, '  ');
  writeFileSync(join(destDir, STYLES), `${read(join(templatesRoot, 'tailwind'))}\n\n@layer components {\n${starter}\n}\n`);
}
