import { describe, expect, it } from 'vitest';
import { getReadingTime } from '@/lib/reading-time';

describe('getReadingTime', () => {
  it('returns at least one minute for empty content', () => {
    expect(getReadingTime(undefined)).toBe(1);
    expect(getReadingTime('')).toBe(1);
  });

  it('counts CJK characters', () => {
    expect(getReadingTime('中'.repeat(400))).toBe(1);
    expect(getReadingTime('中'.repeat(401))).toBe(2);
  });

  it('weights latin words as two units', () => {
    expect(getReadingTime(Array.from({ length: 200 }, () => 'word').join(' '))).toBe(1);
    expect(getReadingTime(Array.from({ length: 201 }, () => 'word').join(' '))).toBe(2);
  });

  it('preserves incomplete markup while removing complete tags and links', () => {
    expect(getReadingTime('<> [未完成 <标签 [链接](https://example.com)')).toBe(1);
    expect(getReadingTime(`word ${'<'.repeat(12000)}`)).toBe(1);
  });

  it('ignores code fences, links and markup', () => {
    const content = [
      '# 标题',
      '```ts',
      'const answer = 42;',
      '```',
      '[链接](https://example.com)',
      '<p>段落</p>',
    ].join('\n');

    expect(getReadingTime(content)).toBe(1);
  });
});
