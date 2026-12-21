'use client';

import React from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeHighlight from 'rehype-highlight';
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
        .obsidian-theme {
          @apply max-w-none;
          line-height: 1.6;
        }

        /* HEADINGS - Clear hierarchy with breathing room */
        .markdown-content h1 {
          font-family: var(--font-serif), 'EB Garamond', serif;
          font-weight: 700;
          font-size: 1.575rem;
          line-height: 1.1;
          margin-top: 1em;
          margin-bottom: 0.5em;
          color: #2d2d2d;
          border-bottom: none;
          padding-bottom: 0;
          letter-spacing: -0.03em;
        }

        .markdown-content h1:first-child {
          margin-top: 0;
          margin-bottom: 1rem;
        }

        @media (min-width: 768px) {
          .markdown-content h1 {
            font-size: 2.7rem;
          }
        }

        @media (min-width: 1024px) {
          .markdown-content h1 {
            font-size: 2.925rem;
          }
        }

        .markdown-content h2 {
          font-family: var(--font-serif), 'EB Garamond', serif;
          font-weight: 600;
          font-size: 1.17rem;
          line-height: 1.3;
          margin-top: 2.5rem;
          margin-bottom: 1rem;
          color: #2d2d2d;
          border-bottom: 1px solid #e8e8e8;
          padding-bottom: 0.3rem;
          letter-spacing: -0.01em;
        }

        @media (min-width: 768px) {
          .markdown-content h2 {
            font-size: 1.665rem;
          }
        }

        .markdown-content h3 {
          font-family: var(--font-serif), 'EB Garamond', serif;
          font-weight: 600;
          font-size: 0.95rem;
          line-height: 1.4;
          margin-top: 2rem;
          margin-bottom: 0.75rem;
          color: #3d3d3d;
        }

        @media (min-width: 768px) {
          .markdown-content h3 {
            font-size: 1.305rem;
          }
        }

        .markdown-content h4 {
          font-family: var(--font-serif), 'EB Garamond', serif;
          font-weight: 500;
          font-size: 0.9rem;
          line-height: 1.4;
          margin-top: 2em;
          margin-bottom: 0.5em;
          color: #4d4d4d;
        }

        @media (min-width: 768px) {
          .markdown-content h4 {
            font-size: 1.125rem;
          }
        }

        /* PARAGRAPHS */
        .markdown-content p {
          @apply font-sans;
          font-size: 0.85rem;
          line-height: 1.8;
          margin-bottom: 1.25rem;
          color: #3d3d3d;
        }

        @media (min-width: 768px) {
          .markdown-content p {
            font-size: 0.9563rem;
          }
        }

        /* STRONG & EM */
        .markdown-content strong {
          font-weight: 600;
          color: #2d2d2d;
        }

        .markdown-content em {
          font-style: italic;
          color: #5d5d5d;
        }

        /* CODE */
        .markdown-content code {
          font-family: 'JetBrains Mono', 'Fira Code', 'Consolas', monospace;
          font-size: 0.9em;
          background: rgba(0, 0, 0, 0.05);
          color: #eb5757;
          padding: 0.15em 0.4em;
          border-radius: 4px;
        }

        .markdown-content pre {
          background: #1e1e2e;
          border-radius: 8px;
          padding: 1.2em;
          margin: 2rem 0;
          overflow-x: auto;
        }

        .markdown-content pre code {
          font-family: 'JetBrains Mono', 'Fira Code', 'Consolas', monospace;
          background: transparent;
          color: #cdd6f4;
          padding: 0;
          font-size: 0.78rem;
          line-height: 1.6;
          border-radius: 0;
        }

        @media (min-width: 768px) {
          .markdown-content pre code {
            font-size: 0.855rem;
          }
        }

        /* LISTS */
        .markdown-content ul,
        .markdown-content ol {
          @apply font-sans;
          margin: 1.5rem 0;
          padding-left: 1.5em;
          font-size: 0.85rem;
          line-height: 1.8;
        }

        @media (min-width: 768px) {
          .markdown-content ul,
          .markdown-content ol {
            font-size: 0.9563rem;
          }
        }

        .markdown-content ul {
          list-style-type: disc;
        }

        .markdown-content ol {
          list-style-type: decimal;
        }

        .markdown-content li {
          margin-bottom: 0.4em;
          color: #3d3d3d;
        }

        .markdown-content li::marker {
          color: #999;
        }

        .markdown-content li > p {
          margin-bottom: 0.4em;
        }

        .markdown-content li ul,
        .markdown-content li ol {
          margin-top: 0.4em;
          margin-bottom: 0.4em;
        }

        /* BLOCKQUOTES */
        .markdown-content blockquote {
          background: rgba(0, 0, 0, 0.02);
          border-left: 3px solid #a0a0a0;
          padding: 0.8rem 1em;
          margin: 1.5rem 0;
          font-style: italic;
          color: #5d5d5d;
        }

        /* LINKS */
        .markdown-content a {
          color: #6366f1;
          text-decoration: none;
          border-bottom: 1px solid #6366f1;
          transition: all 0.2s;
        }

        .markdown-content a:hover {
          border-bottom: 2px solid #6366f1;
          color: #4f46e5;
        }

        /* HORIZONTAL RULES */
        .markdown-content hr {
          border: none;
          border-top: 2px solid #e8e8e8;
          margin: 3rem 0;
        }

        /* IMAGES */
        .markdown-content img {
          max-width: 100%;
          height: auto;
          border-radius: 8px;
          margin: 2rem auto;
          display: block;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }

        /* TABLES */
        .markdown-content .table-scroll {
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
          margin: 2rem 0;
        }

        .markdown-content .table-scroll table {
          margin: 0;
        }

        @media (max-width: 640px) {
          .markdown-content .table-scroll th,
          .markdown-content .table-scroll td {
            padding: 0.55rem 0.6rem !important;
            font-size: 0.8rem;
            line-height: 1.35;
          }
        }

        .markdown-content table {
          width: 100%;
          border-collapse: collapse;
          margin: 2rem 0;
          font-size: 0.9rem;
          border: 2px solid #d0d0d0;
          border-radius: 8px;
          overflow: hidden;
          background: white;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
        }

        .markdown-content th {
          font-family: var(--font-serif), 'EB Garamond', serif;
          background: #2d2d2d;
          color: white;
          padding: 1rem 1.25rem;
          text-align: left;
          font-weight: 600;
          font-size: 0.855rem;
          border-right: 1px solid #404040;
        }

        .markdown-content th:last-child {
          border-right: none;
        }

        .markdown-content td {
          padding: 1rem 1.25rem;
          border-bottom: 1px solid #e0e0e0;
          border-right: 1px solid #e8e8e8;
          background: white;
          color: #2a2a2a;
        }

        .markdown-content td:last-child {
          border-right: none;
        }

        .markdown-content tbody tr:nth-child(even) td {
          background: #f9f9f9;
        }

        .markdown-content tbody tr:hover td {
          background: #f0f0f0;
        }

        .markdown-content tbody tr:last-child td {
          border-bottom: none;
        }

        /* MATH/LATEX */
        .markdown-content .katex {
          font-size: 1.15em;
        }

        .markdown-content .katex-display {
          background: #f9f9f9;
          border-radius: 6px;
          padding: 1.5rem;
          margin: 2rem 0;
          overflow-x: auto;
          border: 1px solid #e8e8e8;
        }

        .markdown-content .katex-inline {
          padding: 0 0.2rem;
        }

        /* CODE BLOCKS - Special styling */
        .markdown-content pre.language-plaintext,
        .markdown-content pre.language- {
          background: #fafafa;
          border: 1px solid #e0e0e0;
          color: #2d2d2d;
        }

        .markdown-content pre.language-plaintext code,
        .markdown-content pre.language- code {
          color: #2d2d2d;
        }

        /* DARK MODE — the rules above are tuned for the light palette;
           these re-map the text, borders and surfaces that would otherwise
           stay dark-on-dark. */
        .dark .markdown-content h1,
        .dark .markdown-content h2,
        .dark .markdown-content h3,
        .dark .markdown-content h4,
        .dark .markdown-content h5,
        .dark .markdown-content h6,
        .dark .markdown-content strong {
          color: #f0e9e0;
        }

        .dark .markdown-content,
        .dark .markdown-content p,
        .dark .markdown-content li,
        .dark .markdown-content td,
        .dark .markdown-content th {
          color: #d8cfc4;
        }

        .dark .markdown-content h2 {
          border-bottom-color: rgba(240, 233, 224, 0.12);
        }

        .dark .markdown-content hr {
          border-top-color: rgba(240, 233, 224, 0.12);
        }

        .dark .markdown-content a {
          color: #c98a4b;
          border-bottom-color: #c98a4b;
        }

        .dark .markdown-content a:hover {
          color: #dda76d;
          border-bottom-color: #dda76d;
        }

        .dark .markdown-content blockquote {
          background: rgba(255, 255, 255, 0.03);
          border-left-color: #c98a4b;
        }

        .dark .markdown-content blockquote p {
          color: #bdb3a6;
        }

        .dark .markdown-content :not(pre) > code {
          background: rgba(255, 255, 255, 0.07);
          color: #e6a4a4;
        }

        .dark .markdown-content pre.language-plaintext,
        .dark .markdown-content pre.language-,
        .dark .markdown-content pre.language-plaintext code,
        .dark .markdown-content pre.language- code {
          background: #16120f;
          border-color: rgba(240, 233, 224, 0.12);
          color: #d8cfc4;
        }

        .dark .markdown-content table td,
        .dark .markdown-content table th {
          border-color: rgba(240, 233, 224, 0.12);
        }

        .dark .markdown-content em {
          color: #e6ddd2;
        }

        .dark .markdown-content table {
          background: #241f1a;
          border-color: rgba(240, 233, 224, 0.14);
          box-shadow: none;
        }

        .dark .markdown-content th {
          background: #120f0c;
          color: #f0e9e0;
        }

        .dark .markdown-content td {
          background: #241f1a;
          color: #e6ddd2;
        }

        .dark .markdown-content tbody tr:nth-child(even) td {
          background: #2b251f;
        }

        .dark .markdown-content tbody tr:hover td {
          background: #332b24;
        }

        .dark .markdown-content img {
          border-color: rgba(240, 233, 224, 0.12);
        }
      `}</style>
    </div>
  );
};

export default BlogContent;
