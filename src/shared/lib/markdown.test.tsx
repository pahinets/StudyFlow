import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MarkdownPreview } from '../ui';
import { parseInlineMarkdown, parseMarkdown, sanitizeMarkdownUrl } from './markdown';

describe('markdown parser & XSS-safe renderer', () => {
  it('parses headings, lists, bold, italic, inline code and safe links', () => {
    const md = [
      '# Головний план',
      '## Підзаголовок',
      '- **Важливо:** перевірити [документацію](https://example.com/docs)',
      '- Другий пункт з `npm test` і *курсивом*',
      '1. Перший крок',
      '2. Другий крок',
    ].join('\n');

    const blocks = parseMarkdown(md);
    expect(blocks.map((b) => b.type)).toEqual([
      'heading',
      'heading',
      'unordered-list',
      'ordered-list',
    ]);

    render(<MarkdownPreview content={md} />);

    expect(screen.getByRole('heading', { level: 1, name: 'Головний план' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Підзаголовок' })).toBeInTheDocument();
    expect(screen.getByText('Важливо:').tagName).toBe('STRONG');
    expect(screen.getByText('курсивом').tagName).toBe('EM');
    expect(screen.getByText('npm test').tagName).toBe('CODE');

    const link = screen.getByRole('link', { name: 'документацію' });
    expect(link).toHaveAttribute('href', 'https://example.com/docs');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('escapes raw HTML/script payloads and neutralizes javascript:/data: links (XSS protection)', () => {
    expect(sanitizeMarkdownUrl('javascript:alert(1)')).toBeNull();
    expect(sanitizeMarkdownUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(sanitizeMarkdownUrl('https://github.com/studyflow')).toBe(
      'https://github.com/studyflow',
    );

    const inlineNodes = parseInlineMarkdown('[Клік](javascript:alert(1))');
    expect(inlineNodes).toEqual([{ type: 'text', text: 'Клік' }]);

    const malicious = [
      '<script>alert("xss")</script>',
      '<img src="x" onerror="alert(1)" />',
      'Текст із [пасткою](javascript:alert(1)) та [data](data:text/html,evil)',
    ].join('\n\n');

    const { container } = render(<MarkdownPreview content={malicious} />);

    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('img')).toBeNull();
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByText('<script>alert("xss")</script>')).toBeInTheDocument();
    expect(screen.getByText(/пасткою/)).toBeInTheDocument();
  });
});
