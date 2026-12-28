#!/usr/bin/env python3
"""Laver en 3D-figurfilm ud fra et manus: stemme, ordtider, lyde, billede og lydstyrke.
Brug: python3 film/make.py manus.json ud.mp4 [--stills=30,90,...]
Kræver: pip install sherpa-onnx numpy, npm ci i film/, modellerne i $MODELS (film/models.sh), ffmpeg."""
import sys, os, json, re, difflib, subprocess, wave
import numpy as np, sherpa_onnx as so

HERE = os.path.dirname(os.path.abspath(__file__))
M = os.environ.get('MODELS', os.path.join(HERE, 'models'))
TTS = M + '/sherpa-onnx-supertonic-3-tts-int8-2026-05-11/'
ASR = M + '/sherpa-onnx-zipformer-en-2023-04-01/'
PUB = os.path.join(HERE, 'public')
R = 48000

def save(path, a, sr):
    w = wave.open(path, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
    w.writeframes((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()

def voice(beats):
    tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(supertonic=so.OfflineTtsSupertonicModelConfig(
        **{k: TTS + k + '.int8.onnx' for k in ('duration_predictor', 'text_encoder', 'vector_estimator', 'vocoder')},
        tts_json=TTS + 'tts.json', unicode_indexer=TTS + 'unicode_indexer.bin', voice_style=TTS + 'voice.bin'), num_threads=4)))
    rec = so.OfflineRecognizer.from_transducer(tokens=ASR + 'tokens.txt', num_threads=4,
        **{k: f'{ASR}{k}-epoch-99-avg-1.onnx' for k in ('encoder', 'decoder', 'joiner')})
    norm = lambda w: re.sub(r'[^a-z]', '', w.lower())
    full, seg, n = [], [], 0
    for text, o in beats:
        c = so.GenerationConfig(); c.sid = o.get('sid', 5); c.speed = o.get('speed', 1.2); c.num_steps = 16; c.extra = {'lang': 'en'}
        g = tts.generate(text, c); y = np.array(g.samples, dtype=np.float32); sr = g.sample_rate
        i = np.where(np.abs(y) > .012)[0]; y = y[max(0, i[0] - sr // 50):i[-1] + sr // 20]
        q = rec.create_stream(); q.accept_waveform(sr, np.concatenate([np.zeros(sr // 4), y, np.zeros(sr // 2)]).astype(np.float32)); rec.decode_stream(q)
        heard = []
        for tok, ts in zip(q.result.tokens, q.result.timestamps):
            if tok.startswith((' ', '▁')) or not heard: heard.append([tok.lstrip(' ▁'), ts - .25])
            else: heard[-1][0] += tok
        words, d, t0 = text.split(), len(y) / sr, n / sr
        tm = [None] * len(words)
        for i, j, k in difflib.SequenceMatcher(None, [norm(w) for w in words], [norm(h[0]) for h in heard], autojunk=False).get_matching_blocks():
            for x in range(k): tm[i + x] = max(0, heard[j + x][1])
        known = [(0, 0.0)] + [(i, v) for i, v in enumerate(tm) if v is not None and i > 0] + [(len(words), d - .05)]
        for (i, u), (j, v) in zip(known, known[1:]):  # ord uden tid fordeles efter længde
            ln = [len(norm(words[k])) + 1 for k in range(i, j)]; acc = 0
            for k in range(i, j):
                if tm[k] is None or k == 0: tm[k] = u + (v - u) * acc / sum(ln)
                acc += ln[k - i]
        seg.append({'start': t0, 'dur': d, 'words': [{'w': w, 't': round(t0 + tm[i], 3), 'e': round(t0 + (tm[i + 1] if i + 1 < len(words) else d), 3)} for i, w in enumerate(words)]})
        gap = np.zeros(int(o.get('pause', .06) * sr), dtype=np.float32)
        full += [y, gap]; n += len(y) + len(gap)
    a = np.concatenate(full); a *= .89 / np.abs(a).max()
    h = sr // 30
    env = np.array([np.sqrt(np.mean(a[i:i + h] ** 2)) for i in range(0, len(a), h)])
    save(PUB + '/voice.wav', a, sr)
    return seg, [round(float(x), 3) for x in np.clip(env / np.percentile(env, 95), 0, 1)]

def effects(beats, seg, end):
    """Alle lyde og musikken er lavet her i koden, så der er ingen rettigheder at tænke på."""
    b = np.zeros(int(R * end)); rng = np.random.default_rng(1)
    T = lambda d: np.arange(int(d * R)) / R
    def add(t0, x):
        i = max(0, int(t0 * R)); x = x[:max(0, len(b) - i)]; b[i:i + len(x)] += x
    def tone(f, a, decay, dur):
        t = T(dur); return a * np.minimum(1, t / .006) * np.exp(-t * decay) * (np.sin(6.283 * f * t) + .3 * np.sin(12.566 * f * t))
    def noise(dur, k):
        return np.convolve(rng.uniform(-1, 1, int(dur * R)), np.ones(k) / np.sqrt(k), 'same')
    def sweep(f0, f1, dur, a, decay=8):
        t = T(dur); return a * np.sin(6.283 * (f0 * t + (f1 - f0) * t * t / (2 * dur))) * np.exp(-t * decay) * np.minimum(1, t / .004)
    fx = {
        'boom': lambda t: (add(t, sweep(130, 38, .7, .42, 4)), add(t, noise(.25, 60) * np.exp(-T(.25) * 16) * .08)),
        'whoosh': lambda t: add(t - .12, noise(.28, 14) * np.sin(np.pi * T(.28) / .28) ** 3 * .09),
        'pop': lambda t: add(t, sweep(300, 900, .14, .2, 14)),
        'plop': lambda t: add(t, sweep(300, 2200, .18, .2, 16)),
        'huh': lambda t: add(t, sweep(330, 760, .24, .14, 5)),
        'ding': lambda t: (add(t, tone(784, .16, 3.5, 1.0)), add(t + .24, tone(622, .16, 3.5, 1.0))),
        'record': lambda t: add(t, sweep(900, 90, .45, .22, 3) * (1 + .7 * np.sin(6.283 * 31 * T(.45)))),
        'tap': lambda t: [add(t + k * .13, tone(2100, .1, 45, .1)) for k in range(4)],
        'snore': lambda t: add(t, .07 * noise(.9, 120) * np.sin(np.pi * T(.9) / .9) ** 2 * (1 + np.sin(6.283 * 28 * T(.9)))),
        'riser': lambda t: add(t, noise(.7, 6) * (T(.7) / .7) ** 3 * .07 + sweep(200, 1200, .7, .05, 0) * (T(.7) / .7)),
    }
    auto = {'shake': 'boom', 'zoom': 'whoosh', '!': 'pop', '?': 'huh'}
    still, chords, k, t = [], [(262, 330, 392), (220, 262, 330), (175, 220, 262), (196, 247, 294)], 0, 0.0
    for (_, o), s in zip(beats, seg):
        for name in [auto[f] for f in o.get('fx', []) if f in auto] + o.get('sfx', []):
            name, _, word = name.partition('@')
            at = next((w['t'] for w in s['words'] if re.sub(r"[^a-z']", '', w['w'].lower()) == word), None) if word else None
            fx[name](at if at is not None else s['start'])
        if o.get('quiet'): still.append((s['start'] - .1, s['start'] + s['dur'] + o.get('pause', .06)))
    while t < end - .2:  # hoppende plukkemusik, der tier, når der skal være stille
        c = chords[(k // 8) % 4]
        if not any(a <= t < z for a, z in still):
            add(t, tone(c[[0, 2, 1, 2, 0, 2, 1, 2][k % 8]] * 2, .03, 9, .5))
            if k % 4 == 0: add(t, tone(c[0] / 2, .07, 6, .5))
            if k % 2: add(t, noise(.05, 3) * np.exp(-T(.05) * 90) * .02)
        t += .22; k += 1
    save(PUB + '/sfx.wav', b * .97, R)

def main():
    src, out = sys.argv[1], os.path.abspath(sys.argv[2])
    stills = next((a[9:] for a in sys.argv[3:] if a.startswith('--stills=')), None)
    d = json.load(open(src, encoding='utf-8'))
    beats = [(b[0], b[1] if len(b) > 1 else {}) for b in d['b']]
    seg, env = voice(beats)
    end = seg[-1]['start'] + seg[-1]['dur'] + .7
    effects(beats, seg, end)
    props = out + '.tl.json'
    json.dump({'tl': {'b': d['b'], 'seg': seg, 'env': env, 'end': end}}, open(props, 'w'))
    words = sum(len(s['words']) for s in seg)
    print(f'{end:.1f} s, {words} ord, {words / end:.1f} ord i sekundet')
    opts = ['--gl=swangle', f'--props={props}', '--timeout=240000', '--log=error']
    if os.environ.get('BROWSER'): opts.append('--browser-executable=' + os.environ['BROWSER'])
    if stills:
        for f in stills.split(','):
            subprocess.run(['npx', 'remotion', 'still', 'src/index.jsx', 'film', f'{out}-{f}.jpg', f'--frame={f}', '--scale=0.333', *opts], cwd=HERE, check=True)
        return
    raw = out + '.raw.mp4'
    subprocess.run(['npx', 'remotion', 'render', 'src/index.jsx', 'film', raw, '--crf=19', f'--concurrency={os.environ.get("CONCURRENCY", "4")}', *opts], cwd=HERE, check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-c:v', 'copy', '-af', 'loudnorm=I=-13:TP=-1.5:LRA=11,volume=0.4dB,alimiter=limit=0.84:level=false,aresample=48000',
                    '-c:a', 'aac', '-b:a', '160k', out], check=True)
    os.remove(raw); os.remove(props)

if __name__ == '__main__': main()
