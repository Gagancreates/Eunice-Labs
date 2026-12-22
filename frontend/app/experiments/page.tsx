import React from 'react';
import type { Metadata } from 'next';
import Navigation from '../components/Navigation';
import PageHeader from '../components/PageHeader';
import EntryList from '../components/EntryList';
import Footer from '../components/Footer';

export const metadata: Metadata = {
  title: 'Experiments',
  description:
    'Interactive systems and research artifacts built at Eunice Labs — from deep learning foundations to agent experiments.',
  alternates: { canonical: '/experiments' },
  openGraph: {
    title: 'Experiments | Eunice Labs',
    description: 'Interactive systems and research artifacts built at Eunice Labs.',
    url: '/experiments',
    images: ['/opengraph-image.png'],
  },
};

interface Experiment {
  title: string;
  status: string;
  description: string;
  href: string;
}

const experiments: Experiment[] = [
  {
    title: 'A Voice Model That Speaks Like Me',
    status: 'Live',
    description:
      'A LoRA on VoxCPM2, trained on 23 minutes of one voice until it no longer needed a reference clip. With audio comparisons, an eval that can hear an accent, and an API on Modal.',
    href: '/blog/voice_finetune',
  },
  {
    title: 'Xtron — A Self-Evolving Coding Harness',
    status: 'In progress',
    description:
      'A Pi extension that learns from its own session logs and trials small fixes on and off. Early results: the learner has proven nothing yet, while shortening long chats saved about 53%.',
    href: '/blog/xtron_self_evolving_harness',
  },
  {
    title: 'Deep Learning & LLMs — Interactive',
    status: 'Live',
    description:
      'An interactive path through the foundations — tensors to Transformers in 8 lessons, with live visualisations and playgrounds.',
    href: '/learn',
  },
];

export default function ExperimentsPage() {
  return (
    <div className="min-h-screen text-lab-text">
      <Navigation />

      <main className="max-w-4xl mx-auto px-6 pt-7 pb-16 md:pt-36 md:pb-24">
        <PageHeader
          title="Experiments"
        />

        <EntryList
          entries={experiments.map((exp) => ({
            key: exp.href,
            title: exp.title,
            description: exp.description,
            href: exp.href,
          }))}
        />
      </main>

      <Footer />
    </div>
  );
}
