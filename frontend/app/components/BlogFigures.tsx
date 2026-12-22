'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Pause, Play } from 'lucide-react';
import blogAudio from '../lib/blogAudio.json';

/*
 * Figures a post can use from markdown, as fenced blocks. Lines are `key: value` or `a | b | c` rows,
 * and a row starting with `*` is highlighted.
 *
 *   ```voices                      ```bars
 *   title: Same sentence           title: Blind score out of 10
 *   text: What is being said       max: 10
 *   Me | clip-name | Real voice    * My model | 8.5 | no clip needed
 *   ```                            ```
 *
 *   ```lines                       ```stats
 *   title: ...                     * 8.5 | label | note
 *   name: what the line is         ```
 *   min: 0.5
 *   max: 1
 *   xlabel: Training steps         ```flow
 *   x: 100, 200, 300               * Step | what happens in it
 *   line: 0.72, 0.77, 0.85         ```
 *   ref: Run 1 | 0.57
 *   ```
 *
 *   ```stage   one paragraph, several voices: rows as in voices, plus `text:`. Needs word timings.
 *   ```mix     a strip split by amount: Label | 13.2 | note. `unit: min`. Highlight a row to fill it.
 *   ```card    a link that stands out: Title | note | button text | /href
 *
 * Audio clips are made with scripts/blog_audio.py.
 */

interface Row {
  cells: string[];
  highlight: boolean;
}

interface Spec {
  meta: Record<string, string>;
  refs: string[][];
  rows: Row[];
}

function parse(source: string): Spec {
  const spec: Spec = { meta: {}, refs: [], rows: [] };
  for (const line of source.split('\n').map((l) => l.trim()).filter(Boolean)) {
    const pair = /^([a-z]+):\s*(.*)$/.exec(line);
    if (pair && pair[1] === 'ref') {
      spec.refs.push(pair[2].split('|').map((c) => c.trim()));
    } else if (pair) {
      spec.meta[pair[1]] = pair[2];
    } else {
      const highlight = line.startsWith('*');
      spec.rows.push({ highlight, cells: line.replace(/^\*\s*/, '').split('|').map((c) => c.trim()) });
    }
  }
  return spec;
}

const Frame: React.FC<{ meta: Record<string, string>; children: React.ReactNode }> = ({ meta, children }) => (
  <figure className="fig">
    {(meta.title || meta.text) && (
      <div className="fig-head">
        {meta.title && <div className="fig-title">{meta.title}</div>}
        {meta.text && <div className="fig-quote">“{meta.text}”</div>}
      </div>
    )}
    {children}
    {meta.note && <figcaption>{meta.note}</figcaption>}
  </figure>
);

/* ---------- audio ---------- */

const clips: Record<string, { duration: number; bars: number[]; words?: number[] }> = blogAudio;
let playing: HTMLAudioElement | null = null;

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

