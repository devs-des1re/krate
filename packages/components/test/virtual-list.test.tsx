import { expect, test } from 'vitest';
import { VirtualList } from '../src/virtual-list/virtual-list';
import { virtualRange } from '../src/virtual-list/virtual-range';

test('virtualRange covers the view, the overscan and nothing outside the list', () => {
  expect(virtualRange(0, 100, 20, 1000, 2)).toEqual({ start: 0, end: 7 });
  expect(virtualRange(1010, 100, 20, 1000, 2)).toEqual({ start: 48, end: 58 });
  expect(virtualRange(19900, 100, 20, 1000, 2)).toEqual({ start: 993, end: 1000 });
  expect(virtualRange(19900, 100, 20, 3, 1)).toEqual({ start: 1, end: 3 });
  expect(virtualRange(500, 100, 20, 0, 2)).toEqual({ start: 0, end: 0 });
});

test('VirtualList renders a few rows of many and says where they are', () => {
  const el = VirtualList({ items: Array.from({ length: 10000 }, (_, i) => i), rowHeight: 20, height: 100, renderRow: (n) => `row ${n}` }) as HTMLElement;
  const rows = el.querySelectorAll<HTMLElement>('[role=listitem]');
  expect(rows).toHaveLength(10);
  expect(rows[3]!.textContent).toBe('row 3');
  expect(rows[3]!.getAttribute('aria-posinset')).toBe('4');
  expect(rows[3]!.getAttribute('aria-setsize')).toBe('10000');
});
