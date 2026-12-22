'use client';

import React from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeHighlight from 'rehype-highlight';
import { renderFigure } from './BlogFigures';
import './blogFigures.css';
import 'katex/dist/katex.min.css';
import 'highlight.js/styles/github-dark.css';

interface BlogContentProps {
  content: string;
}

// An image can carry a phone-sized version in its markdown title:
// ![alt](/blog-images/chart.svg "mobile:/blog-images/chart.mobile.svg")
const markdownComponents: Components = {
  img: ({ src, alt, title }) => {
    const source = typeof src === 'string' ? src : undefined;
    const mobile = title?.startsWith('mobile:') ? title.slice('mobile:'.length).trim() : undefined;
    const img = (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={source} alt={alt ?? ''} title={mobile ? undefined : title} loading="lazy" />
    );
    if (!mobile) return img;
    return (
      <picture>
        <source media="(max-width: 640px)" srcSet={mobile} />
        {img}
      </picture>
    );
  },
  // Fenced blocks such as ```voices and ```bars are drawn as figures (see BlogFigures.tsx)
  pre: ({ children }) => {
    const code = React.isValidElement<{ className?: string; children?: React.ReactNode }>(children) ? children.props : undefined;
    const language = code?.className?.match(/language-(\w+)/)?.[1];
    const figure = typeof code?.children === 'string' ? renderFigure(language, code.children) : null;
    return figure ?? <pre>{children}</pre>;
  },
  // Wide tables scroll sideways on phones instead of squashing their columns
  table: ({ children }) => (
    <div className="table-scroll">
      <table>{children}</table>
    </div>
  ),
};

