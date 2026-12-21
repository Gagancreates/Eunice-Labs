'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Halftone, { loadImage, type HalftonePaint } from './Halftone';

// Marble head of Alexander, British Museum 1857 (public domain, Wikimedia Commons)
const paintAlexander: HalftonePaint = async (ctx, cols, rows) => {
  const img = await loadImage('/hero/alexander.webp');
  const scale = Math.min(cols / img.width, rows / img.height);
  const w = img.width * scale;
  const h = img.height * scale;
  ctx.drawImage(img, cols - w, rows - h, w, h);
};

const Hero: React.FC = () => (
  <section className="relative min-h-svh overflow-hidden flex flex-col lg:justify-center">
    <Halftone
      paint={paintAlexander}
      cell={7}
      className="absolute bottom-0 right-0 w-full h-[56svh] lg:w-1/2 lg:h-[92svh] text-lab-accent"
    />
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
      className="relative w-full max-w-7xl mx-auto px-6 md:px-12 pt-28 lg:pt-0 pointer-events-none"
    >
      <h1 className="font-serif text-lab-text leading-none tracking-tight">
        <span className="block text-6xl sm:text-8xl lg:text-[7rem] xl:text-[9rem] -ml-1">
          EUNICE <br />
          LABS
        </span>
      </h1>
      <p className="font-sans text-base md:text-lg text-lab-text/70 max-w-sm leading-relaxed mt-6">
        Exploring the frontiers of synthetic intelligence through curiosity-driven experimentation.
      </p>
    </motion.div>
  </section>
);

export default Hero;
