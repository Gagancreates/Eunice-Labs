'use client';

import React from 'react';
import Navigation from './components/Navigation';
import Section from './components/Section';
import Footer from './components/Footer';
import FooterBanner from './components/FooterBanner';
import Hero from './components/Hero';
import LatestWriteup from './components/LatestWriteup';
import FocusAreas from './components/FocusAreas';
import ConnectLinks from './components/ConnectLinks';

const App: React.FC = () => {
  return (
    <div className="min-h-screen text-lab-text font-sans selection:bg-lab-accent/20 selection:text-lab-accent">
      <Navigation />

      <Hero />

      {/* About Section */}
      <Section id="about" title="The Lab">
        <div className="font-sans text-base md:text-lg text-lab-text/80 leading-relaxed max-w-none">
          <p className="mb-6 first-letter:text-3xl md:first-letter:text-4xl first-letter:font-serif first-letter:mr-2 first-letter:float-left first-letter:text-lab-accent">
            Eunice Labs is an independent AI research initiative run by <a href="https://gaganp.com" target="_blank" rel="noopener noreferrer" className="border-b border-lab-accent/30 hover:border-lab-accent hover:text-lab-accent transition-colors">Gagan</a>, focused on understanding how large language models actually work — particularly their reasoning capabilities, agent reliability, and self-modifying systems.
          </p>
          <p>
            Everything we build is open source. Documenting what works (and what breaks). The goal is simple: push the boundaries of what&apos;s possible with LLMs while making the research accessible to everyone.
          </p>
        </div>
      </Section>

      {/* Latest Write-ups */}
      <Section id="latest" title="Latest Write-ups">
        <LatestWriteup />
      </Section>

      {/* Current Focus */}
      <Section id="focus" title="Current Focus">
        <FocusAreas />
      </Section>

      {/* Connect */}
      <Section id="connect" title="Connect">
        <ConnectLinks />
      </Section>

      <FooterBanner />
      <Footer />
    </div>
  );
};

export default App;