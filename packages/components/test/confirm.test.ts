import { afterEach, describe, expect, it } from 'vitest';
import { confirm } from '../src/alert-dialog/confirm';

const dialog = () => document.querySelector<HTMLDialogElement>('.krate-confirm')!;
const button = (name: string) => dialog().querySelector<HTMLButtonElement>('.krate-alert-dialog-' + name)!;

afterEach(() => {
  document.body.innerHTML = '';
});

describe('confirm()', () => {
  it('resolves true for the action and removes the dialog', async () => {
    const answer = confirm('Delete <b>?');
    expect(dialog().getAttribute('role')).toBe('alertdialog');
    expect(document.getElementById(dialog().getAttribute('aria-labelledby')!)!.textContent).toBe('Delete <b>?');
    button('action').click();
    expect(await answer).toBe(true);
    expect(dialog()).toBeNull();
  });

  it('resolves false for cancel and when it is dismissed', async () => {
    const first = confirm({ title: 'Delete?', description: 'For good.', cancelText: 'Keep', variant: 'destructive' });
    expect(button('cancel').textContent).toBe('Keep');
    expect(document.activeElement).toBe(button('cancel'));
    expect(document.getElementById(dialog().getAttribute('aria-describedby')!)!.textContent).toBe('For good.');
    button('cancel').click();
    expect(await first).toBe(false);
    const second = confirm('Delete?');
    dialog().close();
    expect(await second).toBe(false);
  });
});
