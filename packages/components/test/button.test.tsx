import { describe, expect, it, vi } from 'vitest';
import { Button } from '../src/button/button';

function click(el: Element): Event {
  document.body.append(el);
  const event = new MouseEvent('click', { bubbles: true, cancelable: true });
  el.dispatchEvent(event);
  return event;
}

describe('Button', () => {
  it('ignores clicks and shows a spinner while loading', () => {
    const onClick = vi.fn();
    const el = Button({ children: 'Save', loading: true, type: 'submit', onClick }) as HTMLElement;
    expect(click(el).defaultPrevented).toBe(true);
    expect(onClick).not.toHaveBeenCalled();
    expect(el.getAttribute('aria-busy')).toBe('true');
    expect(el.querySelector('.krate-button-spinner')!.getAttribute('aria-hidden')).toBe('true');
    expect(el.textContent).toBe('Save');
  });

  it('works as usual when it is not loading', () => {
    const onClick = vi.fn();
    const el = Button({ children: 'Save', loading: false, onClick }) as HTMLElement;
    click(el);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(el.hasAttribute('aria-busy')).toBe(false);
    expect(el.querySelector('.krate-button-spinner')).toBeNull();
  });

  it('takes an accessible name', () => {
    const named = Button({ size: 'icon', 'aria-label': 'Close' }) as HTMLElement;
    expect(named.getAttribute('aria-label')).toBe('Close');
    expect((Button({ children: 'Save' }) as HTMLElement).hasAttribute('aria-label')).toBe(false);
  });
});
