export type MarkdownInlineNode =
  | { type: 'text'; text: string }
  | { type: 'bold'; children: MarkdownInlineNode[] }
  | { type: 'italic'; children: MarkdownInlineNode[] }
  | { type: 'code'; text: string }
  | { type: 'link'; href: string; children: MarkdownInlineNode[] };

export type MarkdownBlockNode =
  | { type: 'heading'; level: 1 | 2 | 3; children: MarkdownInlineNode[] }
  | { type: 'unordered-list'; items: MarkdownInlineNode[][] }
  | { type: 'ordered-list'; items: MarkdownInlineNode[][] }
  | { type: 'paragraph'; children: MarkdownInlineNode[] };

const HEADING_RE = /^(#{1,3})\s+(.+)$/;
const UNORDERED_ITEM_RE = /^[-*]\s+(.+)$/;
const ORDERED_ITEM_RE = /^\d+\.\s+(.+)$/;

/**
 * Validate a link URL for Markdown rendering, allowing only HTTP and HTTPS schemes.
 * Rejects javascript:, data:, vbscript:, file:, and malformed URLs.
 */
export function sanitizeMarkdownUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (trimmed.length === 0) {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    if ((parsed.protocol === 'http:' || parsed.protocol === 'https:') && Boolean(parsed.hostname)) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Parse inline Markdown tokens (`code`, **bold**, *italic*, [label](url)) left-to-right.
 */
export function parseInlineMarkdown(text: string): MarkdownInlineNode[] {
  const nodes: MarkdownInlineNode[] = [];
  let cursor = 0;

  const pushText = (chunk: string) => {
    if (chunk.length === 0) {
      return;
    }
    const prev = nodes[nodes.length - 1];
    if (prev && prev.type === 'text') {
      prev.text += chunk;
    } else {
      nodes.push({ type: 'text', text: chunk });
    }
  };

  while (cursor < text.length) {
    const ch = text[cursor];

    // Inline code: `...`
    if (ch === '`') {
      const closeIdx = text.indexOf('`', cursor + 1);
      if (closeIdx > cursor + 1) {
        nodes.push({ type: 'code', text: text.slice(cursor + 1, closeIdx) });
        cursor = closeIdx + 1;
        continue;
      }
    }

    // Bold: **...**
    if (ch === '*' && text[cursor + 1] === '*') {
      const closeIdx = text.indexOf('**', cursor + 2);
      if (closeIdx > cursor + 2) {
        nodes.push({
          type: 'bold',
          children: parseInlineMarkdown(text.slice(cursor + 2, closeIdx)),
        });
        cursor = closeIdx + 2;
        continue;
      }
    }

    // Italic: *...*
    if (ch === '*') {
      const closeIdx = text.indexOf('*', cursor + 1);
      if (closeIdx > cursor + 1) {
        nodes.push({
          type: 'italic',
          children: parseInlineMarkdown(text.slice(cursor + 1, closeIdx)),
        });
        cursor = closeIdx + 1;
        continue;
      }
    }

    // Link: [label](url) with balanced parenthesis tracking inside url
    if (ch === '[') {
      const labelEnd = text.indexOf(']', cursor + 1);
      if (labelEnd > cursor + 1 && text[labelEnd + 1] === '(') {
        let depth = 1;
        let pos = labelEnd + 2;
        while (pos < text.length && depth > 0) {
          if (text[pos] === '(') {
            depth += 1;
          } else if (text[pos] === ')') {
            depth -= 1;
            if (depth === 0) {
              break;
            }
          }
          pos += 1;
        }
        if (depth === 0 && pos > labelEnd + 2) {
          const label = text.slice(cursor + 1, labelEnd);
          const rawUrl = text.slice(labelEnd + 2, pos);
          const safeUrl = sanitizeMarkdownUrl(rawUrl);
          if (safeUrl) {
            nodes.push({
              type: 'link',
              href: safeUrl,
              children: parseInlineMarkdown(label),
            });
          } else {
            // Neutralize unsafe URL scheme by keeping only safe label text
            pushText(label);
          }
          cursor = pos + 1;
          continue;
        }
      }
    }

    pushText(ch ?? '');
    cursor += 1;
  }

  return nodes;
}

/**
 * Parse simple block Markdown (headings #, ##, ###, unordered/ordered lists, paragraphs).
 * Raw HTML tags are treated purely as plain text strings to guarantee XSS safety.
 */
export function parseMarkdown(source: string): MarkdownBlockNode[] {
  const normalized = source.replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');
  const blocks: MarkdownBlockNode[] = [];

  let index = 0;
  while (index < lines.length) {
    const rawLine = lines[index] ?? '';
    const trimmed = rawLine.trim();

    if (trimmed.length === 0) {
      index += 1;
      continue;
    }

    const headingMatch = HEADING_RE.exec(trimmed);
    if (headingMatch) {
      const hashes = headingMatch[1] ?? '#';
      const content = headingMatch[2] ?? '';
      const level = Math.min(3, Math.max(1, hashes.length)) as 1 | 2 | 3;
      blocks.push({
        type: 'heading',
        level,
        children: parseInlineMarkdown(content.trim()),
      });
      index += 1;
      continue;
    }

    if (UNORDERED_ITEM_RE.test(trimmed)) {
      const items: MarkdownInlineNode[][] = [];
      while (index < lines.length) {
        const itemMatch = UNORDERED_ITEM_RE.exec((lines[index] ?? '').trim());
        if (!itemMatch) {
          break;
        }
        items.push(parseInlineMarkdown((itemMatch[1] ?? '').trim()));
        index += 1;
      }
      blocks.push({ type: 'unordered-list', items });
      continue;
    }

    if (ORDERED_ITEM_RE.test(trimmed)) {
      const items: MarkdownInlineNode[][] = [];
      while (index < lines.length) {
        const itemMatch = ORDERED_ITEM_RE.exec((lines[index] ?? '').trim());
        if (!itemMatch) {
          break;
        }
        items.push(parseInlineMarkdown((itemMatch[1] ?? '').trim()));
        index += 1;
      }
      blocks.push({ type: 'ordered-list', items });
      continue;
    }

    const paragraphLines: string[] = [];
    while (index < lines.length) {
      const current = (lines[index] ?? '').trim();
      if (
        current.length === 0 ||
        HEADING_RE.test(current) ||
        UNORDERED_ITEM_RE.test(current) ||
        ORDERED_ITEM_RE.test(current)
      ) {
        break;
      }
      paragraphLines.push(current);
      index += 1;
    }
    blocks.push({
      type: 'paragraph',
      children: parseInlineMarkdown(paragraphLines.join(' ')),
    });
  }

  return blocks;
}
