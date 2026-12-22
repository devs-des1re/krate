import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { sidebarScript } from '../src/sidebar/sidebar-script';

const root = document.documentElement;
const get = (name: string) => document.querySelector<HTMLElement>(`[data-sidebar-${name}]`)!;

beforeAll(() => {
  vi.stubGlobal('matchMedia', () => ({ addEventListener() {} }));
  localStorage.clear();
  new Function(sidebarScript('nav', false))();
});

beforeEach(() => {
  document.body.innerHTML = `
    <div data-krate-sidebar>
      <button data-sidebar-menu></button>
      <button data-sidebar-collapse></button>
      <div data-sidebar-panel data-label="Main"><button data-sidebar-close></button><a href="#x">x</a></div>
    </div>
    <button id="page"></button>`;
});

describe('sidebar script', () => {
  it('collapses and remembers it', () => {
    get('collapse').click();
    expect(root.hasAttribute('data-sidebar-collapsed')).toBe(true);
    expect(get('collapse').getAttribute('aria-expanded')).toBe('false');
    expect(localStorage.getItem('nav')).toBe('1');
    get('collapse').click();
    expect(root.hasAttribute('data-sidebar-collapsed')).toBe(false);
    expect(localStorage.getItem('nav')).toBe('0');
  });

  it('opens as a dialog and closes with Escape, giving the focus back', () => {
    get('menu').focus();
    get('menu').click();
    expect(get('panel').getAttribute('role')).toBe('dialog');
    expect(get('panel').getAttribute('aria-label')).toBe('Main');
    expect(document.activeElement).toBe(get('close'));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(get('panel').hasAttribute('role')).toBe(false);
    expect(document.activeElement).toBe(get('menu'));
  });

  it('closes on a click outside without passing the click on', () => {
    const page = document.getElementById('page')!;
    const onClick = vi.fn();
    page.addEventListener('click', onClick);
    get('menu').click();
    page.click();
    expect(root.hasAttribute('data-sidebar-open')).toBe(false);
    expect(onClick).not.toHaveBeenCalled();
    page.click();
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
