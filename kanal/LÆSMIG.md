# Automatisk YouTube

- `queue/` er køen: hvert manus (JSON) bliver til én video. De tages i alfabetisk rækkefølge.
- `done/` er dem der er lagt op. `state.json` husker hvornår og hvilket video-id.
- `stats.json`: tal fra YouTube (hentes hver nat). `laering.md`: hvad der virker, og hvad der prøves af.
- `config.json`: `everyHours` = timer mellem videoer (1 = hver time), `paused: true` = pause, `startAt` = tidligste start (UTC, dansk tid minus 1 time).
- Selve arbejdet laves af GitHub Actions (`.github/workflows/youtube-auto.yml`) hver time.
- Login til YouTube ligger som hemmeligheder i GitHub (YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN), aldrig i filerne.

Manus-format: `{v: stemme, l: sprog, st: stil ("cine"), sg: kendetegn, ti: titel, b: [[tale, nøgleord, dag, scene]], yt: {title, description, tags}}`

## Musik og lyd
Efter optagelsen lægger `auto/mix.cjs` baggrundsmusik fra `music/` (Kevin MacLeod, CC BY 4.0, krediteres automatisk i YouTube-beskrivelsen) under stemmen og et bump i starten.
Musikken vælges ud fra stemningen (action/tense/adventure). Sæt `"music": "Hitman"` eller `"musicMood": "action"` i manus for at vælge selv. Numrene står i `music/index.json`.
