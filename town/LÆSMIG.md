# In This Town (kanal nr. 2)

Fungerer præcis som `kanal/`, men uploader til den anden YouTube-kanal.
- `queue/`, `done/`, `config.json`, `state.json`, `stats.json`, `laering.md` – samme betydning som i `kanal/`.
- Workflow: `.github/workflows/town-auto.yml` (tjekker hvert 20. minut; en ny video starter, når der er gået `everyHours` - 0,25 time siden sidste upload: everyHours 1 giver ca. 18 om dagen) og `town-stats.yml` (tal hver nat).
- Login til kanal 2 ligger som GitHub-hemmeligheder: YT2_CLIENT_ID, YT2_CLIENT_SECRET, YT2_REFRESH_TOKEN.
  Mangler YT2_REFRESH_TOKEN, springer workflowet bare over (ingen fejl).

## 3D-stil (blokkede figurer)
Kanal 2 laves i 3D med `town3d/` (Three.js) i stedet for stickman: `auto/tts.cjs` laver stemme og ord-tider, `auto/render3d.cjs` filmer siden `town3d/town3d.html` billede for billede.
Ekstra felter i scene-objektet (alle valgfri):
- `cast`: liste af figurer, fx `["hero:laugh","clown:walk","doctor:sad"]`. Typer: hero (rød kasket), kid, adult, mom, dad, old, clown, doctor, mayor, zombie, dog. Handlinger: stand, walk, run, talk, point, laugh, cheer, panic, sit, sad, think, look, hide, fall, sleep, reach, carry. Uden cast: hero + (person → adult og kid, zombie, dog).
- `shot`: aerial, wide, medium, close, low, over (første beat er aerial som standard).
- `weather`: snow, rain, confetti (fest) eller coins (guldmønter der falder), `snowAmt` 0-1, `snowRamp` 0-1 (sneen tager til fra det sted i beatet), `snowy`: true (sne på jorden), `sky`: day/grey/party/night, `face`: smile/laugh/sad/shock/neutral for hovedfiguren.
- Inde-sæt: room, house (seng), school (tavle og borde); alt andet er byen.
- `emo`: tegn over hovedet på en figur (bang, q, z, drop, heart). Sættes ellers automatisk ud fra handlingen (panic → !, think → ?, sleep → Z, sad → dråbe).
- `shot2`: anden indstilling i lange beats (over 2,8 sek. klippes der automatisk midtvejs), `oneShot`: true for ét langt skud.
- Baggrunden har af sig selv biler, skyer og forbipasserende.

## Musik og lyd
`auto/mix.cjs` bruger **altid** `"In This Town Classic"` (`music/In_This_Town_Classic.wav`) på alle videoer med `kind = town`, både Shorts og samlevideoer. Det er en original, licensfri (CC0) 40-sek. loop i samme mørke, drømmende stemning som "Numbers"/TEMPOREX, som de største In This Town-videoer bruger – dog uden ophavsret, så kanalen kan monetariseres.
Musikken ligger ca. 9 dB under stemmen, duckes ved tale, falder ud i stilhedsmomentet og krediteres automatisk i beskrivelsen. `whoosh` ved hvert klip.
Sæt `"rate": 1.32` i manus for den hurtige, lidt højere fortællerstemme (`auto/tts.cjs` resampler lyd + ord-tider sammen, svarende til CapCut 1,3x med "keep pitch" fra).
`town3d/town3d.js` klipper ca. hvert 1,3. sekund, bruger ét stort hvidt ord med tyk sort kant ad gangen og starter på et tæt skud, ikke en aerial.

## Lange samlevideoer (4 om dagen)
`.github/workflows/long-kanal2.yml` kører kl. ca. 08.41, 12.41, 16.41 og 20.41 dansk tid. `auto/long.cjs town` samler 8 historier (helst nogle der allerede er lagt op som Shorts) til én "In This Town Stories Compilation #N" i 16:9 (1280×720, ca. 9-10 min), som laves i 3D og lægges op som almindelig video. Brugte historier huskes i `town/long.json`.
