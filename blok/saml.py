# Sætter billederne sammen: python3 blok/saml.py tl.json billedmappe raw.mp4   (derefter auto/mix.cjs)
# Under 30 billeder/sek. gøres glat (ikke når nogen taler, for så sløres munden). Blødt skær om lyse ting, tekst på to korte ord og navn på den, der taler.
import sys, json, math, os, glob, subprocess, re, tempfile
from PIL import Image, ImageDraw, ImageFont, ImageFilter
tl, fr, out = sys.argv[1:4]; HERE = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(tl)); W, H = 1080, 1920; F = HERE + '/../town3d/fonts/Poppins-Bold.ttf'
tmp = tempfile.mkdtemp(); K = json.load(open(fr + '/klip.json')); J, FPS = K['klip'], K['fps']; TAL = [any(' talk' in ' ' + a for a in k.get('who', {}).values()) for b in D['tl'] for k in b['scene']['shots']]; run = lambda *a: subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], check=True)
parts = []; n0 = 0
for n, (a, d) in enumerate(J):
    need = math.ceil((a + d) * FPS - 1e-6) - math.ceil(a * FPS - 1e-6); have = len(glob.glob(f'{fr}/{n:02d}_*.jpg'))
    if abs(have - need) > 1:   # tiderne i klip.json er afrundet, så ét billede fra eller til er i orden
        sys.exit(f'klip {n}: {have} billeder, skal være {need}')
for n, (a, d) in enumerate(J):
    f1 = round((a + d) * 30); k = f1 - n0; n0 = f1; p = f'{tmp}/{n:02d}.mp4'
    run('-framerate', str(FPS), '-i', f'{fr}/{n:02d}_%03d.jpg', '-vf', ('fps=30,' if FPS == 30 or TAL[n] else 'minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none,') + "tpad=stop_mode=clone:stop_duration=1,scale=1080:1920:flags=lanczos,unsharp=5:5:.5,format=gbrp,split[a][b];[b]scale=270:-2,curves=all='0/0 .72/0 1/.75',gblur=14,scale=1080:1920[c];[a][c]blend=all_mode=screen:all_opacity=.35,eq=saturation=1.08:contrast=1.04,format=yuv420p", '-frames:v', str(k), '-c:v', 'libx264', '-crf', '15', '-preset', 'fast', p); parts.append(p)
open(tmp + '/l.txt', 'w').write(''.join(f"file '{p}'\n" for p in parts))
# ---------- tekst ----------
bare = lambda w: re.sub(r"[^a-z0-9']", '', w.lower()); f = ImageFont.truetype(F, 90); fs = ImageFont.truetype(F, 40); evs = []
for b in D['tl']:
    g = []
    for w in b['words']:
        if g and len(g[-1]) < 2 and not re.search(r'[.,!?]$', g[-1][0]['w']) and len(g[-1][0]['w'] + w['w']) < 13: g[-1].append(w)
        else: g.append([w])
    keys = {bare(k) for k in str(b.get('kw') or '').split()}
    for i, q in enumerate(g): evs.append((b['start'] + q[0]['s'] - .03, [(w['w'], bare(w['w']) in keys) for w in q], b['scene'].get('who')))
def card(words, who):
    im = Image.new('RGBA', (W, 260)); d = ImageDraw.Draw(im); sp = 22; ws = [d.textlength(w, font=f) for w, _ in words]; x = (W - sum(ws) - sp * (len(ws) - 1)) / 2; xs = []
    for w in ws: xs.append(x); x += w + sp
    sh = Image.new('RGBA', im.size); sd = ImageDraw.Draw(sh); [sd.text((a, 128), w, font=f, fill=(0, 0, 0, 190), stroke_width=11, stroke_fill=(0, 0, 0, 190)) for a, (w, _) in zip(xs, words)]; im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(7)), (0, 5)); d = ImageDraw.Draw(im)
    [d.text((a, 128), w, font=f, fill=(20, 16, 18), stroke_width=9, stroke_fill=(20, 16, 18)) for a, (w, _) in zip(xs, words)]; [d.text((a, 128), w, font=f, fill='#ffd84a' if k else '#ffffff') for a, (w, k) in zip(xs, words)]
    if who: u = who.upper(); z = d.textlength(u, font=fs); d.rounded_rectangle((W / 2 - z / 2 - 24, 44, W / 2 + z / 2 + 24, 104), 30, fill='#e0a51e', outline=(20, 16, 18), width=6); d.text((W / 2, 75), u, font=fs, fill='#ffffff', anchor='mm')
    return im
Image.new('RGBA', (W, 260)).save(tmp + '/tom.png'); tot = n0 / 30; L = [('tom.png', evs[0][0])]
for i, (t, w, who) in enumerate(evs): card(w, who).save(f'{tmp}/t{i}.png'); L.append((f't{i}.png', (evs[i + 1][0] if i + 1 < len(evs) else tot) - t))
open(tmp + '/t.txt', 'w').write(''.join(f"file '{tmp}/{a}'\nduration {max(.03, d):.3f}\n" for a, d in L) + f"file '{tmp}/{L[-1][0]}'\n")
run('-f', 'concat', '-safe', '0', '-i', tmp + '/l.txt', '-f', 'concat', '-safe', '0', '-i', tmp + '/t.txt', '-i', os.path.join(os.path.dirname(tl), 'voice.wav'), '-filter_complex', '[1:v]fps=30,format=rgba[t];[0:v][t]overlay=0:1215:eof_action=repeat[v]', '-map', '[v]', '-map', '2:a', '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-t', f'{tot:.3f}', '-movflags', '+faststart', out)
cuts = [a for a, _ in J][1:]; json.dump(cuts, open(out.rsplit('.', 1)[0] + '.cuts.json', 'w')); print('færdig', round(tot, 1))
