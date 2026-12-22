import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export interface Entry {
  key: string;
  title: string;
  description: string;
  /** Small label above the title: a date, status or type */
  meta: string;
  href: string;
}

const ROMAN: [number, string][] = [
  [10, 'X'],
  [9, 'IX'],
  [5, 'V'],
  [4, 'IV'],
  [1, 'I'],
];

export const roman = (n: number) => {
  let out = '';
  for (const [value, numeral] of ROMAN) {
    while (n >= value) {
      out += numeral;
      n -= value;
    }
  }
  return out;
};

/** One numbered, ruled row; internal links stay in the tab, external ones open a new one. */
export const EntryRow: React.FC<{ entry: Entry; index: number }> = ({ entry, index }) => {
  const external = entry.href.startsWith('http');
  const className =
    'group grid grid-cols-[3rem_1fr_auto] md:grid-cols-[4.5rem_1fr_auto] gap-x-4 py-7 md:py-8 border-b border-lab-accent/20';
  const body = (
    <>
      <span className="font-serif text-xl md:text-2xl text-lab-accent leading-none pt-1">{roman(index + 1)}</span>
      <div className="min-w-0">
        <span className="block font-sans text-[11px] uppercase tracking-[0.2em] text-lab-text/45 mb-2">
          {entry.meta}
        </span>
        <h2 className="font-serif text-xl md:text-3xl text-lab-text leading-snug tracking-tight group-hover:text-lab-accent transition-colors">
          {entry.title}
        </h2>
        <p className="font-sans text-sm text-lab-text/60 leading-relaxed mt-2 max-w-2xl">{entry.description}</p>
      </div>
      <ArrowUpRight
        aria-hidden="true"
        className="w-5 h-5 md:w-6 md:h-6 mt-1 text-lab-text/30 group-hover:text-lab-accent transition-all group-hover:translate-x-1 group-hover:-translate-y-1"
      />
    </>
  );
  return external ? (
    <a href={entry.href} target="_blank" rel="noopener noreferrer" className={className}>
      {body}
    </a>
  ) : (
    <Link href={entry.href} className={className}>
      {body}
    </Link>
  );
};

/** Numbered list in the homepage's ruled style. */
const EntryList: React.FC<{ entries: Entry[] }> = ({ entries }) => (
  <div className="border-t border-lab-accent/20">
    {entries.map((entry, i) => (
      <EntryRow key={entry.key} entry={entry} index={i} />
    ))}
  </div>
);

export default EntryList;
