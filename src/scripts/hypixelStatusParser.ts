const TIMESTAMP_LINE_PATTERN = /^[A-Z][a-z]{2}\s+\d{1,2},\s+\d{2}:\d{2}\s+[A-Z]{2,5}$/u;

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&nbsp;/giu, " ")
    .replace(/&amp;/giu, "&")
    .replace(/&lt;/giu, "<")
    .replace(/&gt;/giu, ">")
    .replace(/&quot;/giu, '"')
    .replace(/&#39;|&apos;/giu, "'")
    .replace(/&#(\d+);/gu, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/giu, (_, hex: string) => String.fromCodePoint(Number.parseInt(hex, 16)));
}

function parseStatusUpdates(content?: string, contentSnippet?: string): string[] {
  if (content !== undefined) {
    const paragraphs = [...content.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/giu)];
    if (paragraphs.length > 0) {
      return paragraphs
        .map(([, body = ""]) =>
          decodeHtmlEntities(
            body
              .replace(/<small\b[^>]*>[\s\S]*?<\/small>/giu, "")
              .replace(/<br\s*\/?>/giu, " ")
              .replace(/<[^>]+>/gu, "")
          )
            .replace(/\s+/gu, " ")
            .trim()
        )
        .filter((update) => update.length > 0 && !TIMESTAMP_LINE_PATTERN.test(update));
    }
  }

  if (contentSnippet === undefined) return [];
  return contentSnippet
    .split(/\r?\n/u)
    .map((line) => line.replace(/\s+/gu, " ").trim())
    .filter((line) => line.length > 0 && !TIMESTAMP_LINE_PATTERN.test(line));
}

export default parseStatusUpdates;
