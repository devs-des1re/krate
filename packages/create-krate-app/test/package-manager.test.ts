import { expect, test } from 'vitest';
import { detectPackageManager, localizeCommands } from '../src/package-manager.js';

test('writes commands for the chosen package manager', () => {
  const text = '`npm install`, `npm run dev`, `npx krate mcp install`, `npm i -D x`, `npx --no krate mcp`';
  expect(localizeCommands(text, 'npm')).toBe(text);
  expect(localizeCommands(text, 'pnpm')).toBe('`pnpm install`, `pnpm run dev`, `pnpm exec krate mcp install`, `pnpm add -D x`, `npx --no krate mcp`');
  expect(localizeCommands(text, 'bun')).toContain('`bunx krate mcp install`, `bun add -d x`');
});

test('reads the package manager from the user agent', () => {
  expect(detectPackageManager('yarn/1.22.0 npm/? node/v20')).toBe('yarn');
  expect(detectPackageManager('')).toBe('npm');
});
