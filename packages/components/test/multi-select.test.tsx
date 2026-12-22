import { afterEach, expect, test } from 'vitest';
import { MultiSelect } from '../src/multi-select/multi-select';

afterEach(() => {
  document.body.innerHTML = '';
});

test('MultiSelect starts with its default values and submits each under the name', () => {
  const form = document.createElement('form');
  form.append(MultiSelect({ name: 'lang', label: 'Languages', options: [{ value: 'ts', label: 'TypeScript' }, { value: 'go' }], defaultValue: ['go', 'ts'] }) as Node);
  document.body.append(form);
  expect(new FormData(form).getAll('lang')).toEqual(['go', 'ts']);
  expect(Array.from(form.querySelectorAll('.krate-multi-select-tag')).map((el) => el.textContent)).toEqual(['go', 'TypeScript']);
  const input = form.querySelector('[role=combobox]')!;
  expect(document.getElementById(input.getAttribute('aria-controls')!)!.getAttribute('role')).toBe('listbox');
  expect(document.getElementById(input.getAttribute('aria-describedby')!)!.textContent).toBe('Selected: go, TypeScript');
});
