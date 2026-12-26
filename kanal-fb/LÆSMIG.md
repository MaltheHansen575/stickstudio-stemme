# Automatisk Facebook

- Stickmind-film på 8-10 min (16:9, 1280x720) til Facebook-siden Stickmind689 (Malthes valg 26. dec 2026).
- `queue/` er køen, tages i alfabetisk rækkefølge. `done/` er dem der er lagt op. `kladde/` bliver aldrig lagt op. `state.json` husker tidspunkter og video-id.
- `config.json`: `hours` = faste tidspunkter i dansk tid (nu kl. 9, 13, 18 og 21, Malthes valg 26. dec 2026), `paused: true` = pause.
- Workflowet `.github/workflows/facebook-auto.yml` kigger hver time, laver videoen op til ca. 2 timer før, lægger musik på, tjekker den og lægger den op til tiden.
- Nøglen er den samme som til Instagram: hemmeligheden IG_TOKEN i GitHub (systembrugeren "Stickmind uploder", udløber ikke), aldrig i filerne. Systembrugeren skal have adgang til siden i Business Suite. Side-id står i config.json som pageId.

Manus-format som Stickmind (`kanal/LÆSMIG.md`, også reglerne for billeder), plus `"a": "16:9"` og `fb: {title, description, tags}`. **1.550-1.900 ord, 80-100 beats.** Hver film er en hel historie med slutning. Byg den gerne på en Shorts-serie fra `kanal/`, der klarede sig godt.
Navngivning: `ÅÅÅÅ-MM-DD-N-emne-full.json`. Eksempel: `2026-12-26-1-a-supermarket-full.json`.

## Kvalitet: læs dette før du skriver (Malthes krav: lige så godt som forbillederne)
Forbilleder (kun stil, aldrig kopi): "Where To Live In A Zombie Apocalypse In America (Full Story)" (Days After The End, ca. 35 min) og "Zombie Outbreak: 100 Days Trapped on the 40th Floor | Full Movie" (Survival Mode, ca. 62 min, 10.900 likes). Begge: én fortæller, én figur, malede baggrunde, 16:9, rolig men nervepirrende fortælling.

Det der gør dem gode, og som hver film SKAL have:
1. Krog i de første 10 sekunder: præcis situation + regel + ur. Fx "You have seven days, one road map and a notebook." Ingen opvarmning.
2. Et klart mål og en tikkende tidsfrist hele filmen igennem (dagtæller, forsyninger der tæller ned: "Water: 3 bottles left").
3. Konkrete, troværdige overlevelsesdetaljer: tal, ting, mængder, steder, valg med konsekvens. Seeren skal tænke "hvad ville jeg gøre?".
4. Navngivne bifigurer (højst 2-3 pr. film) med hver sin personlighed og egen bue; mindst ét følelsesmæssigt øjeblik pr. film.
5. Rytme: ny trussel, opdagelse eller vending ca. hvert 2.-3. minut (hver ~25. beat). Plant ting tidligt, som betaler sig senere.
6. Varierede scener: skift set mindst hver 6.-10. beat, skift mellem dag/nat og mood (calm → tense → danger → calm). Aldrig 20 beats i træk samme sted.
7. Sproget: korte sætninger, nutid, "you". Ingen gentagne fraser. Tal, som en der fortæller en historie højt.
8. Afslutning: en tilfredsstillende udgang og et sidste lille twist.
9. Titler i forbilledernes form: "<Situation> for <N> Days <twist> (Full Story)". Beskrivelse: 2 sætninger der rejser et spørgsmål.
Tjek før commit: Læs din egen film igennem som seer. Hvis der er et stykke på 3 minutter uden noget nyt, så omskriv det.
