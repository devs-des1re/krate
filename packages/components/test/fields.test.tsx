import { describe, expect, it, vi } from 'vitest';
import { Input } from '../src/input/input';
import { Textarea } from '../src/textarea/textarea';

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
});
