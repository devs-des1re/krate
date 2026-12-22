import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { themeScript } from '../src/theme-toggle/theme-script';

const root = document.documentElement;
let dark = false;
let onChange: () => void = () => {};

function run(code: string) {
  new Function(code)();
}

beforeEach(() => {
  localStorage.clear();
  dark = false;
  vi.stubGlobal('matchMedia', () => ({
    get matches() {
      return dark;
    },
    addEventListener: (_type: string, fn: () => void) => (onChange = fn),
  }));
  document.body.innerHTML = '<div data-krate-theme><input type="radio" value="light"><input type="radio" value="dark"><input type="radio" value="system"></div>';
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('theme script', () => {
  it('follows the system until a theme is chosen', () => {
    run(themeScript('theme', 'system'));
    expect(root.dataset.theme).toBe('light');
    dark = true;
    onChange();
    expect(root.dataset.theme).toBe('dark');
    const light = document.querySelector<HTMLInputElement>('[value=light]')!;
    light.checked = true;
    light.dispatchEvent(new Event('change', { bubbles: true }));
    expect(root.dataset.theme).toBe('light');
    expect(localStorage.getItem('theme')).toBe('light');
    onChange();
    expect(root.dataset.theme).toBe('light');
  });

  it('starts from the stored choice and ignores a bad one', () => {
    localStorage.setItem('mode', 'dark');
    run(themeScript('mode', 'light'));
    expect(root.dataset.themeChoice).toBe('dark');
    expect(document.querySelector<HTMLInputElement>('[value=dark]')!.checked).toBe(true);
    localStorage.setItem('mode', 'pink');
    run(themeScript('mode', 'light'));
    expect(root.dataset.themeChoice).toBe('light');
  });

  it('cannot be closed early by the storage key', () => {
    expect(themeScript('</script>', 'system')).not.toContain('</script>');
  });
});
