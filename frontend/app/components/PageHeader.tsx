import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  intro?: string;
}

/** Shared header for the section pages: big serif title over a Greek key rule. */
const PageHeader: React.FC<PageHeaderProps> = ({ title, intro }) => (
  <header className="mb-12 md:mb-16">
    <Link
      href="/"
      className="group inline-flex items-center gap-2 font-sans text-xs uppercase tracking-[0.2em] text-lab-text/60 hover:text-lab-accent transition-colors mb-8"
    >
      <ArrowLeft size={13} className="group-hover:-translate-x-1 transition-transform" /> Home
    </Link>
    <h1 className="font-serif text-5xl sm:text-6xl md:text-7xl text-lab-text uppercase tracking-tight leading-none">
      {title}
    </h1>
    {intro && (
      <p className="font-sans text-sm md:text-base text-lab-text/65 leading-relaxed max-w-xl mt-5">{intro}</p>
    )}
    <div className="greek-key h-4 mt-8 text-lab-accent/50 [mask-size:16px_16px]" aria-hidden="true" />
  </header>
);

export default PageHeader;
