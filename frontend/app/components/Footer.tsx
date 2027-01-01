import React from 'react';

const links = [
  { name: 'GitHub', href: 'https://github.com/Gagancreates' },
  { name: 'Hugging Face', href: 'https://huggingface.co/Eunice-Labs' },
];

/** Shared site footer — keeps the wording and spacing identical on every page. */
const Footer: React.FC = () => (
  <footer className="px-6 lg:px-[8vw] py-3 flex flex-col items-center gap-2 text-center md:grid md:grid-cols-[1fr_auto_1fr] md:gap-4 border-t border-lab-accent/10">
    <p className="font-serif text-lab-text/60 italic md:order-2">
      &ldquo;Purpose of Knowledge is Application&rdquo;
    </p>
    <nav aria-label="Elsewhere" className="flex items-center gap-6 md:order-1">
      {links.map((link) => (
        <a
          key={link.name}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          className="font-sans text-xs tracking-widest uppercase text-lab-text/60 border-b border-lab-accent/30 pb-0.5 hover:text-lab-accent hover:border-lab-accent transition-colors"
        >
          {link.name}
        </a>
      ))}
    </nav>
    <p className="font-sans text-[0.7rem] lg:text-xs text-lab-text/40 tracking-widest uppercase leading-relaxed whitespace-nowrap md:order-3 md:text-right">
      MIT Licensed. © {new Date().getFullYear()} Eunice Labs.
    </p>
  </footer>
);

export default Footer;
