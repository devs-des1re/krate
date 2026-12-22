export interface NumberFormatter {
  format: (value: number) => string;
  parse: (text: string) => number | null;
}

export function numberFormatter(locale: string, options?: Intl.NumberFormatOptions): NumberFormatter {
  const output = new Intl.NumberFormat(locale, options);
  const plain = new Intl.NumberFormat(locale, { useGrouping: false });
  const decimal = new Intl.NumberFormat(locale, { minimumFractionDigits: 1 }).formatToParts(1.5).find((p) => p.type === 'decimal')!.value;
  const digits = Array.from({ length: 10 }, (_, i) => plain.format(i));
  const scale = options && options.style === 'percent' ? 100 : 1;

  return {
    format: (value) => output.format(value),
    parse: (text) => {
      let clean = '';
      for (const char of text) {
        const digit = digits.indexOf(char);
        if (digit !== -1) clean += digit;
        else if (/[0-9]/.test(char)) clean += char;
        else if (char === decimal) clean += '.';
        else if (/[-\u2212(]/.test(char) && !clean) clean = '-';
      }
      if (!/\d/.test(clean)) return null;
      const value = Number(clean);
      return Number.isNaN(value) ? null : Number((value / scale).toPrecision(15));
    },
  };
}

export function clampNumber(value: number, min?: number, max?: number): number {
  if (max !== undefined && value > max) value = max;
  if (min !== undefined && value < min) value = min;
  return value;
}

export function stepNumber(value: number | null, by: number, min?: number, max?: number): number {
  if (value === null) return clampNumber(by > 0 ? (min ?? 0) : (max ?? 0), min, max);
  const decimals = (n: number) => (String(n).split('.')[1] || '').length;
  return clampNumber(Number((value + by).toFixed(Math.min(20, Math.max(decimals(value), decimals(by))))), min, max);
}
