'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import Halftone, { loadImage, type HalftonePaint } from './Halftone';

// Alexander on Bucephalus, detail of the Alexander Mosaic (public domain, Wikimedia Commons)
const paintRider: HalftonePaint = async (ctx, cols, rows) => {
  const img = await loadImage('/hero/bucephalus.webp');
  const scale = Math.max(cols / img.width, rows / img.height);
  const w = img.width * scale;
  const h = img.height * scale;
  // Keep the face in view when the panel is wide and short
  ctx.drawImage(img, (cols - w) * 0.3, (rows - h) * 0.3, w, h);
};

/** Homepage feature for the newest post: halftone mosaic beside the summary. */
const LatestWriteup: React.FC = () => (
  <Link
    href="/blog/xtron_self_evolving_harness"
    className="group grid md:grid-cols-[2fr_3fr] bg-lab-card border border-lab-accent/15 hover:border-lab-accent/50 transition-colors overflow-hidden"
  >
    <div className="relative h-56 md:h-auto md:min-h-[22rem] border-b md:border-b-0 md:border-r border-lab-accent/15">
      <Halftone paint={paintRider} cell={5} floor={0} className="absolute inset-0 w-full h-full text-lab-accent" />
    </div>
    <div className="flex flex-col p-8 md:p-10">
      <span className="font-sans text-[11px] uppercase tracking-[0.2em] text-lab-accent">
        Work in progress · Dec 2026
      </span>
      <h3 className="font-serif text-3xl md:text-[2.6rem] text-lab-text mt-4 mb-4 leading-[1.05] tracking-tight">
        Xtron: building a self&#8209;evolving coding harness
      </h3>
      <p className="font-sans text-sm md:text-base text-lab-text/65 leading-relaxed">
        A harness that learns from its own session logs. The self-evolving part hasn&apos;t proven a fix yet, but one plain rule cut the biggest session&apos;s cost by about half.
      </p>
      <div className="greek-key h-3 mt-8 mb-6 text-lab-accent/40 [mask-size:12px_12px]" aria-hidden="true" />
      <span className="mt-auto inline-flex items-center gap-2 font-sans text-xs uppercase tracking-[0.2em] text-lab-text group-hover:text-lab-accent transition-colors">
        Read the write-up
        <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>
    </div>
  </Link>
);

export default LatestWriteup;
