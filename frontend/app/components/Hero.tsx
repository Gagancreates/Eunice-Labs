'use client';

import React, { useEffect, useRef } from 'react';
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

/**
 * Some mobile browsers resize the page when their toolbar hides on scroll, which
 * rescales anything sized in svh. Lock the unit in px until the width changes.
 */
const useLockedSvh = () => {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let width = 0;
    const lock = () => {
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      el.style.removeProperty('--svh');
      el.style.setProperty('--svh', `${el.offsetHeight / 100}px`);
    };
    lock();
    window.addEventListener('resize', lock);
    return () => window.removeEventListener('resize', lock);
  }, []);

  return ref;
};

const Hero: React.FC = () => {
  const ref = useLockedSvh();

  return (
    <section ref={ref} className="relative min-h-[calc(var(--svh,1svh)*100)] lg:min-h-svh overflow-hidden flex flex-col lg:justify-center">
      <Halftone
        paint={paintAlexander}
        cell={7}
        className="absolute bottom-0 right-0 w-full h-[calc(var(--svh,1svh)*56)] lg:w-1/2 lg:h-[92svh] text-lab-accent"
      />
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="relative w-full max-w-7xl mx-auto px-6 md:px-12 pt-[calc(var(--svh,1svh)*20)] lg:pt-0 pointer-events-none"
      >
        <h1 className="font-serif text-lab-text leading-none tracking-tight">
          <span className="block text-6xl sm:text-8xl lg:text-[7rem] xl:text-[9rem] -ml-1">
            EUNICE <br />
            LABS
          </span>
        </h1>
      </motion.div>
    </section>
  );
};

export default Hero;