const Voice: React.FC<{ row: Row }> = ({ row }) => {
  const [name, clip, note] = row.cells;
  const { duration, bars } = clips[clip] ?? { duration: 0, bars: [] };
  const audio = useRef<HTMLAudioElement>(null);
  const [active, setActive] = useState(false);
  const [time, setTime] = useState(0);

  // timeupdate only fires about four times a second, which makes the waveform jump
  useEffect(() => {
    if (!active) return;
    let frame = requestAnimationFrame(function tick() {
      setTime(audio.current?.currentTime ?? 0);
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [active]);

  const toggle = () => {
    const el = audio.current;
    if (!el) return;
    if (active) {
      el.pause();
      return;
    }
    if (playing && playing !== el) playing.pause();
    playing = el;
    el.play().catch(() => setActive(false));
  };

  const seek = (value: number) => {
    if (audio.current) audio.current.currentTime = value;
    setTime(value);
  };

  return (
    <div className={`voice${row.highlight ? ' is-key' : ''}`}>
      <button type="button" onClick={toggle} aria-label={`${active ? 'Pause' : 'Play'} ${name}`}>
        {active ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
      </button>
      <div className="voice-name">
        <b>{name}</b>
        {note && <span>{note}</span>}
      </div>
      <div className="voice-wave">
        {bars.map((h, i) => (
          <i key={i} style={{ height: `${h}%` }} className={time > 0 && i / bars.length < time / duration ? 'on' : ''} />
        ))}
        <input
          type="range"
          min={0}
          max={duration}
          step={0.1}
          value={Math.min(time, duration)}
          onChange={(e) => seek(Number(e.target.value))}
          aria-label={`Position in ${name}`}
        />
      </div>
      <span className="voice-time">{clock(time > 0 ? time : duration)}</span>
      <audio
        ref={audio}
        src={`/blog-audio/${clip}.mp3`}
        preload="none"
        onPlay={() => setActive(true)}
        onPause={() => setActive(false)}
        onEnded={() => {
          setActive(false);
          setTime(0);
        }}
      />
    </div>
  );
};

const Voices: React.FC<{ spec: Spec }> = ({ spec }) => (
  <Frame meta={spec.meta}>
    {spec.rows.map((row) => (
      <Voice key={row.cells[1]} row={row} />
    ))}
  </Frame>
);

/** One paragraph read by several voices. Words light up as they're spoken, and changing voice keeps your place. */
const Stage: React.FC<{ spec: Spec }> = ({ spec }) => {
  const { rows, meta } = spec;
  const audios = useRef<(HTMLAudioElement | null)[]>([]);
  const [voice, setVoice] = useState(0);
  const [active, setActive] = useState(false);
  const [time, setTime] = useState(0);

  const clip = clips[rows[voice].cells[1]];
  const starts = clip.words ?? [];
  const word = time > 0 ? starts.findLastIndex((s) => s <= time) : -1;

  useEffect(() => {
    if (!active) return;
    let frame = requestAnimationFrame(function tick() {
      setTime(audios.current[voice]?.currentTime ?? 0);
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [active, voice]);

  const start = (index: number, at: number) => {
    const el = audios.current[index];
    if (!el) return;
    if (playing && playing !== el) playing.pause();
    playing = el;
    // Fetch the other voices now, so switching mid-sentence is instant
    audios.current.forEach((a) => a && (a.preload = 'auto'));
    el.currentTime = at;
    setTime(at);
    el.play().catch(() => setActive(false));
  };

  const pick = (index: number) => {
    if (index === voice && active) {
      audios.current[voice]?.pause();
      return;
    }
    const at = word < 0 ? 0 : (clips[rows[index].cells[1]].words?.[word] ?? 0);
    setVoice(index);
    start(index, index === voice ? time : at);
  };

  const seek = (at: number) => {
    const el = audios.current[voice];
    if (el) el.currentTime = at;
    setTime(at);
  };

  return (
    <figure className={`fig stage${time > 0 ? ' is-on' : ''}`}>
      <p className="stage-text">
        {meta.text.split(' ').map((w, i) => (
          <React.Fragment key={i}>
            <span
              className={i === word ? 'now' : i < word ? 'said' : ''}
              onClick={() => (active ? seek(starts[i]) : start(voice, starts[i]))}
            >
              {w}
            </span>{' '}
          </React.Fragment>
        ))}
      </p>
      <div className="stage-player">
        <button type="button" className="stage-play" onClick={() => pick(voice)} aria-label={active ? 'Pause' : `Play ${rows[voice].cells[0]}`}>
          {active ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}
        </button>
        <div className="voice-wave">
          {clip.bars.map((h, i) => (
            <i key={i} style={{ height: `${h}%` }} className={time > 0 && i / clip.bars.length < time / clip.duration ? 'on' : ''} />
          ))}
          <input
            type="range"
            min={0}
            max={clip.duration}
            step={0.1}
            value={Math.min(time, clip.duration)}
            onChange={(e) => seek(Number(e.target.value))}
            aria-label="Position"
          />
        </div>
      </div>
      <div className="stage-voices">
        {rows.map(({ cells: [name, file, note] }, i) => (
          <button key={file} type="button" aria-pressed={i === voice} onClick={() => pick(i)}>
            <b>{name}</b>
            <span>{note}</span>
          </button>
        ))}
      </div>
      {meta.note && <figcaption>{meta.note}</figcaption>}
      {rows.map(({ cells: [, file] }, i) => (
        <audio
          key={file}
          ref={(el) => {
            audios.current[i] = el;
          }}
          src={`/blog-audio/${file}.mp3`}
          preload="none"
          onPlay={() => setActive(true)}
          onPause={() => {
            // Switching voices pauses the old clip after the new one has started
            if (playing === audios.current[i] || !audios.current.includes(playing)) setActive(false);
          }}
          onEnded={() => {
            setActive(false);
            setTime(0);
          }}
        />
      ))}
    </figure>
  );
};

/* ---------- charts ---------- */

/** A whole split into its parts, as one strip with a label under each part. */
const Mix: React.FC<{ spec: Spec }> = ({ spec }) => (
  <Frame meta={spec.meta}>
    <div className="mix">
      {spec.rows.map(({ cells: [name, amount, note], highlight }) => (
        <div key={name} className={highlight ? 'is-key' : ''} style={{ flexGrow: Number(amount) }}>
          <i />
          <strong>
            {amount} <small>{spec.meta.unit}</small>
          </strong>
          <b>{name}</b>
          {note && <span>{note}</span>}
        </div>
      ))}
    </div>
  </Frame>
);

const Bars: React.FC<{ spec: Spec }> = ({ spec }) => {
  const max = Number(spec.meta.max ?? 1);
  return (
    <Frame meta={spec.meta}>
      <div className="bars">
        {spec.rows.map(({ cells: [name, value, note], highlight }) => (
          <div key={name} className={`bar${highlight ? ' is-key' : ''}`}>
            <div className="bar-name">
              <b>{name}</b>
              {note && <span>{note}</span>}
            </div>
            <div className="bar-track">
              <i style={{ width: `${(100 * Number(value)) / max}%` }} />
            </div>
            <span className="bar-value">{value}</span>
          </div>
        ))}
      </div>
    </Frame>
  );
};

const Lines: React.FC<{ spec: Spec }> = ({ spec }) => {
  const { meta, refs } = spec;
  const [hover, setHover] = useState<number | null>(null);
  const xs = meta.x.split(',').map(Number);
  const ys = meta.line.split(',').map(Number);
  const [min, max] = [Number(meta.min), Number(meta.max)];
  // Percentages of the plot area, so the chart stretches while its text keeps its size
  const px = (x: number) => (100 * x) / xs[xs.length - 1];
  const py = (y: number) => 100 - (100 * (y - min)) / (max - min);
  const best = ys.indexOf(Math.max(...ys));
  const shown = hover ?? best;
  const path = xs.map((x, i) => `${i ? 'L' : 'M'}${px(x)} ${py(ys[i])}`).join('');

  return (
    <Frame meta={meta}>
      {/* Names the line, and reads out the highlighted point so nothing has to float over the chart */}
      <div className="plot-key">
        <i />
        <span>{meta.name}</span>
        <span>
          <b>{ys[shown].toFixed(2)}</b> at step {xs[shown].toLocaleString('en-US')}
        </span>
      </div>
      <div className="plot" onMouseLeave={() => setHover(null)}>
        {[0, 0.5, 1].map((t) => (
          <div key={t} className="plot-grid" style={{ top: `${100 * t}%` }}>
            <span>{(max - t * (max - min)).toFixed(2)}</span>
          </div>
        ))}
        {refs.map(([label, value]) => (
          <div key={label} className="plot-ref" style={{ top: `${py(Number(value))}%` }}>
            <span>
              {label} <b>{value}</b>
            </span>
          </div>
        ))}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label={`${meta.title}: ${xs.map((x, i) => `${x}: ${ys[i]}`).join(', ')}`}>
          <path d={path} vectorEffect="non-scaling-stroke" />
        </svg>
        {xs.map((x, i) => (
          <div
            key={x}
            className={`plot-dot${i === shown ? ' on' : ''}`}
            style={{ left: `${px(x)}%`, top: `${py(ys[i])}%` }}
            onMouseEnter={() => setHover(i)}
          />
        ))}
      </div>
      <div className="plot-x">
        {[0, xs[xs.length - 1] / 2, xs[xs.length - 1]].map((x) => (
          <span key={x}>{x.toLocaleString('en-US')}</span>
        ))}
      </div>
      {meta.xlabel && <div className="plot-xlabel">{meta.xlabel}</div>}
    </Frame>
  );
};

const Stats: React.FC<{ spec: Spec }> = ({ spec }) => (
  <Frame meta={spec.meta}>
    <div className="stats">
      {spec.rows.map(({ cells: [value, label, note], highlight }) => (
        <div key={label} className={highlight ? 'is-key' : ''}>
          <strong>{value}</strong>
          <b>{label}</b>
          {note && <span>{note}</span>}
        </div>
      ))}
    </div>
  </Frame>
);

const Card: React.FC<{ spec: Spec }> = ({ spec }) => {
  const [title, note, action, href] = spec.rows[0].cells;
  return (
    <Link href={href} className="fig card">
      <span>
        <b>{title}</b>
        <span>{note}</span>
      </span>
      <em>
        {action} <ArrowRight size={15} />
      </em>
    </Link>
  );
};

const Flow: React.FC<{ spec: Spec }> = ({ spec }) => (
  <Frame meta={spec.meta}>
    <ol className="flow">
      {spec.rows.map(({ cells: [name, body, tag], highlight }) => (
        <li key={name} className={highlight ? 'is-key' : ''}>
          <b>{name}</b>
          <span>{body}</span>
          {tag && <em>{tag}</em>}
        </li>
      ))}
    </ol>
  </Frame>
);

const FIGURES: Record<string, React.FC<{ spec: Spec }>> = {
  stage: Stage,
  voices: Voices,
  mix: Mix,
  bars: Bars,
  lines: Lines,
  stats: Stats,
  flow: Flow,
  card: Card,
};

/** The figure for a fenced block's language, or null when it's ordinary code. */
export function renderFigure(language: string | undefined, source: string) {
  const Figure = language ? FIGURES[language] : undefined;
  return Figure ? <Figure spec={parse(source)} /> : null;
}
