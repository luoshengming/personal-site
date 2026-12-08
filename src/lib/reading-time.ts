const WORDS_PER_MINUTE = 400;

export function getReadingTime(body: string | undefined): number {
  if (!body) {
    return 1;
  }

  const text = body
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/~~~[\s\S]*?~~~/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/[#>*_`~|[\]()!-]/g, " ");

  const cjkCount = (text.match(/[㐀-鿿]/g) ?? []).length;
  const wordCount = (text.replace(/[㐀-鿿]/g, " ").match(/[A-Za-z0-9]+/g) ?? [])
    .length;

  return Math.max(1, Math.ceil((cjkCount + wordCount * 2) / WORDS_PER_MINUTE));
}
