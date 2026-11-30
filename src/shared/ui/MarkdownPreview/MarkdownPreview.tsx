import { Fragment, type ReactNode } from 'react';
import { parseMarkdown, type MarkdownBlockNode, type MarkdownInlineNode } from '../../lib/markdown';
import styles from './MarkdownPreview.module.css';

interface MarkdownPreviewProps {
  content: string;
  emptyText?: string;
}

function renderInlineNodes(nodes: readonly MarkdownInlineNode[], keyPrefix: string): ReactNode[] {
  return nodes.map((node, index) => {
    const key = `${keyPrefix}-${index}`;
    switch (node.type) {
      case 'text':
        return <Fragment key={key}>{node.text}</Fragment>;
      case 'code':
        return (
          <code key={key} className={styles.code}>
            {node.text}
          </code>
        );
      case 'bold':
        return <strong key={key}>{renderInlineNodes(node.children, key)}</strong>;
      case 'italic':
        return <em key={key}>{renderInlineNodes(node.children, key)}</em>;
      case 'link':
        return (
          <a
            key={key}
            href={node.href}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.link}
          >
            {renderInlineNodes(node.children, key)}
          </a>
        );
    }
  });
}

function renderBlock(block: MarkdownBlockNode, index: number): ReactNode {
  const key = `block-${index}`;
  switch (block.type) {
    case 'heading': {
      const children = renderInlineNodes(block.children, key);
      if (block.level === 1) {
        return (
          <h1 key={key} className={styles.h1}>
            {children}
          </h1>
        );
      }
      if (block.level === 2) {
        return (
          <h2 key={key} className={styles.h2}>
            {children}
          </h2>
        );
      }
      return (
        <h3 key={key} className={styles.h3}>
          {children}
        </h3>
      );
    }
    case 'unordered-list':
      return (
        <ul key={key} className={styles.list}>
          {block.items.map((item, itemIdx) => (
            <li key={`${key}-li-${itemIdx}`}>{renderInlineNodes(item, `${key}-li-${itemIdx}`)}</li>
          ))}
        </ul>
      );
    case 'ordered-list':
      return (
        <ol key={key} className={styles.list}>
          {block.items.map((item, itemIdx) => (
            <li key={`${key}-li-${itemIdx}`}>{renderInlineNodes(item, `${key}-li-${itemIdx}`)}</li>
          ))}
        </ol>
      );
    case 'paragraph':
      return (
        <p key={key} className={styles.paragraph}>
          {renderInlineNodes(block.children, key)}
        </p>
      );
  }
}

export function MarkdownPreview({
  content,
  emptyText = 'Нотаток поки що немає.',
}: MarkdownPreviewProps) {
  const blocks = parseMarkdown(content);

  if (blocks.length === 0) {
    return <p className={styles.empty}>{emptyText}</p>;
  }

  return <div className={styles.markdown}>{blocks.map(renderBlock)}</div>;
}
