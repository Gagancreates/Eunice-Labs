import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Download } from 'lucide-react';
import fs from 'fs';
import path from 'path';
import BlogContent from '../../components/BlogContent';
import Navigation from '../../components/Navigation';
import Footer from '../../components/Footer';

const title = 'Voice Cloning Reading Script';
const description = 'The 15-minute script I read to record training data for a model of my own voice.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/resources/voice-reading-script' },
  openGraph: { title: `${title} | Eunice Labs`, description, url: '/resources/voice-reading-script' },
};

export default function ReadingScriptPage() {
  // The page and the download are the same file
  const script = fs.readFileSync(path.join(process.cwd(), 'public', 'voice-reading-script.md'), 'utf8');

  return (
    <div className="min-h-screen text-lab-text">
      <Navigation />

      <article className="max-w-[48rem] mx-auto px-6 pt-7 pb-16 md:pt-32">
        <header className="mb-6 flex flex-wrap justify-between gap-4 font-sans text-xs uppercase tracking-[0.2em]">
          <Link
            href="/blog/voice_finetune"
            className="inline-flex items-center gap-2 text-lab-text/60 hover:text-lab-accent transition-colors"
          >
            <ArrowLeft size={13} /> The post
          </Link>
          <a
            href="/voice-reading-script.md"
            download
            className="inline-flex items-center gap-2 text-lab-accent hover:text-lab-text transition-colors"
          >
            <Download size={13} /> Download
          </a>
        </header>

        <BlogContent content={script} />
      </article>

      <Footer />
    </div>
  );
}
