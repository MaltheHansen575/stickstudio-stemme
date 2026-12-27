# Automatisk YouTube

- `queue/` er køen: hvert manus (JSON) bliver til én video. De tages i alfabetisk rækkefølge.
- `done/` er dem der er lagt op. `state.json` husker hvornår og hvilket video-id.
- `stats.json`: tal fra YouTube (hentes hver nat). `laering.md`: hvad der virker, og hvad der prøves af.
- `config.json`: `shortHours` = klokkeslæt (dansk tid, kl. 24 = 0) med en Short, `longHours` = klokkeslæt med en lang film (springes over, når `long/` er tom), `leadHours` = hvor mange timer før videoen må laves, `paused: true` = pause. Fra 27. dec 2026 (færre og bedre): 3 Shorts om dagen kl. 12, 20 og 22.
- Selve arbejdet laves af GitHub Actions (`.github/workflows/youtube-auto.yml`). Videoen laves i forvejen, og YouTube gør den selv offentlig præcis til tiden.
- `failed/`: manus, der ikke bestod tjekket. Find fejlen, ret dem, og læg dem tilbage i `queue/`.
- Login til YouTube ligger som hemmeligheder i GitHub (YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN), aldrig i filerne.

Manus-format: `{v: stemme, l: sprog, st: stil ("cine"), sg: kendetegn, ti: titel, b: [[tale, nøgleord, dag, scene]], yt: {title, description, tags}}`

## Musik og lyd
Efter optagelsen lægger `auto/mix.cjs` baggrundsmusik fra `music/` (Kevin MacLeod, CC BY 4.0, krediteres automatisk i YouTube-beskrivelsen) under stemmen og et bump i starten.
Musikken vælges ud fra stemningen (action/tense/adventure). Sæt `"music": "Hitman"` eller `"musicMood": "action"` i manus for at vælge selv. Numrene står i `music/index.json`.

## Fast lydstyrke og tjek før upload
`auto/mix.cjs` løfter alle videoer til -14 LUFS (YouTubes niveau) med toppe under -1 dBTP. `auto/check.cjs` tjekker den færdige video og stopper upload ved manglende lyd, forkert format, sort eller frosset billede. Kontrolbillederne ligger sammen med videoen under GitHub Actions i 7 dage.

## Billeder (ny stil 26. dec 2026, efter Malthes forbilleder)
Malthe har sendt to lange overlevelsesfilm fra Facebook (Karry Foru og Ek Dk): **sådan skal Stickmind se ud**. Lav egne historier og figurer, aldrig en kopi.
- Figurerne har hvidt hoved, tyk sort streg, hår og tøj (`figur.js`). `sg` med "hat" eller "cap" giver en strikhue.
- Stederne er tegnet med streg i dæmpede farver og blå nætter. Brug `night: true` tit.
- Teksten er små hvide sætninger. Kun nøgleordet i beat 1 vises, stort og gult: hold det på 1-2 ord (`"1 YEAR"`). De andre nøgleord vises ikke.
- Med `look: "horde"` må `zombie` og `person` ikke også stå i `props` (de tegnes oveni flokken).
- Nævnes en mindre ting (reb, dåse, vand, nøgle ...), klippes der selv til et nærbillede af den. Ordene står i `ting.js`. `"things": false` i scenen slår det fra.
- `look: "firetower"` (brandtårn udefra med flokken om benene, `empty: true` uden flok) og `look: "horde"` (flokken forfra) viser stedet uden hovedperson. Brug et af dem mindst hver 4. beat, når historien har zombier.
- Historien: "du" bor et umuligt sted i et år (`"1 Year Living in ..."`), faste regler, dage der går, og en slutning, der afgør det hele. Intet spørgsmål til seeren til sidst, og første sætning handler om "you".
- Se på et manus uden at lave video: `node auto/stills.cjs manus.json udmappe`. Forbilledet er `kanal/prove-taarn.json`.
- `look` i scenen giver et særligt sted oven på `set`: `cabin` (kahyt), `tower` (brandtårn), `control` (maskinrum), `rubble` (murbrokker), `lifeboat` (redningsbåd), `field` (mark med gård), `barn`, `bridge`, `river`, `library`, `incar` (inde i bilen, med `"snowy": true` for sne). Brug det altid, når det passer.
- Siger teksten crowd, people, families, students eller lignende, og er `person` med i `props`, kommer der flere mennesker. Zombier kommer i flok ved `"mood": "danger"`.
- `mood` styrer ansigt og farver: calm smiler, tense er bekymret, danger er bange og rød. Skift mellem dem.
- Skriv ikke "Real fact:" foran fakta. Brug højst ét "Real rule:" eller "Real trick:" pr. video.

## Første billede (27. dec 2026)
Se første billede med lyden fra: kan man se faren uden en eneste lyd? Vis faren stort, ikke en figur der står og ser bange ud. Zombier: `look: "horde"`. Brand: `look: "blaze"` (ildmuren, uden hovedperson). Ellers et nærbillede af det mærkelige.

## Vis det, der bliver sagt
Tjek altid nye manus med `node auto/manus.cjs kanal/queue/*.json kanal/long/*.json`. Ukendte steder, handlinger og rekvisitter er fejl, for dem tegner motoren ikke. Den advarer også, når en ting nævnes uden at blive vist, og når samme billede kommer tre gange i træk. Listerne står øverst i `stick.js`.

## Detaljer i billedet (27. dec 2026, efter sammenligningen med forbillederne)
- **Nyt sted eller ny ting hvert 2.-3. sekund.** Skift `set` eller `look` i hvert beat, og brug `props` til en ting, der nævnes. Den samme stue eller skov må ikke gå igen i flere beats i træk.
- **Hovedpersonen mindre i de brede billeder**: brug `look` eller et bredt skud, så stedet ses omkring ham. Nærbilleder kun, hvor en ting skal ses tæt.
- **Små detaljer i baggrunden**: vinduer, skilte, hylder, billeder på væggen.
- Bevar det faste: hovedpersonens udseende (`sg`), én lille hvid tekst nederst og "DAY X" af og til.