const BlogContent: React.FC<BlogContentProps> = ({ content }) => {
  return (
    <div className="obsidian-theme">
      <div className="markdown-content">
        <ReactMarkdown
          remarkPlugins={[remarkGfm, remarkMath]}
          rehypePlugins={[rehypeKatex, rehypeHighlight]}
          components={markdownComponents}
        >
          {content}
        </ReactMarkdown>
      </div>

      <style jsx global>{`
        .markdown-content {
          --ink: var(--lab-text);
          --accent: var(--lab-accent);
          --rule: color-mix(in srgb, var(--lab-accent) 22%, transparent);
          --soft: color-mix(in srgb, var(--lab-text) 4%, transparent);
          color: color-mix(in srgb, var(--ink) 82%, transparent);
        }

        /* HEADINGS */
        .markdown-content h1,
        .markdown-content h2,
        .markdown-content h3,
        .markdown-content h4 {
          font-family: var(--font-serif), 'EB Garamond', serif;
          color: var(--ink);
          letter-spacing: -0.01em;
        }

        .markdown-content h1 {
          font-weight: 400;
          font-size: 2rem;
          line-height: 1.1;
          letter-spacing: -0.02em;
          margin: 0 0 2rem;
          padding-bottom: 1.5rem;
          border-bottom: 1px solid var(--rule);
        }

        @media (min-width: 768px) {
          .markdown-content h1 {
            font-size: 2.75rem;
          }
        }

        .markdown-content h2 {
          font-weight: 500;
          font-size: 1.5rem;
          line-height: 1.25;
          margin: 3rem 0 1rem;
          padding-top: 1.25rem;
          border-top: 1px solid var(--rule);
        }

        @media (min-width: 768px) {
          .markdown-content h2 {
            font-size: 1.75rem;
          }
        }

        .markdown-content h3 {
          font-weight: 500;
          font-size: 1.25rem;
          line-height: 1.35;
          margin: 2.25rem 0 0.75rem;
        }

        .markdown-content h4 {
          font-family: var(--font-sans), sans-serif;
          font-weight: 600;
          font-size: 0.7rem;
          text-transform: uppercase;
          letter-spacing: 0.18em;
          color: var(--accent);
          margin: 2rem 0 0.5rem;
        }

        /* BODY */
        .markdown-content p,
        .markdown-content ul,
        .markdown-content ol {
          font-family: var(--font-sans), sans-serif;
          font-size: 0.95rem;
          line-height: 1.75;
        }

        @media (min-width: 768px) {
          .markdown-content p,
          .markdown-content ul,
          .markdown-content ol {
            font-size: 1rem;
          }
        }

        .markdown-content p {
          margin-bottom: 1.25rem;
        }

        .markdown-content strong {
          font-weight: 600;
          color: var(--ink);
        }

        .markdown-content em {
          font-style: italic;
        }

        /* LISTS */
        .markdown-content ul,
        .markdown-content ol {
          margin: 1.25rem 0;
          padding-left: 1.4em;
        }

        .markdown-content ul {
          list-style-type: disc;
        }

        .markdown-content ol {
          list-style-type: decimal;
        }

        .markdown-content li {
          margin-bottom: 0.4em;
        }

        .markdown-content li::marker {
          color: var(--accent);
        }

        .markdown-content li > p {
          margin-bottom: 0.4em;
        }

        .markdown-content li ul,
        .markdown-content li ol {
          margin: 0.4em 0;
        }

        /* LINKS */
        .markdown-content a {
          color: var(--accent);
          text-decoration: none;
          border-bottom: 1px solid color-mix(in srgb, var(--accent) 40%, transparent);
          transition: border-color 0.2s;
        }

        .markdown-content a:hover {
          border-bottom-color: var(--accent);
        }

        /* BLOCKQUOTES */
        .markdown-content blockquote {
          border-left: 2px solid var(--accent);
          padding: 0.25rem 0 0.25rem 1.25rem;
          margin: 1.75rem 0;
        }

        .markdown-content blockquote p {
          font-family: var(--font-serif), 'EB Garamond', serif;
          font-style: italic;
          font-size: 1.15rem;
          line-height: 1.55;
          color: var(--ink);
        }

        .markdown-content blockquote p:last-child {
          margin-bottom: 0;
        }

        /* CODE */
        .markdown-content code {
          font-family: 'JetBrains Mono', 'Fira Code', 'Consolas', monospace;
          font-size: 0.85em;
        }

        .markdown-content :not(pre) > code {
          background: var(--soft);
          color: var(--accent);
          padding: 0.12em 0.35em;
          border-radius: 3px;
        }

        .markdown-content pre {
          background: #1e1915;
          border: 1px solid var(--rule);
          border-radius: 4px;
          padding: 1.1em 1.2em;
          margin: 1.75rem 0;
          overflow-x: auto;
        }

        .markdown-content pre code {
          background: transparent;
          color: #ece3d8;
          padding: 0;
          font-size: 0.8rem;
          line-height: 1.6;
        }

        .markdown-content pre.language-plaintext,
        .markdown-content pre.language- {
          background: var(--soft);
        }

        .markdown-content pre.language-plaintext code,
        .markdown-content pre.language- code {
          color: var(--ink);
        }

        /* RULES */
        .markdown-content hr {
          border: none;
          height: 1px;
          background: var(--rule);
          margin: 2.5rem 0;
        }

        /* IMAGES */
        .markdown-content img {
          max-width: 100%;
          height: auto;
          margin: 2rem auto;
          display: block;
          border-radius: 4px;
        }

        /* TABLES: ruled like the site's lists, no heavy header bar */
        .markdown-content .table-scroll {
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
          margin: 2rem 0;
        }

        .markdown-content table {
          width: 100%;
          border-collapse: collapse;
          font-family: var(--font-sans), sans-serif;
          font-size: 0.875rem;
          margin: 0;
        }

        .markdown-content th {
          font-size: 0.68rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.14em;
          color: var(--accent);
          text-align: left;
          padding: 0.6rem 0.9rem 0.6rem 0;
          border-bottom: 1px solid var(--accent);
        }

        .markdown-content td {
          padding: 0.7rem 0.9rem 0.7rem 0;
          border-bottom: 1px solid var(--rule);
          vertical-align: top;
          color: color-mix(in srgb, var(--ink) 85%, transparent);
        }

        .markdown-content tbody tr:hover td {
          background: var(--soft);
        }

        @media (max-width: 640px) {
          .markdown-content th,
          .markdown-content td {
            padding: 0.5rem 0.6rem 0.5rem 0;
            font-size: 0.8rem;
            line-height: 1.35;
          }
        }

        /* MATH */
        .markdown-content .katex {
          font-size: 1.1em;
        }

        /* Long inline math scrolls inside its paragraph instead of widening the page on phones */
        .markdown-content p:has(.katex) {
          overflow-x: auto;
          overflow-y: hidden;
        }

        .markdown-content .katex-display {
          background: var(--soft);
          border-left: 2px solid var(--rule);
          padding: 1rem 1.25rem;
          margin: 1.75rem 0;
          overflow-x: auto;
          overflow-y: hidden;
        }
      `}</style>
    </div>
  );
};

export default BlogContent;
