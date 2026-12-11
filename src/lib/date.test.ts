import { describe, expect, it } from 'vitest';
import { archiveYear, formatDate } from '@/lib/date';

describe('formatDate', () => {
  it('formats in the site timezone', () => {
    expect(formatDate(new Date('2026-11-12T00:00:00Z'))).toBe('2026.11.12');
  });

  it('keeps the Shanghai date across the UTC boundary', () => {
    expect(formatDate(new Date('2026-11-11T16:30:00Z'))).toBe('2026.11.12');
  });
});

it("files a New Year's note under its displayed Shanghai year", () => {
  const published = new Date('2026-12-31T16:30:00Z');
  expect(archiveYear(published)).toBe('2027');
  expect(formatDate(published)).toBe('2027.01.01');
});
