import { expect, test } from 'vitest';
import { applyTailwind } from '../src/tailwind.js';
import { copyScaffold } from '../src/template.js';
import { files, temp, templatesRoot, vars } from './helpers.js';

test('puts the Tailwind theme before the starter styles, which go in a layer', () => {
  const dir = temp();
  copyScaffold(templatesRoot, 'krate', dir, vars);
  applyTailwind(templatesRoot, dir);
  const css = files(dir).read('src/styles/global.css');
  expect(css.startsWith('@import "tailwindcss";')).toBe(true);
  expect(css).toContain('@theme inline');
  expect(css).toContain('@layer components {\n  :root {');
  expect(css).toContain('  .site-navbar {');
});
