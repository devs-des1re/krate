import { expect, test } from 'vitest';
import { Form } from '../src/form/form';

test('Form.ErrorSummary links to each invalid field and stays empty without errors', () => {
  const el = Form.ErrorSummary({ errors: [{ id: 'email', message: 'Enter an email' }, { id: 'name', message: 'Enter a name' }] }) as HTMLElement;
  expect(el.getAttribute('role')).toBe('alert');
  expect(Array.from(el.querySelectorAll('a')).map((a) => [a.getAttribute('href'), a.textContent])).toEqual([
    ['#email', 'Enter an email'],
    ['#name', 'Enter a name'],
  ]);
  expect((Form.ErrorSummary({ errors: [] }) as HTMLElement).querySelector('.krate-form-errors')).toBeNull();
});
