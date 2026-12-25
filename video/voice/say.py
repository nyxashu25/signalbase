"""Speaks film scripts with Kokoro, running on this computer.

  python say.py films.json out/          one WAV per row, plus timings.json
  python say.py --sample voice "text" out.wav

films.json: {"voice": "af_heart", "speed": 1.0,
             "rows": [{"id": "home-1", "text": "...", "pauses": {"person.": 0.4}}]}
`pauses` adds that many seconds of silence after the first word written that way.
Each row is one take, so the intonation runs across its sentences.
"""
import json
import pathlib
import re
import sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro
from misaki import en, espeak

sys.stdout.reconfigure(encoding='utf-8')
HERE = pathlib.Path(__file__).parent
RATE = 24000
FRAME = 600  # samples per duration frame (25 ms)

# How names and letters are read. Misaki's phoneme alphabet.
SAY = {
    'DataPit': 'dˈAtəpˌɪt',  # DAY-tuh-pit
    'HubSpot': 'hˈʌbspˌɑt',
    'Cognism': 'kˈɑɡnɪzəm',
    'Lusha': 'lˈuʃə',
    'DMARC': 'dˈimˌɑɹk',
    'Loomvale': 'lˈumvˌAl',
    'Seamless.AI': 'sˈimləs ˌAˈI',
}
PHRASES = {
    'The To field': 'The [To](/tˈu/) field',
    'completed To field': 'completed [To](/tˈu/) field',
    'where you read mail': 'where you [read](/ɹˈid/) mail',
}

_kokoro = None
_g2p = None


def engine():
    global _kokoro, _g2p
    if _kokoro is None:
        _kokoro = Kokoro(str(HERE / 'models/kokoro-timed.onnx'), str(HERE / 'models/voices-v1.0.bin'))
        _g2p = en.G2P(trf=False, british=False, fallback=espeak.EspeakFallback(british=False))
    return _kokoro, _g2p


def marked(text):
    text = text.replace('’', "'")  # Misaki reads a curly "Here’s" as two words
    for plain, marks in PHRASES.items():
        text = text.replace(plain, marks)
    for word, sound in SAY.items():
        text = re.sub(rf'\b{re.escape(word)}\b', f'[{word}](/{sound}/)', text)
    return text


def speak(text, voice, speed=1.0, pauses=None):
    """Returns (audio, words, phonemes); words are {text, start, end} in seconds."""
    kokoro, g2p = engine()
    phonemes, tokens = g2p(marked(text))
    vocab = kokoro.tokenizer.vocab
    ids, spans = [], []
    for tok in tokens:
        first = len(ids)
        ids += [vocab[c] for c in (tok.phonemes or '') if c in vocab]
        spans.append((tok, first, len(ids)))
        if tok.whitespace and ' ' in vocab:
            ids.append(vocab[' '])
    if len(ids) > 505:
        raise ValueError(f'{len(ids)} phonemes is too long for one take: {text[:60]}')
    style = kokoro.get_voice_style(voice)
    audio, frames = kokoro._infer(ids, kokoro._style_for(style, len(ids)), speed)
    edges = np.concatenate([[0], np.cumsum(frames)]) * FRAME  # edges[i + 1] is where phoneme i starts

    # Glue punctuation to the word before it, so the words read as written.
    words = []
    for tok, a, b in spans:
        start, end = edges[a + 1], edges[b + 1]
        if words and not re.search(r'\w', tok.text) and not words[-1]['space']:
            words[-1]['text'] += tok.text
            words[-1]['space'] = bool(tok.whitespace)
        elif words and not words[-1]['space']:
            words[-1].update(text=words[-1]['text'] + tok.text, end=end, space=bool(tok.whitespace))
        else:
            words.append({'text': tok.text, 'start': start, 'end': end, 'space': bool(tok.whitespace)})
    written = text.split()
    if len(written) != len(words):
        raise ValueError(f'{len(written)} words written, {len(words)} spoken: {text}')
    for w, as_written in zip(words, written):
        w['text'] = as_written
    # Trim the lead-in and tail, keeping 40 ms so nothing is clipped.
    head = max(0, int(words[0]['start']) - 960)
    tail = min(len(audio), int(edges[-1]) + 960)
    audio = audio[head:tail].astype(np.float32)
    for w in words:
        w['start'] -= head
        w['end'] -= head

    for mark, seconds in (pauses or {}).items():
        i = next((k for k, w in enumerate(words) if w['text'] == mark), None)
        if i is None:
            raise ValueError(f'no word "{mark}" in: {" ".join(w["text"] for w in words)}')
        # Cut at the quietest point between this word and the next.
        lo = int(words[i]['end'])
        hi = int(words[i + 1]['start']) if i + 1 < len(words) else len(audio)
        lo, hi = max(0, min(lo, hi) - 480), min(len(audio), max(lo, hi) + 240)
        env = np.convolve(np.abs(audio[lo:hi]), np.ones(240) / 240, 'same')
        cut = lo + int(np.argmin(env)) if hi > lo else lo
        gap = int(seconds * RATE)
        audio = np.concatenate([audio[:cut], np.zeros(gap, np.float32), audio[cut:]])
        for w in words[i + 1:]:
            w['start'] += gap
            w['end'] += gap
    fade = 120
    audio[:fade] *= np.linspace(0, 1, fade)
    audio[-fade:] *= np.linspace(1, 0, fade)
    for w in words:
        w.pop('space')
        w['start'] = round(float(w['start']) / RATE, 3)
        w['end'] = round(float(w['end']) / RATE, 3)
    return audio, words, phonemes


def main():
    args = sys.argv[1:]
    if args[0] == '--sample':
        audio, words, phonemes = speak(args[2], args[1])
        sf.write(args[3], audio, RATE)
        print(f'{args[1]}: {len(audio) / RATE:.2f}s  {phonemes}')
        return
    job = json.loads(pathlib.Path(args[0]).read_text(encoding='utf-8'))
    out = pathlib.Path(args[1])
    out.mkdir(parents=True, exist_ok=True)
    timings = {}
    for row in job['rows']:
        audio, words, phonemes = speak(
            row['text'], row.get('voice', job['voice']), row.get('speed', job.get('speed', 1.0)), row.get('pauses'))
        sf.write(out / f"{row['id']}.wav", audio, RATE)
        timings[row['id']] = {'duration': round(len(audio) / RATE, 3), 'words': words}
        print(f"{row['id']}: {len(audio) / RATE:5.2f}s  {phonemes}")
    (out / 'timings.json').write_text(json.dumps(timings, ensure_ascii=False, indent=1), encoding='utf-8')


main()
