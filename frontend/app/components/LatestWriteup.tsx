'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import blogAudio from '../lib/blogAudio.json';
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

// The post's opening paragraph as two waveforms: the real voice above the line, the model's below it
const paintVoices: HalftonePaint = (ctx, cols, rows, { solid }) => {
  const mid = Math.round(rows / 2);
  const count = Math.floor((cols - 8) / 2);
  const left = Math.floor((cols - count * 2 + 1) / 2);
  const level = (bars: number[], i: number) => {
    const part = bars.slice(Math.floor((i * bars.length) / count), Math.ceil(((i + 1) * bars.length) / count));
    return Math.max(1, Math.round((Math.max(...part) / 100) ** 1.6 * rows * 0.4));
  };
  ctx.fillStyle = solid;
  ctx.globalAlpha = 0.12;
  ctx.fillRect(0, 0, cols, rows);
  for (let i = 0; i < count; i++) {
    const x = left + i * 2;
    const real = level(blogAudio['voice-real'].bars, i);
    const model = level(blogAudio['voice-ours'].bars, i);
    ctx.globalAlpha = 0.85;
    ctx.fillRect(x, mid - real, 1, real);
    ctx.globalAlpha = 0.45;
    ctx.fillRect(x, mid + 1, 1, model);
  }
  ctx.globalAlpha = 1;
};

const writeups = [
  {
    href: '/blog/voice_finetune',
    date: 'Dec 2026',
    title: 'I fine\u2011tuned a model to speak like me',
    summary:
      "I recorded myself for about thirty minutes and trained a model on it. The first version had my voice and an American accent. My family can't tell the final one from me.",
    paint: paintVoices,
  },
  {
    href: '/blog/xtron_self_evolving_harness',
    date: 'Dec 2026',
    title: 'Xtron: building a self\u2011evolving coding harness',
    summary:
      "A harness that learns from its own session logs. The self-evolving part hasn't proven a fix yet, but one plain rule cut the biggest session's cost by about half.",
    paint: paintRider,
  },
];

/** Homepage features for the newest posts: a halftone picture beside each summary. */
const LatestWriteup: React.FC = () => (
  <div className="space-y-6 md:space-y-8">
    {writeups.map(({ href, date, title, summary, paint }) => (
      <Link
        key={href}
        href={href}
        className="group grid md:grid-cols-[2fr_3fr] bg-lab-card border border-lab-accent/15 hover:border-lab-accent/50 transition-colors overflow-hidden"
      >
        <div className="relative h-56 md:h-auto md:min-h-[22rem] border-b md:border-b-0 md:border-r border-lab-accent/15">
          <Halftone paint={paint} cell={5} floor={0} className="absolute inset-0 w-full h-full text-lab-accent" />
        </div>
        <div className="flex flex-col p-8 md:p-10">
          <span className="font-sans text-[11px] uppercase tracking-[0.2em] text-lab-accent">{date}</span>
          <h3 className="font-serif text-3xl md:text-[2.6rem] text-lab-text mt-4 mb-4 leading-[1.05] tracking-tight">
            {title}
          </h3>
          <p className="font-sans text-sm md:text-base text-lab-text/65 leading-relaxed">{summary}</p>
          <div className="greek-key h-3 mt-8 mb-6 text-lab-accent/40 [mask-size:12px_12px]" aria-hidden="true" />
          <span className="mt-auto inline-flex items-center gap-2 font-sans text-xs uppercase tracking-[0.2em] text-lab-text group-hover:text-lab-accent transition-colors">
            Read the write-up
            <ArrowUpRight size={14} className="transition-transform" />
          </span>
        </div>
      </Link>
    ))}
  </div>
);

export default LatestWriteup;
