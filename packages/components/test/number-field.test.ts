import { describe, expect, it } from 'vitest';
import { clampNumber, numberFormatter, stepNumber } from '../src/number-field/number-format';

describe('numberFormatter', () => {
  it('reads back what it writes', () => {
    const cases: [string, Intl.NumberFormatOptions | undefined, number][] = [
      ['en-US', undefined, 1234567.5],
      ['de-DE', { style: 'currency', currency: 'EUR' }, -1234.56],
      ['fr-FR', undefined, 9876543.21],
      ['en-IN', undefined, 1234567],
      ['ar-EG', undefined, 1234.5],
      ['en-US', { style: 'percent', maximumFractionDigits: 1 }, 0.125],
      ['en-US', { style: 'currency', currency: 'USD', currencySign: 'accounting' }, -5],
    ];
    for (const [locale, options, value] of cases) {
      const { format, parse } = numberFormatter(locale, options);
      expect(parse(format(value)), locale).toBe(value);
    }
  });

  it('gives null for text without a number', () => {
    const { parse } = numberFormatter('en-US');
    expect(parse('')).toBeNull();
    expect(parse('-')).toBeNull();
    expect(parse('abc')).toBeNull();
    expect(parse('1.2.3')).toBeNull();
  });
});

describe('steps', () => {
  it('adds without floating point noise and stays in range', () => {
    expect(stepNumber(0.1, 0.2)).toBe(0.3);
    expect(stepNumber(9.95, 0.1, 0, 10)).toBe(10);
    expect(stepNumber(1, -5, 0)).toBe(0);
    expect(stepNumber(null, 1, 3)).toBe(3);
    expect(clampNumber(5)).toBe(5);
  });
});
