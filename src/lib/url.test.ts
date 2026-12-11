import { describe, expect, it } from 'vitest';
import { absoluteUrl, withBase } from '@/lib/url';

describe('withBase', () => {
  it('keeps absolute and hash URLs', () => {
    expect(withBase('https://example.com/a')).toBe('https://example.com/a');
    expect(withBase('#main')).toBe('#main');
  });

  it('prefixes root-relative paths', () => {
    expect(withBase('/notes/')).toBe('/notes/');
    expect(withBase('/')).toBe('/');
  });
});

describe('absoluteUrl', () => {
  it('resolves against the site origin', () => {
    expect(absoluteUrl('/notes/', 'https://luoshengming.com')).toBe(
      'https://luoshengming.com/notes/',
    );
  });
});
