import { describe, expect, it, vi } from 'vitest';
import { Input } from '../src/input/input';
import { Textarea } from '../src/textarea/textarea';
import { TEXTAREA_SCRIPT } from '../src/textarea/textarea-script';

describe('Input', () => {
  it('passes native, aria and data attributes to the element', () => {
    const el = Input({ name: 'age', type: 'number', min: 1, max: 9, step: 2, pattern: '[0-9]+', maxLength: 3, required: true, readonly: true, 'aria-describedby': 'help', 'data-x': 'y' }) as HTMLInputElement;
    expect(el.min).toBe('1');
    expect(el.max).toBe('9');
    expect(el.step).toBe('2');
    expect(el.getAttribute('pattern')).toBe('[0-9]+');
    expect(el.maxLength).toBe(3);
    expect(el.required).toBe(true);
    expect(el.readOnly).toBe(true);
    expect(el.getAttribute('aria-describedby')).toBe('help');
    expect(el.getAttribute('data-x')).toBe('y');
  });

  it('keeps its own class and defaults to text', () => {
    const el = Input({ class: 'a', className: 'b' }) as HTMLInputElement;
    expect(el.className).toBe('krate-input a b');
    expect(el.type).toBe('text');
  });

  it('calls onChange', () => {
    const onChange = vi.fn();
    const el = Input({ onChange }) as HTMLInputElement;
    document.body.append(el);
    el.value = 'x';
    el.dispatchEvent(new Event('input', { bubbles: true }));
    expect(onChange).toHaveBeenCalled();
  });
});

describe('Textarea', () => {
  it('passes native and aria attributes to the element', () => {
    const el = Textarea({ value: 'text', maxLength: 20, 'aria-invalid': 'true', className: 'b' }) as HTMLTextAreaElement;
    expect(el.value).toBe('text');
    expect(el.getAttribute('rows')).toBe('3');
    expect(el.maxLength).toBe(20);
    expect(el.getAttribute('aria-invalid')).toBe('true');
    expect(el.className).toBe('krate-textarea b');
  });

  it('stays a plain textarea unless it grows or counts', () => {
    expect((Textarea({}) as HTMLElement).tagName).toBe('TEXTAREA');
    const el = Textarea({ id: 'bio', showCount: true, autoGrow: true, maxLength: 10, defaultValue: 'abc', 'aria-describedby': 'help' }) as HTMLElement;
    const field = el.querySelector('textarea')!;
    expect(el.querySelector('.krate-textarea-count')!.textContent).toBe('3 / 10');
    expect(field.getAttribute('aria-describedby')).toBe('help krate-count-bio');
    expect(field.hasAttribute('data-autogrow')).toBe(true);
  });

  it('updates the count while typing', () => {
    new Function(TEXTAREA_SCRIPT)();
    const el = Textarea({ id: 'note', showCount: true, maxLength: 10 }) as HTMLElement;
    document.body.append(el);
    const field = el.querySelector('textarea')!;
    field.value = 'hello';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    expect(el.querySelector('.krate-textarea-count')!.textContent).toBe('5 / 10');
  });
});
