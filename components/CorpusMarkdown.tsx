import { createElement, type ReactNode } from 'react';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';

type MarkdownNode = {
  type: string;
  tagName?: string;
  value?: string;
  children?: MarkdownNode[];
  properties?: Record<string, unknown>;
};

const markdown = unified().use(remarkParse).use(remarkGfm).use(remarkRehype);
const allowedElements = new Set([
  'p', 'em', 'strong', 'del', 'blockquote', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'ul', 'ol', 'li', 'a', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'code', 'pre',
  'br', 'hr', 'sup', 'section', 'span', 'img', 'input',
]);

function safeHref(href: unknown, resolveRecord: (href: string) => string | undefined) {
  if (typeof href !== 'string' || /[\u0000-\u0020\u007f\\]/.test(href)) return undefined;
  if (href.startsWith('#')) return href;
  const record = resolveRecord(href);
  if (record) return record;
  try {
    const url = new URL(href);
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.href;
  } catch {
    // Relative links to an unknown location remain readable as text.
  }
}

function render(node: MarkdownNode, key: number, resolveRecord: (href: string) => string | undefined): ReactNode {
  if (node.type === 'text') return node.value ?? '';
  const children = node.children?.map((child, index) => render(child, index, resolveRecord));
  const tag = node.tagName;
  if (node.type !== 'element' || !tag || !allowedElements.has(tag)) return null;
  const properties = node.properties ?? {};
  if (tag === 'img') return typeof properties.alt === 'string' && properties.alt ? <span key={key}>{properties.alt}</span> : null;
  if (tag === 'input') return properties.checked ? '☑ ' : '☐ ';
  const props: Record<string, unknown> = { key };
  if (typeof properties.id === 'string' && properties.id.startsWith('user-content-')) props.id = properties.id;
  if (tag === 'a') {
    const href = safeHref(properties.href, resolveRecord);
    if (!href) return <span key={key}>{children}</span>;
    props.href = href;
    if (href.startsWith('http')) props.rel = 'noreferrer';
    if (typeof properties.title === 'string') props.title = properties.title;
    if (typeof properties.ariaLabel === 'string') props['aria-label'] = properties.ariaLabel;
  }
  if (tag === 'ol' && typeof properties.start === 'number') props.start = properties.start;
  if (tag === 'th') props.scope = 'col';
  // Keep the metadata title as the reading's single level-one heading.
  const element = createElement(tag === 'h1' ? 'h2' : tag, props, children?.length ? children : undefined);
  return tag === 'table' ? <div key={key} style={{ overflowX: 'auto' }}>{element}</div> : element;
}

export function CorpusMarkdown({ body, resolveRecord }: { body: string; resolveRecord: (href: string) => string | undefined }) {
  const tree = markdown.runSync(markdown.parse(body)) as MarkdownNode;
  return <>{tree.children?.map((node, index) => render(node, index, resolveRecord))}</>;
}
