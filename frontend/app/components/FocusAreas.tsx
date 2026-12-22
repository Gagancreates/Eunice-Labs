import React from 'react';
import Link from 'next/link';

const linkClass =
  'border-b border-lab-accent/30 hover:border-lab-accent hover:text-lab-accent transition-colors';

const AREAS: { letter: string; title: string; body: React.ReactNode }[] = [
  {
    letter: 'Α',
    title: 'Agent harnesses',
    body: 'How the loop, context and memory around a model shape an agent’s cost and reliability.',
  },
  {
    letter: 'Β',
    title: 'Self-improvement',
    body: (
      <>
        Whether a harness can get better from its own logs.{' '}
        <Link href="/blog/xtron_self_evolving_harness" className={linkClass}>
          Xtron
        </Link>{' '}
        is our ongoing experiment.
      </>
    ),
  },
  {
    letter: 'Γ',
    title: 'Reinforcement learning',
    body: 'How reasoning and coding agents are trained, from policy gradients to GRPO.',
  },
];

/** The three research threads, numbered with Greek letters. */
const FocusAreas: React.FC = () => (
  <div className="grid md:grid-cols-3 border-y border-lab-accent/20 md:divide-x divide-y md:divide-y-0 divide-lab-accent/20">
    {AREAS.map(({ letter, title, body }) => (
      <div key={title} className="py-8 md:py-10 md:px-8 first:md:pl-0 last:md:pr-0">
        <span lang="el" className="block font-serif text-5xl md:text-6xl text-lab-accent leading-none">
          {letter}
        </span>
        <h3 className="font-serif text-xl md:text-2xl text-lab-text mt-5 mb-3">{title}</h3>
        <p className="font-sans text-sm text-lab-text/65 leading-relaxed">{body}</p>
      </div>
    ))}
  </div>
);

export default FocusAreas;
