import { afterEach, expect, test, vi } from 'vitest';
import { createRoot } from '@krate/runtime';
import { CommandDialog } from '../src/command-dialog/command-dialog';

let dispose = () => {};

afterEach(() => {
  dispose();
  document.body.innerHTML = '';
});

function press(init: KeyboardEventInit) {
  const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init });
  document.body.dispatchEvent(event);
  return event;
}

test('CommandDialog opens and closes with its shortcut only', async () => {
  createRoot((d) => {
    dispose = d;
    document.body.append(CommandDialog({ items: [{ value: 'a', label: 'A' }], onSelect: vi.fn(), hotkey: 'p' }) as Node);
  });
  await new Promise((resolve) => setTimeout(resolve));
  const dialog = document.querySelector('dialog')!;
  expect(press({ key: 'p' }).defaultPrevented).toBe(false);
  press({ key: 'k', ctrlKey: true });
  expect(dialog.open).toBe(false);
  expect(press({ key: 'P', ctrlKey: true }).defaultPrevented).toBe(true);
  expect(dialog.open).toBe(true);
  press({ key: 'p', metaKey: true });
  expect(dialog.open).toBe(false);
});
