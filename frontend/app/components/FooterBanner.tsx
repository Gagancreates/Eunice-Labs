'use client';

import React from 'react';
import Halftone, { loadImage, type HalftonePaint } from './Halftone';

// Battle of Issus, the Alexander Mosaic from Pompeii (public domain, Wikimedia Commons)
const paintBanner: HalftonePaint = async (ctx, cols, rows, { solid, dark }) => {
  const img = await loadImage('/hero/issus.webp');
  await document.fonts.load('600 100px "EB Garamond"', 'EUNICE LABS');

  // Tall (phone) banners stack the name on two lines
  const lines = rows > cols * 0.6 ? ['EUNICE', 'LABS'] : ['EUNICE LABS'];
  ctx.font = '600 100px "EB Garamond", serif';
  // One-line banners get 8% side margins, matched by the footer's lg:px-[8vw]
  const fill = lines.length > 1 ? 0.92 : 0.84;
  const size = (100 * cols * fill) / ctx.measureText(lines[0]).width;
  const lineHeight = size * 0.78;
  const baseline = rows * 0.96;
  const nameTop = baseline - lineHeight * (lines.length - 1) - size * 0.66;

  const scale = Math.max(cols / img.width, nameTop / img.height);
  const w = img.width * scale;
  ctx.drawImage(img, (cols - w) / 2, 0, w, img.height * scale);

  // Fade the battle in at the top and out just above the name
  const fade = ctx.createLinearGradient(0, 0, 0, nameTop);
  fade.addColorStop(0, 'rgba(0,0,0,0)');
  fade.addColorStop(0.2, 'rgba(0,0,0,0.9)');
  fade.addColorStop(0.75, 'rgba(0,0,0,0.8)');
  fade.addColorStop(0.97, 'rgba(0,0,0,0)');
  ctx.globalCompositeOperation = 'destination-in';
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, cols, rows);
  ctx.globalCompositeOperation = 'source-over';

  ctx.font = `600 ${size}px "EB Garamond", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  // Dots swell toward the baseline so the grid shows through the letters
  const swell = ctx.createLinearGradient(0, nameTop, 0, baseline);
  swell.addColorStop(0, dark ? 'rgba(255,255,255,0.62)' : 'rgba(0,0,0,0.62)');
  swell.addColorStop(1, solid);
  ctx.fillStyle = swell;
  lines.forEach((line, i) =>
    ctx.fillText(line, cols / 2, baseline - lineHeight * (lines.length - 1 - i))
  );
};

/** Full-width closing banner: the battle frieze with the lab's name. */
const FooterBanner: React.FC = () => (
  <div>
    <Halftone
      paint={paintBanner}
      cell={5}
      minCols={150}
      floor={0}
      className="block w-full h-[88vw] md:h-[46vw] text-lab-accent"
    />
    <div className="greek-key h-6 text-lab-accent" aria-hidden="true" />
  </div>
);

export default FooterBanner;
