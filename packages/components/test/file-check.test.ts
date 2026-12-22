import { describe, expect, it } from 'vitest';
import { acceptsFile, checkFiles, formatBytes } from '../src/file-upload/file-check';

const file = (name: string, type: string, size = 1) => new File([new Uint8Array(size)], name, { type });

describe('file checks', () => {
  it('matches extensions, types and wildcards like the accept attribute', () => {
    expect(acceptsFile(file('A.PNG', 'image/png'), 'image/*')).toBe(true);
    expect(acceptsFile(file('a.csv', ''), '.txt, .csv')).toBe(true);
    expect(acceptsFile(file('a.pdf', 'application/pdf'), 'application/pdf')).toBe(true);
    expect(acceptsFile(file('image.txt', 'text/plain'), 'image/*,.png')).toBe(false);
    expect(acceptsFile(file('a', ''), '')).toBe(true);
  });

  it('counts only accepted files toward the limit and explains the rest', () => {
    const { accepted, errors } = checkFiles([file('a.exe', ''), file('b.txt', '', 2000), file('c.txt', ''), file('d.txt', '')], 1, { accept: '.txt', maxSize: 1024, maxFiles: 2 });
    expect(accepted.map((f) => f.name)).toEqual(['c.txt']);
    expect(errors).toEqual(['a.exe is not an accepted file type.', 'b.txt is larger than 1 KB.', 'd.txt was not added. The limit is 2 files.']);
  });

  it('formats sizes', () => {
    expect([formatBytes(0), formatBytes(1536), formatBytes(5 * 1024 * 1024)]).toEqual(['0 B', '1.5 KB', '5 MB']);
  });
});
