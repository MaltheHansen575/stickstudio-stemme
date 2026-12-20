# Automatisk Facebook

- Lange vandrette videoer (16:9, 1280x720, ca. 20 min) til Facebook-siden.
- `queue/` er køen, tages i alfabetisk rækkefølge. `done/` er dem der er lagt op. `state.json` husker tidspunkter og video-id.
- `config.json`: `hours` = faste tidspunkter i dansk tid (06, 09, 12, 15 = serie A; 18, 21, 00, 03 = serie B), `paused: true` = pause, `startAt` = tidligste start (UTC).
- Workflowet `.github/workflows/facebook-auto.yml` kigger hver time, laver videoen op til ca. 2 timer før og lægger den op til tiden.
- Nøglen til Facebook ligger som hemmeligheden FB_PAGE_TOKEN i GitHub, aldrig i filerne. Side-id (Stickmind689) står i config.json som pageId. Uden nøglen springer robotten bare over.

Manus-format som YouTube, plus `"a": "16:9"` og `fb: {title, description, tags}`. Op til 600 beats (ca. 210 beats = 20 min).
Navngivning: `ÅÅÅÅ-MM-DD-N-serie-del.json`, N = 1..8 i rækkefølgen 06, 09, 12, 15, 18, 21, 00, 03.
