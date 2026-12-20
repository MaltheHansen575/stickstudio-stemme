# Automatisk Facebook

- Lange vandrette videoer (16:9, 1280x720, ca. 20 min) til Facebook-siden.
- `queue/` er køen, tages i alfabetisk rækkefølge. `done/` er dem der er lagt op. `state.json` husker tidspunkter og video-id.
- `config.json`: `hours` = faste tidspunkter i dansk tid (06, 09, 12, 15 = serie A; 18, 21, 00, 03 = serie B), `paused: true` = pause, `startAt` = tidligste start (UTC).
- Workflowet `.github/workflows/facebook-auto.yml` kigger hver time, laver videoen op til ca. 2 timer før og lægger den op til tiden.
- Nøglen til Facebook ligger som hemmeligheden FB_PAGE_TOKEN i GitHub, aldrig i filerne. Side-id (Stickmind689) står i config.json som pageId. Uden nøglen springer robotten bare over.

Manus-format som YouTube, plus `"a": "16:9"` og `fb: {title, description, tags}`. Op til 600 beats (ca. 210 beats = 20 min).
Navngivning: `ÅÅÅÅ-MM-DD-N-serie-del.json`, N = 1..8 i rækkefølgen 06, 09, 12, 15, 18, 21, 00, 03.

## Kvalitet: læs dette før du skriver (Malthes krav: lige så godt som forbillederne)
Forbilleder (kun stil, aldrig kopi): "Where To Live In A Zombie Apocalypse In America (Full Story)" (Days After The End, ca. 35 min) og "Zombie Outbreak: 100 Days Trapped on the 40th Floor | Full Movie" (Survival Mode, ca. 62 min, 10.900 likes). Begge: én fortæller, én figur, malede baggrunde, 16:9, rolig men nervepirrende fortælling.

Det der gør dem gode, og som hvert afsnit SKAL have:
1. Krog i de første 10 sekunder: præcis situation + regel + ur. Fx "You have seven days, one road map and a notebook." Ingen opvarmning.
2. Et klart mål og en tikkende tidsfrist hele serien igennem (dagtæller, forsyninger der tæller ned: "Water: 3 bottles left").
3. Konkrete, troværdige overlevelsesdetaljer: tal, ting, mængder, steder, valg med konsekvens. Seeren skal tænke "hvad ville jeg gøre?".
4. Navngivne bifigurer (højst 2-3 pr. serie) med hver sin personlighed og egen bue; mindst ét følelsesmæssigt øjeblik pr. afsnit.
5. Rytme: ny trussel, opdagelse eller vending ca. hvert 2.-3. minut (hver ~25. beat). Plant ting tidligt, som betaler sig senere.
6. Varierede scener: skift set mindst hver 6.-10. beat, skift mellem dag/nat og mood (calm → tense → danger → calm). Aldrig 20 beats i træk samme sted.
7. Sproget: korte sætninger, nutid, "you". Ingen gentagne fraser. Tal, som en der fortæller en historie højt.
8. Afslutning: del 1-3 med en ægte cliffhanger (ikke bare "something happened"); del 4 med en tilfredsstillende udgang og et sidste lille twist.
9. Titler i forbilledernes form: "<Situation> for <N> Days <twist> (Full Story, Part X)". Beskrivelse: 2 sætninger der rejser et spørgsmål.
Tjek før commit: Læs dit eget afsnit igennem som seer. Hvis der er et stykke på 3 minutter uden noget nyt, så omskriv det.
