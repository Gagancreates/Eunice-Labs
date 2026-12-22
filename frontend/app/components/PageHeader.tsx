import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  intro?: string;
}

/** Shared header for the section pages: big serif title over a Greek key rule. */
const PageHeader: React.FC<PageHeaderProps> = ({ title, intro }) => (
  <header className="mb-8 md:mb-10">
    <Link
      href="/"
      className="group inline-flex items-center gap-2 font-sans text-xs uppercase tracking-[0.2em] text-lab-text/60 hover:text-lab-accent transition-colors mb-6"
    >
      <ArrowLeft size={13} className="group-hover:-translate-x-1 transition-transform" /> Home
    </Link>
    <h1 className="font-serif text-4xl md:text-5xl text-lab-text uppercase tracking-tight leading-none">
      {title}
    </h1>
    {intro && (
      <p className="font-sans text-sm md:text-base text-lab-text/65 leading-relaxed max-w-xl mt-3">{intro}</p>
    )}
    <div className="greek-key h-3 mt-6 text-lab-accent/50 [mask-size:12px_12px]" aria-hidden="true" />
  </header>
);

export default PageHeader;
