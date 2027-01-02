# Automatisk YouTube

**Stilen er skiftet 2. jan 2027: kærlighedshistorier med blokfigurer. Følg `blok/LÆSMIG.md`.** Afsnittet "Stilen (Malthe, 28. dec 2026)" og det om `"st":"toy"` herunder er historie og bruges ikke til nye manus.

- `queue/` er køen: hvert manus (JSON) bliver til én video. De tages i alfabetisk rækkefølge.
- `done/` er dem der er lagt op. `state.json` husker hvornår og hvilket video-id.
- `stats.json`: tal fra YouTube (hentes hver nat). `laering.md`: hvad der virker, og hvad der prøves af.
- `config.json`: `shortHours` = klokkeslæt (dansk tid, kl. 24 = 0) med en Short, `longHours` = klokkeslæt med en lang film (bruges ikke lige nu, `long/` er tom), `leadHours` = hvor mange timer før videoen må laves, `paused: true` = pause. Fra 2. jan 2027: 1 Short om dagen kl. 20.
- Selve arbejdet laves af GitHub Actions (`.github/workflows/youtube-auto.yml`). Videoen laves i forvejen, og YouTube gør den selv offentlig præcis til tiden.
- `failed/`: manus, der ikke bestod tjekket. Find fejlen, ret dem, og læg dem tilbage i `queue/`.
- Login til YouTube ligger som hemmeligheder i GitHub (YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN), aldrig i filerne.

## Stilen (Malthe, 28. dec 2026): 3D-figurer, hurtigt, intenst og overdrevet
Forbillederne er instagram.com/dannyissodrunk og /lil.timmy6769. Lån opbygningen, aldrig historier, replikker eller figurer.

**Historien (40-55 s, 150-200 engelske ord)**
- Beat 1 er en regel, der straks går galt, i højst 14 ord: "Never give a goldfish to a man who hasn't slept in three days!" Beat 2 peger på seeren: "That man is you."
- "You"-fortæller. Folk siger deres replikker højt i citationstegn: `And you go, "GERALD?! BUDDY?!"`
- Alt er overdrevet: ingen er bare overraskede, de skriger, hulker eller synger opera. Reaktionen er altid for stor til problemet.
- En joke eller et nyt problem hvert 5. sekund. Tre forsøg, der bliver dummere og dummere.
- Kort pause (`pause` 0.3-0.5) og stille (`quiet`) lige før pointen. Pointen siges langsomt (`speed` 1.0-1.1), resten hurtigt (1.2-1.3).
- Slutningen vender det hele en gang til. Intet spørgsmål til seeren.
- Korte sætninger. STORE BOGSTAVER på det ord, der råbes. `!` gør teksten på skærmen stor og rød.

**Manus:** `{st:"toy", ti, yt:{title, description, tags, categoryId}, b:[[tale, {...}], ...]}`. Forbillede: `done/` eller `queue/2026-12-28-toy-goldfish.json`.
| Felt | Muligheder |
|---|---|
| `set` (sted, gælder til næste `set`) | door, living, kitchen, bath, street, shop (`shop` er en dyrehandel med skilte: brug den ikke som andet sted; restaurant = kitchen) |
| `max`, `bruno`, `dee` (udtryk) | idle, tired, yawn, sleep, shock, panic, cry, happy, proud, sad, angry, suspicious, think, nod, no, point, shrug, wave, sing, offer, show, hold, reach, cheer, stare, talk |
| `cam` (liste, deler beatet; `@ord` klipper på ordet) | max, bruno, dee, two, wide, fish, prop, bell, clock, tap. `max!` er tæt på |
| `fx` | zoom, shake, tilt, !, ?, sweat |
| `sfx` (`navn@ord`) | boom, whoosh, pop, huh, ding, record, tap, snore, riser, plop |
| `props` (`ting@sted`) | fish, picture, sandwich, cracker, stroller, mug, phone, pizza, present, cake, duck. Sted: table, max, bruno, dee, bowl, floor, bath |
| `fish` | swim, still, asleep, wild |
| andet | `who` (hvem siger citatet), `night`, `quiet`, `pause`, `speed`, `cast` |

Max er søvnig og god, Bruno er den gamle nabo med briller, Dee er veninden. Giv dem samme personlighed hver gang.
Guldfisken Gerald må gerne vende tilbage, men skift problem og sted fra film til film. Mangler en historie et sted eller en ting, så vælg en anden historie; ændr ikke motoren i den daglige runde.
Alle lyde og musikken laves i `film/make.py`, så der er ingen rettigheder at tænke på.

Gammel stickman-stil (Facebook bruger den stadig, se `kanal-fb/`): `{v, l, st:"cine", sg, ti, b:[[tale, nøgleord, dag, scene]], yt}`.
