# Automatisk YouTube

- `queue/` er køen: hvert manus (JSON) bliver til én video. De tages i alfabetisk rækkefølge.
- `done/` er dem der er lagt op. `state.json` husker hvornår og hvilket video-id.
- `stats.json`: tal fra YouTube (hentes hver nat). `laering.md`: hvad der virker, og hvad der prøves af.
- `config.json`: timer (dansk tid) i `longHours` = lang film, `skipHours` = ingen video, resten = en Short (ca. 6 om dagen), `paused: true` = pause, `startAt` = tidligste start (UTC, dansk tid minus 1 time).
- Selve arbejdet laves af GitHub Actions (`.github/workflows/youtube-auto.yml`) hver time.
- Login til YouTube ligger som hemmeligheder i GitHub (YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN), aldrig i filerne.

Manus-format: `{v: stemme, l: sprog, st: stil ("cine"), sg: kendetegn, ti: titel, b: [[tale, nøgleord, dag, scene]], yt: {title, description, tags}}`

## Musik og lyd
Efter optagelsen lægger `auto/mix.cjs` baggrundsmusik fra `music/` (Kevin MacLeod, CC BY 4.0, krediteres automatisk i YouTube-beskrivelsen) under stemmen og et bump i starten.
Musikken vælges ud fra stemningen (action/tense/adventure). Sæt `"music": "Hitman"` eller `"musicMood": "action"` i manus for at vælge selv. Numrene står i `music/index.json`.

## Fast lydstyrke og tjek før upload
`auto/mix.cjs` løfter alle videoer til -14 LUFS (YouTubes niveau) med toppe under -1 dBTP. `auto/check.cjs` tjekker den færdige video og stopper upload ved manglende lyd, forkert format, sort eller frosset billede. Kontrolbillederne ligger sammen med videoen under GitHub Actions i 7 dage.

## Vis det, der bliver sagt
Tjek altid nye manus med `node auto/manus.cjs kanal/queue/*.json kanal/long/*.json`. Ukendte steder, handlinger og rekvisitter er fejl, for dem tegner motoren ikke. Den advarer også, når en ting nævnes uden at blive vist, og når samme billede kommer tre gange i træk. Listerne står øverst i `stick.js`.
