const WORDS_PER_MINUTE = 400;

function stripHtmlTags(text: string): string {
  let output = '';
  let cursor = 0;
  while (cursor < text.length) {
    const start = text.indexOf('<', cursor);
    if (start === -1) return output + text.slice(cursor);
    const end = text.indexOf('>', start + 1);
    if (end === -1 || end === start + 1) {
      output += text.slice(cursor, start + 1);
      cursor = start + 1;
      continue;
    }
    output += `${text.slice(cursor, start)} `;
    cursor = end + 1;
  }
  return output;
}

function stripMarkdownLinks(text: string): string {
  let output = '';
  let cursor = 0;
  while (cursor < text.length) {
    const start = text.indexOf('[', cursor);
    if (start === -1) return output + text.slice(cursor);
    const labelEnd = text.indexOf(']', start + 1);
    if (labelEnd === -1 || text[labelEnd + 1] !== '(') {
      output += text.slice(cursor, start + 1);
      cursor = start + 1;
      continue;
    }
    const targetEnd = text.indexOf(')', labelEnd + 2);
    if (targetEnd === -1) {
      output += text.slice(cursor, start + 1);
      cursor = start + 1;
      continue;
    }
    output += `${text.slice(cursor, start)} `;
    cursor = targetEnd + 1;
  }
  return output;
}

export function getReadingTime(body: string | undefined): number {
  if (!body) {
    return 1;
  }

  const withoutFences = body.replace(/```[\s\S]*?```/g, ' ').replace(/~~~[\s\S]*?~~~/g, ' ');
  const text = stripMarkdownLinks(stripHtmlTags(withoutFences)).replace(/[#>*_`~|[\]()!-]/g, ' ');

  const cjkCount = (text.match(/[㐀-鿿]/g) ?? []).length;
  const wordCount = (text.replace(/[㐀-鿿]/g, ' ').match(/[A-Za-z0-9]+/g) ?? []).length;

  return Math.max(1, Math.ceil((cjkCount + wordCount * 2) / WORDS_PER_MINUTE));
}
