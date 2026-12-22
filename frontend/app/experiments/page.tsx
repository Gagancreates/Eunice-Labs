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
    title: 'Deep Learning & LLMs — Interactive',
    status: 'Live',
    description:
      'An interactive path through the foundations — tensors to Transformers in 8 lessons, with live visualisations and playgrounds.',
    href: '/learn',
  },
  {
    title: 'Xtron — A Self-Evolving Coding Harness',
    status: 'In progress',
    description:
      'A Pi extension that learns from its own session logs and trials small fixes on and off. Early results: the learner has proven nothing yet, while shortening long chats saved about 53%.',
    href: '/blog/xtron_self_evolving_harness',
  },
];

export default function ExperimentsPage() {
  return (
    <div className="min-h-screen text-lab-text">
      <Navigation />

      <main className="max-w-4xl mx-auto px-6 pt-7 pb-16 md:pt-36 md:pb-24">
        <PageHeader
          title="Experiments"
          art={{ src: '/hero/bucephalus.webp', focusX: 0.4, focusY: 0.3 }}
        />

        <EntryList
          entries={experiments.map((exp) => ({
            key: exp.href,
            title: exp.title,
            description: exp.description,
            meta: exp.status,
            href: exp.href,
          }))}
        />
      </main>

      <Footer />
    </div>
  );
}
