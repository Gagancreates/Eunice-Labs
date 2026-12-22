#!/usr/bin/env python3
"""Prepare voice clips for a post: loudness-matched mono MP3s plus waveform data for the player.

  python3 scripts/blog_audio.py me=raw/me_1.wav,raw/me_2.wav model=raw/model.wav

Each name=file[,file...] becomes public/blog-audio/<name>.mp3 (files are joined with a short pause),
and its duration and waveform go into app/lib/blogAudio.json. Needs ffmpeg on PATH.

For a ```stage player, add --words "what every clip says" to also store when each word starts
(needs `pip install pocketsphinx`).
"""
import array, json, pathlib, re, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT, DATA = ROOT / "public/blog-audio", ROOT / "app/lib/blogAudio.json"
LUFS, PEAK, GAP = -19.0, 0.89, 0.35


def ffmpeg(*args, **kw):
    return subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-y", *args], capture_output=True, check=True, **kw)


def word_starts(raw, text):
    """Start time of each space-separated word, by force-aligning the known text to the audio."""
    from pocketsphinx import Decoder
    pcm = ffmpeg("-f", "f32le", "-ar", "48000", "-ac", "1", "-i", "-", "-ar", "16000", "-f", "s16le", "-", input=raw).stdout
    decoder = Decoder(lm=None, loglevel="ERROR")
    decoder.set_align_text(re.sub(r"[^a-z' ]", "", text.lower()))
    decoder.start_utt()
    decoder.process_raw(pcm, full_utt=True)
    decoder.end_utt()
    starts = [round(s.start_frame / 100, 2) for s in decoder.seg() if s.word[0] not in "<["]
    assert len(starts) == len(text.split()), "the audio doesn't match the text"
    return starts


def build(name, files, text=None):
    inputs = [a for f in files for a in ("-i", f)]
    pads = "".join(f"[{i}:a]aresample=48000,aformat=channel_layouts=mono"
                   + (f",apad=pad_dur={GAP}" if i < len(files) - 1 else "") + f"[a{i}];" for i in range(len(files)))
    graph = pads + "".join(f"[a{i}]" for i in range(len(files))) + f"concat=n={len(files)}:v=0:a=1[out]"
    raw = ffmpeg(*inputs, "-filter_complex", graph, "-map", "[out]", "-f", "f32le", "-").stdout
    pcm = ["-f", "f32le", "-ar", "48000", "-ac", "1", "-i", "-"]
    log = ffmpeg(*pcm, "-af", "ebur128", "-f", "null", "-", input=raw).stderr.decode()
    gain = 10 ** ((LUFS - float(re.findall(r"I:\s+(-?[0-9.]+) LUFS", log)[-1])) / 20)
    ffmpeg(*pcm, "-af", f"volume={gain:.4f},alimiter=limit={PEAK}:level=0", "-b:a", "96k",
           str(OUT / f"{name}.mp3"), input=raw)
    x = array.array("f", raw)
    count = 144 if text else 72
    size = len(x) / count
    rms = [(sum(v * v for v in x[int(i * size):int((i + 1) * size)][::8]) / (size / 8)) ** 0.5 for i in range(count)]
    top = max(rms)
    clip = {"duration": round(len(x) / 48000, 1), "bars": [max(6, round(100 * (r / top) ** 0.7)) for r in rms]}
    return {**clip, "words": word_starts(raw, text)} if text else clip


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    data = json.loads(DATA.read_text()) if DATA.exists() else {}
    args = sys.argv[1:]
    text = args.pop(args.index("--words") + 1) if "--words" in args else None
    for arg in (a for a in args if a != "--words"):
        name, files = arg.split("=", 1)
        data[name] = build(name, files.split(","), text)
        print(name, data[name]["duration"], "s")
    DATA.write_text("{\n" + ",\n".join(f'  {json.dumps(k)}: {json.dumps(v)}' for k, v in sorted(data.items())) + "\n}\n")
