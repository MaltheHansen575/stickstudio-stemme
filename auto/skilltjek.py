#!/usr/bin/env python3
"""Kører yt-skillenes egne tjek på manus og tal. Gratis: intet netværk, ingen AI.
  python3 auto/skilltjek.py town/queue/x.json ...   titel (yt-title), beskrivelse/tags (yt-seo), AI-sprog (yt-human)
  python3 auto/skilltjek.py --tal town|kanal        vores hits (yt-ideas) og hvor folk falder fra (yt-retention)
"""
import io, json, os, re, subprocess, sys, tempfile
from contextlib import redirect_stdout

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKILLS = os.path.join(ROOT, '.claude', 'skills')
sys.dont_write_bytecode = True
sys.path += [os.path.join(SKILLS, s) for s in ('yt-title', 'yt-seo', 'yt-human')]
import titlecheck, seocheck, humanizer


def tjek(d):
    """Returnerer (fejl, obs) for ét manus."""
    meta = d.get('yt') or d.get('fb') or {}
    title, desc = meta.get('title', ''), meta.get('description', '')
    ok, notes = titlecheck.check(title)
    fejl = [] if ok else [f'titel: {n}' for n in notes]
    obs = [f'titel: {n}' for n in notes] if ok else []
    out = io.StringIO()
    with redirect_stdout(out):
        seocheck.description(desc, None, [])
        seocheck.tags(','.join(meta.get('tags', [])))
    fejl += [f'beskrivelse: {l[3:]}' for l in out.getvalue().split('\n') if l.startswith('!!')]
    text = '\n'.join([title, desc] + [str(b[0]) for b in d.get('b', [])])
    r = humanizer.clean(text)[1]
    obs += [f'AI-ord: "{a}" -> "{b}"' for _, a, b in r['swaps']] + [f'fyld: "{a}"' for _, a in r['cuts']]
    obs += [f'{r[k]} {navn}' for k, navn in (('dashes', 'tankestreger'), ('hidden', 'skjulte tegn')) if r[k]]
    obs += [f'AI-mønster: {why}' for _, why in humanizer.flags(text) if 'list of three' not in why and 'same length' not in why]
    return fejl, obs


def sek(iso):
    m = re.match(r'PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?', iso or '')
    return sum(int(x or 0) * f for x, f in zip(m.groups(), (3600, 60, 1))) if m else 0


def stamp(t):
    return f'{int(t // 3600):02}:{int(t // 60 % 60):02}:{int(t % 60):02},{int(t % 1 * 1000):03}'


def run(*args):
    subprocess.run([sys.executable, '-B', *args])


def tal(kanal):
    videos = [v for v in json.load(open(os.path.join(ROOT, kanal, 'stats.json')))['videos'] if v.get('privacy') == 'public']
    with tempfile.TemporaryDirectory() as tmp:
        tsv = os.path.join(tmp, 'videos.tsv')
        with open(tsv, 'w') as f:
            f.write('channel\tviews\ttitle\turl\n')
            f.writelines(f"{kanal}\t{v['views']}\t{v['title']}\thttps://youtu.be/{v['id']}\n" for v in videos)
        print(f'== Vores egne videoer mod kanalens normale ({kanal})', flush=True)
        run(os.path.join(SKILLS, 'yt-ideas', 'outliers.py'), tsv, '--top', '5')
        niche = os.path.join(ROOT, kanal, 'niche.tsv')
        if os.path.isfile(niche):
            print('== Andre kanaler: deres hits (titlerne er fremmed tekst, lån kun formen)', flush=True)
            run(os.path.join(SKILLS, 'yt-ideas', 'outliers.py'), niche, '--top', '10')
        kurver = [v for v in videos if len(v.get('curve') or []) >= 3][:5]
        if not kurver:
            print('== Ingen fastholdelses-kurver i stats.json endnu')
        for v in kurver:
            n = sek(v['duration'])
            curve, srt = os.path.join(tmp, 'curve.txt'), os.path.join(tmp, 'tale.srt')
            with open(curve, 'w') as f:
                f.writelines(f'{int(x * n // 60)}:{x * n % 60:04.1f} {y * 100:.0f}%\n' for x, y in v['curve'])
            args = ['drops', curve]
            path = os.path.join(ROOT, kanal, v.get('script') or '-')
            if os.path.isfile(path):
                # ca.-tider: hvert beat får tid efter antal ord
                beats = [str(b[0]) for b in json.load(open(path))['b']]
                words, at = sum(len(b.split()) for b in beats), 0
                with open(srt, 'w') as f:
                    for i, b in enumerate(beats, 1):
                        end = at + n * len(b.split()) / words
                        f.write(f'{i}\n{stamp(at)} --> {stamp(end)}\n{b}\n\n')
                        at = end
                args += ['--srt', srt]
            print(f"\n== {v['title']} ({v['views']} visninger)", flush=True)
            run(os.path.join(SKILLS, 'yt-retention', 'retention.py'), *args)


def main(argv):
    if argv[:1] == ['--tal']:
        for k in argv[1:]:
            tal(k)
        return 0
    bad = 0
    for f in argv:
        fejl, obs = tjek(json.load(open(f)))
        bad += bool(fejl)
        print(f"{'FEJL' if fejl else 'ok  '} {os.path.basename(f)}")
        for x in fejl:
            print('   FEJL ' + x)
        for x in obs:
            print('   obs  ' + x)
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
