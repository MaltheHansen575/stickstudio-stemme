# Stickminds stil fra 2. januar 2027: kærlighedshistorier med blokfigurer

Malthe 2. jan 2027: "det er det, vi kører fra nu af". Forbilledet er instagram.com/bloxmaker1: lån opbygning, billeder og tempo, aldrig hans historier, replikker eller navne.

**Sådan er en film bygget (45-58 s, 120-175 engelske ord, 20-23 korte sætninger)**
1. Sætning 1 er en mærkelig regel om kærlighed i byen, og den skal kunne SES på en figur: "In this town, when somebody breaks your heart, you lose your color."
2. Sætning 2-4: et sødt eller sjovt eksempel på reglen med andre folk i byen.
3. Sætning 5: "Mine never did." Fortælleren er undtagelsen. Derefter ensomheden.
4. Midt i filmen dukker ét menneske op. Små, skæve detaljer (supper, skyer, en gås), ikke store ord.
5. Et lyst øjeblik, og lige bagefter tabet. Sidste sætning vender det hele og stopper midt i: "Hers had just turned gray." Intet spørgsmål til seeren.
- "I"-fortæller, rolig og tør. Korte sætninger. 2-4 replikker med andre stemmer. Ingen tankestreger.
- Det, der bliver sagt, skal ses. Brug kun det, motoren kan vise (listerne nedenfor). En frakke eller en kat findes ikke, så nævn dem ikke.
- Hovedpersonerne er voksne, og alt er uskyldigt: kigge, holde i hånd, le, kramme.

**Serier:** en historie har 2-3 dele. Del 2 og 3 starter med to korte sætninger, der genfortæller det vigtigste, med `"who":"Previously"`. Del 1 får altid flest visninger, så lav hellere en ny historie med en ny regel end en del 4. Alle dele skal kunne forstås alene. Titel: reglen eller vendingen, ét ord med STORT, 💔 og (Part N).
Ideer til regler, der kan ses: tal over hovedet (`sign`), man bliver gennemsigtig (`ghost`), svæver (`float`), krymper (`size`), mister farven (`gray`), et hjerte over hovedet (`sign=heart`), et brev, en nøgle eller et lys, man bærer.

## Manus
Forbillede: `kanal/queue/` eller `kanal/done/` `...graa-1.json`. Tjek med `node auto/manus.cjs fil.json` (ingen FEJL) og `python3 auto/skilltjek.py fil.json`.

```json
{"v":"am_michael","l":"en","st":"blok","rate":1.08,"speed":1,"music":"In This Town Lanterns","ti":"...",
 "cast":{"noah":"jax","ivy":"mia"},
 "yt":{"title":"...","description":"...","tags":["..."],"categoryId":"1"},
 "b":[["Is this seat taken?","seat","",{"at":"park","voice":"af_heart","who":"Ivy",
   "shots":[{"cam":"two","w":0.6,"who":{"noah":"sit x=-2.05 gray=1 face=sad>shock look=20","ivy":"sit x=2.05 talk look=-20"}},
            {"cam":"close:ivy","w":0.4,"who":{"ivy":"sit x=2.05 face=laugh"}}]}]]}
```
- Hver sætning: `[tale, gule ord i teksten, "", scene]`. Scenen har `at` (sted) og `shots` (klip). Over 12 ord = mindst to klip. Mål: 28-34 klip pr. film. `w` er klippets andel af sætningen.
- `voice` + `who`: en anden stemme og navneskiltet. Kvinder `af_heart`, `af_bella`, `af_aoede`, `bf_emma`; mænd `bm_george`, `am_fenrir`, `am_puck`. Hovedpersonens egne replikker beholder fortællerens stemme, men får `who`.
- Klip kan have `at`, `time` (day, dusk, night), `weather` (rain, snow, petals; kun ude), `crowd:1` (folk, der går på gaden), `train:"60>0"` (toget på stationen kører ind).

**Steder (`at`):** street (dag), park (solnedgang, bænk ved en sø; `sit x=-2.05` og `x=2.05` sidder på bænken), kitchen (nat, bord med lagkage foran figuren), bakery (bag disken), room (soveværelse, seng ved `x=-7.4 y=-1 lie`), station (perron).

**Kamera (`cam`):** close, medium, low, high, hand (hånden eller tingen), two (alle i klippet), wide, back (bagfra mod søen), fly (ned over byen, kun street), goose. `close:ivy` vælger, hvem der ses på. Skift mellem tæt på og langt fra. Mindst halvdelen skal være tæt på.

**Figurens ord:**
- `sit walk run lie kneel talk` (`talk` = munden bevæger sig)
- `x y` plads (to personer: omkring -2 og 2), `turn` i grader (0 ser på os, 60 mod højre i billedet, -60 mod venstre, 180 væk)
- `look` (drej hovedet), `nod` (kig ned), `tilt`, i grader
- `face=` smile sad cry neutral think love laugh shock blink
- `arm= armL= armR=` wave hold reach up point hug see cry talk down. L er til venstre i billedet.
- `hold= holdL=` mug flower letter phone gift ring heart umbrella balloon suitcase photo key candle jar
- `gray ghost` 0-1, `float`, `size`, `handL handR` (1 = farve i hånden, 0 = grå), `sign=4` (tekst over hovedet, `_` er mellemrum, `sign=heart`), `signcol=#ff5f8f`
- `>` betyder fra og til i løbet af klippet: `gray=0>1`, `x=6>2`, `face=smile>sad`

**Figurer (til `cast`):** mænd ben (langt brunt hår, orange trøje), dad (brunt hår, grå trøje), dad_rain (gult regntøj), fogg (skaldet, overskæg), gary (langt skæg), jax (lyst hår, blå hættetrøje), kai (sort hår, gul hættetrøje), lunchlady (kokkehue, bageren), mayor (høj hat), milo (krøller), pizza_guy, principal, red (rød hue), remy (sort hår, orange T-shirt), santa, teacher, theo (sort hår, briller, grøn trøje), dex, doctor, doctor_suit, pip (nisse). Kvinder grandma, holly, ivy, lily (langt lyst hår), mia (sort hår, gul stribet trøje), mom (langt hår, grøn strik), mrsclaus, nora (langt brunt hår, lilla trøje), rosa (sort hår, grå trøje), skye, tess (rødt hår), zoe (lyserødt hår).
Brug nye hovedpersoner i hver ny historie.

## Maskineriet
`auto/tts.cjs` (stemme) → `blok/film.py` (billeder, delt på 16 maskiner på GitHub) → `blok/saml.py` (klip og tekst) → `auto/mix.cjs` → `auto/check.cjs`. `blok/ord.json` er alle tilladte ord. `blok/lib.py` former og ansigter, `blok/steder.py` stederne, `blok/rbx.py` figurerne.
Stillbilleder: `python3 blok/film.py tl.json ud --stills` (kræver `sh blok/klar.sh ~/tse` og `TSE=~/tse`).

**Figurerne tilhører Roblox og deres skabere. Læg dem aldrig i dette repo**; `blok/klar.sh` henter dem fra Town Story Engine, hver gang der laves film. Roblox har skrevet, at man må bruge figurerne i videoer og tjene på dem gennem YouTubes reklamer (devforum.roblox.com/t/1843674). Sælg ikke ting med dem, og brug ikke Roblox' logo eller navn som kanalens eget.
