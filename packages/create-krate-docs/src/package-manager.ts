export type PackageManager = 'npm' | 'pnpm' | 'yarn' | 'bun';

const EXEC: Record<PackageManager, string> = { npm: 'npx', pnpm: 'pnpm exec', yarn: 'yarn', bun: 'bunx' };
const ADD_DEV: Record<PackageManager, string> = { npm: 'npm i -D', pnpm: 'pnpm add -D', yarn: 'yarn add -D', bun: 'bun add -d' };

export function detectPackageManager(userAgent: string): PackageManager {
  if (userAgent.startsWith('pnpm')) return 'pnpm';
  if (userAgent.startsWith('yarn')) return 'yarn';
  if (userAgent.startsWith('bun')) return 'bun';
  return 'npm';
}

export function localizeCommands(text: string, pm: PackageManager): string {
  if (pm === 'npm') return text;
  return text
    .replace(/\bnpm run /g, `${pm} run `)
    .replace(/\bnpm install\b/g, `${pm} install`)
    .replace(/\bnpm i -D\b/g, ADD_DEV[pm])
    .replace(/\bnpx krate\b/g, `${EXEC[pm]} krate`);
}
