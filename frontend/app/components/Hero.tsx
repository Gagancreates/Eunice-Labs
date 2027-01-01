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
  // Centred under the title on phones and tablets, right-aligned beside it on desktop
  const x = window.matchMedia('(min-width: 1024px)').matches ? cols - w : (cols - w) / 2;
  ctx.drawImage(img, x, rows - h, w, h);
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
      className="relative w-full max-w-7xl mx-auto px-6 md:px-12 h-[44svh] pt-[10svh] flex items-center justify-center text-center lg:block lg:h-auto lg:pt-0 lg:text-left pointer-events-none"
    >
      <h1 className="font-serif text-lab-text leading-[0.85] lg:leading-none tracking-tight">
        <span className="block text-[min(16vw,12svh)] lg:text-[7rem] xl:text-[9rem] lg:-ml-1">
          EUNICE <br />
          LABS
        </span>
      </h1>
    </motion.div>
  </section>
);

export default Hero;
