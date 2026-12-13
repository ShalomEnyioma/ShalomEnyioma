#!/usr/bin/env python3
"""Build one dialogue track from per-speaker TTS files.

Each speaker's lines were voiced in a single TTS request (lines separated by
blank lines) with character timestamps (ElevenLabs format). This script cuts
each line out, lays the lines in conversation order with short gaps, and writes:
  - a mono WAV dialogue track
  - a JSON file with per-line timing (speaker, text, start, end) and
    word-level captions for the video spec.

Usage:
  build_dialogue.py dialogue.json --out-wav studio/public/audio/002.wav --out-json studio/specs/002-dialogue.json

dialogue.json:
{
  "speakers": {"shally": {"audio": "shally.mp3", "timestamps": "shally_ts.json"},
               "claude": {"audio": "claude.mp3", "timestamps": "claude_ts.json"}},
  "turns": [["shally", "Claude, why do my videos keep flopping?"], ["claude", "..."], ...],
  "lead_in": 0.15, "gap": 0.2, "same_speaker_gap": 0.3, "tail": 1.2
}
The turns of each speaker must be in the same order as they were voiced.
"""
import argparse
import array
import json
import os
import subprocess
import sys
import tempfile
import wave

RATE = 44100


def words_from_timestamps(ts_segments):
    """Character timestamps -> list of (word, start, end)."""
    chars, starts, ends = [], [], []
    for seg in ts_segments:
        chars += seg['characters']
        starts += seg['character_start_times_seconds']
        ends += seg['character_end_times_seconds']
    words, cur, cs, ce = [], '', None, None
    for c, s, e in zip(chars, starts, ends):
        if c.isspace():
            if cur:
                words.append((cur, cs, ce))
            cur, cs, ce = '', None, None
        else:
            if not cur:
                cs = s
            cur += c
            ce = e
    if cur:
        words.append((cur, cs, ce))
    return words


def decode(path):
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as f:
        tmp = f.name
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', path, '-ac', '1', '-ar', str(RATE), '-sample_fmt', 's16', tmp], check=True)
    with wave.open(tmp) as w:
        data = array.array('h', w.readframes(w.getnframes()))
    os.unlink(tmp)
    return data


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('config')
    ap.add_argument('--out-wav', required=True)
    ap.add_argument('--out-json', required=True)
    a = ap.parse_args()
    base = os.path.dirname(os.path.abspath(a.config))
    cfg = json.load(open(a.config))

    # Per speaker: audio samples and the word list, then assign words to that speaker's lines.
    spk = {}
    for name, s in cfg['speakers'].items():
        words = words_from_timestamps(json.load(open(os.path.join(base, s['timestamps']))))
        lines = [t for sp, t in cfg['turns'] if sp == name]
        need = sum(len(t.split()) for t in lines)
        if need != len(words):
            sys.exit(f'{name}: script has {need} words but audio has {len(words)}: check the turns text')
        per_line, i = [], 0
        for t in lines:
            n = len(t.split())
            per_line.append(words[i:i + n])
            i += n
        spk[name] = {'pcm': decode(os.path.join(base, s['audio'])), 'lines': per_line, 'next': 0}

    lead, gap, same_gap, tail = cfg.get('lead_in', 0.15), cfg.get('gap', 0.2), cfg.get('same_speaker_gap', 0.3), cfg.get('tail', 1.2)
    out = array.array('h')
    t = lead
    out.extend([0] * int(lead * RATE))
    turns_out, captions, prev = [], [], None
    for name, text in cfg['turns']:
        s = spk[name]
        k = s['next']
        s['next'] += 1
        ws = s['lines'][k]
        # Cut a little before the first word and after the last, without reaching neighbouring lines.
        c0 = max(0.0, ws[0][1] - 0.06)
        if k > 0:
            c0 = max(c0, (s['lines'][k - 1][-1][2] + ws[0][1]) / 2)
        c1 = ws[-1][2] + 0.18
        if k + 1 < len(s['lines']):
            c1 = min(c1, (ws[-1][2] + s['lines'][k + 1][0][1]) / 2)
        c1 = min(c1, len(s['pcm']) / RATE)
        if prev is not None:
            g = same_gap if prev == name else gap
            out.extend([0] * int(g * RATE))
            t += g
        clip = s['pcm'][int(c0 * RATE):int(c1 * RATE)]
        # 8 ms fades so cuts never click.
        f = int(0.008 * RATE)
        for j in range(min(f, len(clip))):
            clip[j] = int(clip[j] * j / f)
            clip[-1 - j] = int(clip[-1 - j] * j / f)
        start = t
        for w, ws_, we in ws:
            captions.append({'text': w, 'start': round(start + ws_ - c0, 3), 'end': round(start + we - c0, 3)})
        t += len(clip) / RATE
        out.extend(clip)
        turns_out.append({'speaker': name, 'text': text, 'start': round(start + ws[0][1] - c0, 3), 'end': round(t, 3)})
        prev = name
    out.extend([0] * int(tail * RATE))

    os.makedirs(os.path.dirname(os.path.abspath(a.out_wav)), exist_ok=True)
    with wave.open(a.out_wav, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(out.tobytes())
    json.dump({'durationSec': round(len(out) / RATE, 2), 'turns': turns_out, 'captions': captions}, open(a.out_json, 'w'), indent=1)
    print(f'{len(turns_out)} turns, {len(captions)} words, {len(out) / RATE:.2f}s -> {a.out_wav}')


if __name__ == '__main__':
    main()
