'use client';

import React, { useCallback } from 'react';
import Halftone, { loadImage, type HalftonePaint } from './Halftone';

interface PageArtProps {
  src: string;
  /** Which part of the picture to keep in view when it is cropped, 0–1 */
  focusX?: number;
  focusY?: number;
  className?: string;
}

/** A cropped halftone picture for the top of a section page. */
const PageArt: React.FC<PageArtProps> = ({ src, focusX = 0.5, focusY = 0.5, className }) => {
  const paint = useCallback<HalftonePaint>(
    async (ctx, cols, rows) => {
      const img = await loadImage(src);
      const scale = Math.max(cols / img.width, rows / img.height);
      const w = img.width * scale;
      const h = img.height * scale;
      ctx.drawImage(img, (cols - w) * focusX, (rows - h) * focusY, w, h);
    },
    [src, focusX, focusY]
  );

  return <Halftone paint={paint} cell={5} floor={0} className={className} />;
};

export default PageArt;
