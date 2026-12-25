# Automatisk YouTube

- `queue/` er køen: hvert manus (JSON) bliver til én video. De tages i alfabetisk rækkefølge.
- `done/` er dem der er lagt op. `state.json` husker hvornår og hvilket video-id.
- `stats.json`: tal fra YouTube (hentes hver nat). `laering.md`: hvad der virker, og hvad der prøves af.
- `config.json`: `shortHours` = klokkeslæt (dansk tid, kl. 24 = 0) med en Short, `longHours` = klokkeslæt med en lang film (springes over, når `long/` er tom), `leadHours` = hvor mange timer før videoen må laves, `paused: true` = pause. Malthe valgte 25. dec 2026 10 Shorts om dagen: kl. 8, 10, 12, 14, 16, 17, 18, 20, 22 og 24.
- Selve arbejdet laves af GitHub Actions (`.github/workflows/youtube-auto.yml`). Videoen laves i forvejen, og YouTube gør den selv offentlig præcis til tiden.
- `failed/`: manus, der ikke bestod tjekket. Find fejlen, ret dem, og læg dem tilbage i `queue/`.
- Login til YouTube ligger som hemmeligheder i GitHub (YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN), aldrig i filerne.

Manus-format: `{v: stemme, l: sprog, st: stil ("cine"), sg: kendetegn, ti: titel, b: [[tale, nøgleord, dag, scene]], yt: {title, description, tags}}`

## Musik og lyd
Efter optagelsen lægger `auto/mix.cjs` baggrundsmusik fra `music/` (Kevin MacLeod, CC BY 4.0, krediteres automatisk i YouTube-beskrivelsen) under stemmen og et bump i starten.
Musikken vælges ud fra stemningen (action/tense/adventure). Sæt `"music": "Hitman"` eller `"musicMood": "action"` i manus for at vælge selv. Numrene står i `music/index.json`.

## Fast lydstyrke og tjek før upload
`auto/mix.cjs` løfter alle videoer til -14 LUFS (YouTubes niveau) med toppe under -1 dBTP. `auto/check.cjs` tjekker den færdige video og stopper upload ved manglende lyd, forkert format, sort eller frosset billede. Kontrolbillederne ligger sammen med videoen under GitHub Actions i 7 dage.

## Billeder (nyt 25. dec 2026)
- Ting, der bliver nævnt, dukker op som et stort klistermærke på selve ordet, helt af sig selv. Ordene og tegningerne står i `ting.js` (fx bathtub, key, helicopter, candle, bridge). Brug konkrete ting i teksten, så billedet skifter. `"things": false` i scenen slår det fra.
- `look` i scenen giver et særligt sted oven på `set`: `cabin` (kahyt), `tower` (brandtårn), `control` (maskinrum), `rubble` (murbrokker), `lifeboat` (redningsbåd), `field` (mark med gård), `barn`, `bridge`, `river`, `library`, `incar` (inde i bilen, med `"snowy": true` for sne). Brug det altid, når det passer.
- Siger teksten crowd, people, families, students eller lignende, og er `person` med i `props`, kommer der flere mennesker. Zombier kommer i flok ved `"mood": "danger"`.
- `mood` styrer ansigt og farver: calm smiler, tense er bekymret, danger er bange og rød. Skift mellem dem.
- Nøgleordet i beat 1 er det store skilt i første billede. Det skal være selve chokket (`"2,000 PEOPLE. LOCKED IN."`), ikke `"WHAT IF"`.
- Skriv ikke "Real fact:" foran fakta. Brug højst ét "Real rule:" eller "Real trick:" pr. video.

## Vis det, der bliver sagt
Tjek altid nye manus med `node auto/manus.cjs kanal/queue/*.json kanal/long/*.json`. Ukendte steder, handlinger og rekvisitter er fejl, for dem tegner motoren ikke. Den advarer også, når en ting nævnes uden at blive vist, og når samme billede kommer tre gange i træk. Listerne står øverst i `stick.js`.
