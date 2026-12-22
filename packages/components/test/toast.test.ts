import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { toast } from '../src/toast/toast-api';

const region = () => document.querySelector('.krate-toaster')!;
const visible = () =>
  Array.from(document.querySelectorAll<HTMLElement>('.krate-toast'))
    .filter((el) => !el.hidden)
    .map((el) => el.querySelector('.krate-toast-title')!.textContent);

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  toast.dismiss();
  toast.limit(3);
  vi.useRealTimers();
});

describe('toast', () => {
  it('goes away after its duration and stays with 0', () => {
    toast('short');
    toast({ title: 'long', duration: 0 });
    vi.advanceTimersByTime(4999);
    expect(visible()).toEqual(['short', 'long']);
    vi.advanceTimersByTime(1);
    expect(visible()).toEqual(['long']);
  });

  it('waits while the pointer is over the toasts and then continues', () => {
    toast('a');
    vi.advanceTimersByTime(4000);
    region().dispatchEvent(new Event('pointerenter'));
    vi.advanceTimersByTime(60000);
    expect(visible()).toEqual(['a']);
    region().dispatchEvent(new Event('pointerleave'));
    vi.advanceTimersByTime(999);
    expect(visible()).toEqual(['a']);
    vi.advanceTimersByTime(1);
    expect(visible()).toEqual([]);
  });

  it('waits while a toast has the focus', async () => {
    toast('a');
    document.querySelector<HTMLElement>('.krate-toast-close')!.focus();
    vi.advanceTimersByTime(60000);
    expect(visible()).toEqual(['a']);
    (document.activeElement as HTMLElement).blur();
    await Promise.resolve();
    vi.advanceTimersByTime(5000);
    expect(visible()).toEqual([]);
  });

  it('shows the newest toasts and brings older ones back when there is room', () => {
    toast.limit(2);
    toast({ title: 'a', duration: 100 });
    toast('b');
    const c = toast('c');
    expect(visible()).toEqual(['b', 'c']);
    vi.advanceTimersByTime(1000);
    c.dismiss();
    expect(visible()).toEqual(['a', 'b']);
    vi.advanceTimersByTime(100);
    expect(visible()).toEqual(['b']);
  });

  it('runs the action and closes, unless the action prevents that', () => {
    const undo = vi.fn();
    toast({ title: 'Deleted', action: { label: 'Undo', onClick: undo } });
    const button = document.querySelector<HTMLButtonElement>('.krate-toast-action')!;
    expect(button.textContent).toBe('Undo');
    button.click();
    expect(undo).toHaveBeenCalledTimes(1);
    expect(visible()).toEqual([]);

    const retry = toast({ title: 'Failed', action: { label: 'Retry', onClick: (e) => (e.preventDefault(), retry.update('Retrying')) } });
    document.querySelector<HTMLButtonElement>('.krate-toast-action')!.click();
    expect(visible()).toEqual(['Retrying']);
  });

  it('updates in place, by handle or by id, and restarts the time', () => {
    const saving = toast({ id: 'save', title: 'Saving', description: 'Wait' });
    const el = document.getElementById('save');
    vi.advanceTimersByTime(4000);
    saving.update({ title: 'Saved', variant: 'success' });
    expect(document.getElementById('save')).toBe(el);
    expect(el!.dataset.variant).toBe('success');
    expect(el!.textContent).toContain('Wait');
    vi.advanceTimersByTime(4000);
    toast({ id: 'save', title: 'Again' });
    expect(visible()).toEqual(['Again']);
    expect(el!.textContent).not.toContain('Wait');
    vi.advanceTimersByTime(5000);
    expect(visible()).toEqual([]);
    saving.update('late');
    expect(visible()).toEqual([]);
  });

  it('turns one toast from loading into the result', async () => {
    let finish!: (n: number) => void;
    const work = new Promise<number>((resolve) => (finish = resolve));
    const result = toast.promise(work, { loading: 'Saving', success: (n) => `Saved ${n}`, error: 'Failed' });
    const el = document.querySelector<HTMLElement>('.krate-toast')!;
    expect(el.querySelector('.krate-toast-spinner')).not.toBeNull();
    vi.advanceTimersByTime(60000);
    expect(visible()).toEqual(['Saving']);
    finish(3);
    expect(await result).toBe(3);
    expect(visible()).toEqual(['Saved 3']);
    expect(document.querySelector('.krate-toast')).toBe(el);
    expect(el.dataset.variant).toBe('success');
    vi.advanceTimersByTime(5000);
    expect(visible()).toEqual([]);
  });

  it('shows the error and still rejects for the caller', async () => {
    const work = () => Promise.reject(new Error('offline'));
    await expect(toast.promise(work, { loading: 'Saving', success: 'Saved', error: (e) => (e as Error).message })).rejects.toThrow('offline');
    expect(visible()).toEqual(['offline']);
    expect(document.querySelector('.krate-toast')!.getAttribute('role')).toBe('alert');
  });
});
