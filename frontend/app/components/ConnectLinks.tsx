import React from 'react';
import { ArrowUpRight } from 'lucide-react';

const LINKS = [
  {
    label: 'Email',
    value: 'gagan@eunicelabs.com',
    note: 'Collaborations & inquiries',
    href: 'mailto:gagan@eunicelabs.com',
  },
  {
    label: 'Hugging Face',
    value: 'Eunice-Labs',
    note: 'Models, datasets & open research',
    href: 'https://huggingface.co/Eunice-Labs',
  },
  {
    label: 'GitHub',
    value: 'Gagancreates',
    note: 'Code for every experiment',
    href: 'https://github.com/Gagancreates',
  },
];

/** Contact rows in the same ruled, serif style as Current Focus. */
const ConnectLinks: React.FC = () => (
  <ul className="border-y border-lab-accent/20 divide-y divide-lab-accent/20">
    {LINKS.map(({ label, value, note, href }) => {
      const external = href.startsWith('http');
      return (
        <li key={label}>
          <a
            href={href}
            {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            className="group grid grid-cols-[1fr_auto] md:grid-cols-[10rem_1fr_auto] items-center gap-x-6 gap-y-1 py-6 md:py-8"
          >
            <span className="font-sans text-[11px] uppercase tracking-[0.2em] text-lab-accent">{label}</span>
            <span className="col-start-1 md:col-start-2 font-serif text-2xl md:text-4xl text-lab-text tracking-tight break-all group-hover:text-lab-accent transition-colors">
              {value}
              <span className="block md:inline md:ml-4 font-sans text-sm text-lab-text/50 tracking-normal break-normal">
                {note}
              </span>
            </span>
            <ArrowUpRight
              aria-hidden="true"
              className="row-start-1 row-span-2 md:row-span-1 col-start-2 md:col-start-3 w-6 h-6 md:w-8 md:h-8 text-lab-text/40 group-hover:text-lab-accent transition-all group-hover:translate-x-1 group-hover:-translate-y-1"
            />
          </a>
        </li>
      );
    })}
  </ul>
);

export default ConnectLinks;
