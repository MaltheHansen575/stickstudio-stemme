# In This Town (kanal nr. 2)

Fungerer præcis som `kanal/`, men uploader til den anden YouTube-kanal.
- `queue/`, `done/`, `config.json`, `state.json`, `stats.json`, `laering.md` – samme betydning som i `kanal/`.
- Workflow: `.github/workflows/town-auto.yml` (5 Shorts om dagen på de faste tider i `shortHours` i `config.json`: kl. 10, 12, 18, 20 og 24. Videoen laves op til `leadHours` timer før, og YouTube gør den selv offentlig til tiden) og `town-stats.yml` (tal hver nat).
- Login til kanal 2 ligger som GitHub-hemmeligheder: YT2_CLIENT_ID, YT2_CLIENT_SECRET, YT2_REFRESH_TOKEN.
  Mangler YT2_REFRESH_TOKEN, springer workflowet bare over (ingen fejl).

## Familien og opskriften (27. dec 2026, Malthes valg. Vinder over alt nedenfor, hvor de er uenige)
Malthe vil have videoer som @Xenost-j3i, @JustStudsStudios og @DannysFam. Ni af deres videoer er set igennem (seks hits, tre svage). **Lån måden at fortælle på, aldrig figurer, titler, replikker eller plots.**

**Faste figurer.** Mindst to af dem er med i hver ny video, og de opfører sig altid ens:
| Figur | I manus | Fast regel |
|---|---|---|
| Red (fortælleren) | `hero` | Bryder altid reglen. Rød kasket |
| Grandpa | `grandpa` | Siger kun ét ord: "Nope." |
| Grandma | `grandma` | Lille, bange for ingenting, løser alt med suppe (`hold=soup`, `pot`) |
| Biscuit | `biscuit` | Hunden stjæler altid netop den vigtigste ting |
| Mayor Pickle | `mayor` | Skurken: ny dum regel hver morgen. Taber altid |

Kevin, mailman, baker, teacher og edna (gammel nabo) er biroller.

**Opskriften**
1. **0-3 sek.:** Kameraet starter højt over byen og flyver ned til figurerne (Malthes faste ønske, gentaget 27. dec). Første beat foregår derfor altid udenfor og skrives `"shots": ["drop", "close", "react"]`. Glemmes `drop`, sætter motoren det selv ind. Den skøre regel siges imens, og det mærkelige skal stå klar, hvor kameraet lander.
2. **Tre hurtige eksempler**, hvor det sidste er det mest skøre. Kun når de er sjove i sig selv, og højst én beat.
3. **"But something was weird"** cirka en tredjedel inde.
4. **Optrapning:** hver ting er vildere end den forrige.
5. **Vendingen** forklarer figurens faste regel, gerne rørende.
6. **Sidste linje er 1-4 ord** og vender noget fra starten om ("Nope." / "Needs salt."), aldrig et spørgsmål. Stop dér.
- 40-55 sek. og 150-210 ord. Længden er ikke hemmeligheden: 42 sekunder kan slå 2½ minut.
- Titel: kort og i jeg-form om figuren, fx "My Grandpa CAN'T Be Moved!". Historien starter stadig med "In this town,".
- Kommentar-opfordring står i beskrivelsen, ikke i talen.

**Ansigter.** Sæt `+face=` på alle i billedet: smile, laugh, sad, shock, neutral, scared, angry, smug, cry, talk. Mindst hver anden beat har `close` eller `react`, og ansigtet passer til følelsen. Brug højst to billeder uden figurer pr. video.
**Tempo.** Ét billede pr. ca. 1,2 sek., altså 2-4 `shots` pr. beat.
**Tekst.** Ordene i beatets andet felt bliver orange. Skriv 1-3 ord, som også bliver sagt.
**Detaljer.** Motoren laver selv tøj, skæg, forklæde, ting langs husene, duer, blade, fugle og en møbleret stue. Manus giver resten: mindst én rekvisit, ting i hånden, publikum eller vejr i hver anden beat, og skift mellem gade, stue, dag og nat.
**Nye ting:** `hole`, `pot`, `moon` og `"nomoon": true` (ingen måne på himlen).
**Forbilleder:** `2026-12-24-a0a`, `a0b` og `a0c` (i `queue/` eller `done/`).

## Kærlighedshistorier (prøve, 1. jan 2027, `"style": "love"`)
Forbillede: @bloxmaker1 på Instagram (8 videoer set igennem). **Lån tempo, opbygning og teksttype. Lav egne figurer, regler, replikker og plot.**
- **Det, der virker hos dem:** farve/kærlighed-historien fik 3,8 mio., del 2 728.000, del 3 392.000 og del 4 (gyser) 209.000. Ren uhygge fik 38.000-268.000. Vinderen er en regel om ægte kærlighed, man forstår på 3 sekunder.
- **Opbygning:** 1) regel om kærlighed, 2) to-tre søde eksempler (mor og far, postbuddet), 3) "men ikke mig", 4) ensomhed i små hverdagsbilleder, 5) én person ændrer det, 6) tab, 7) stop midt i det, man vil vide.
- **Klip** ca. hvert 1,5 sek.: nærbillede af ansigt, to sammen, bagfra mod solnedgang. Øjne og tårer bærer historien.
- **Tekst:** hvid, to korte ord, nøgleord i gult. `who` viser navnet, og `voice` giver personen sin egen stemme (fx `af_heart`).
- **Del 2 og frem** starter med 5 sek. tilbageblik. Hovedpersonerne er voksne, og det er altid uskyldigt.
- Nyt: figurerne `theo` og `clara`, `hold=lantern` med `lit` (tændt), `lit=0.5` (tændes midt i), `lit=-0.5` (slukkes), `sign=TEKST|LINJE_2`, `frosting`, tingene `station`, `train`, `trainwin` og `"sky": "dusk"`.
- Musik: `"music": "In This Town Lanterns"` (vores egen, CC0). Forbilledets sange må ikke bruges.

## Verdener (nyt 26. dec 2026, efter Malthes forbilleder)
Malthe har sendt tre videoer fra @jexarioo på Instagram: **sådan skal In This Town se ud**. Lav egne historier, figurer og verdener, aldrig en kopi.
- Hver video har sin egen by. Sæt øverst i manus: `world` = town, spring, autumn, snow, harbor (hav, strand og både), seabed (havbund om natten), desert, candy eller magic, og `landmark` = clocktower, lighthouse, volcano, bigtree, ferris, castle, ship, wave eller none. Begge kan også stå i en enkelt scene, når historien skifter sted. Mangler `world`, vælges en ud fra titlen.
- `shots` i scenen er en liste med ét billede pr. klip, ca. ét pr. 1,7 sek.: `aerial` (byen fra luften), `skyline`, `street`, `top`, `ground`, `mark` og `markup` (vartegnet), `back` (hovedpersonen bagfra mod byen), `sea` (bagfra mod havet) og figurbillederne `medium`, `close`, `wide`, `low`, `react`. Bland dem: ca. halvdelen skal vise verdenen.
- **Inde** (`room`, `house`, `school`): brug kun `close`, `medium`, `wide`, `low` og `react`. `over`, `high`, `far` og `pull` giver et tomt billede.
- **Kameraet starter langt væk** (Malthes ønske 26. dec 2026: "Især med at kameraet starter langt væk og hele den måde POV fungerer"). Lige efter kommer `far` (hele byen helt ude fra), gerne fulgt af `dive` (én lang flyvetur ned bag hovedpersonen). Andre billeder: `high` (lille figur set oppefra), `pov` (set med hovedpersonens egne øjne, hænderne kan ses) og `pull` (kameraet trækker sig væk, godt som det sidste billede). Brug `pov` 3-5 gange, når hovedpersonen ser, møder eller rører noget. Hovedpersonen skal stå først i `cast`, og den, man ser på, som nummer to.
- Til `pov`: `gaze: "up"` (ser op), `gaze: "moon"` (ser mod månen), `high: 30` (ser ned fra toppen af vartegnet).
- `still: true` stopper vartegnet og skyerne (`still: 0.6` = midt i scenen), og `blink: true` giver et lys, der blinker tre gange i toppen. Nye ting: `lever` (rødt håndtag) og `ladder` (stige op i himlen).
- Kun til `wave`: `near: true` (tæt på) og `eyes: true` (øjne i bølgen).
- Opbygning: 1) hvad er mærkeligt ved byen, og hvad må man ikke, 2) 4-5 sjove eksempler på hverdagen dér, 3) hovedpersonen opdager noget, 4) går hen til det forbudte, 5) en slutning, der vender det hele. Forbillederne er 110 sek., men hold jer til højst 221 ord (under 60 sek.), så længe musikken kan få et krav på YouTube: Shorts over ét minut bliver så blokeret.
- Teksten er ét lille gulgrønt ord ad gangen. `hook`-skiltet og tegn over hovedet bruges ikke mere (`emo=` kan stadig slå et tegn til).
- **Historier i flere dele:** 2-3 dele, der hænger sammen. Hver del starter forfra med stedet i én sætning, så den også kan ses alene, og slutter med et spørgsmål, man vil have svar på, plus "Follow for part two." Skriv `(Part 1)` i titlen, og læg delene lige efter hinanden i køen (samme navn med `-1`, `-2`, `-3`). Sidste del giver et rigtigt svar og en rolig, rørende slutning.
- Fortællingen er i jeg-form og datid: reglen, "but one night I broke that rule", opdagelsen, et nyt sted med 3-4 sjove detaljer, sandheden bag reglen. Nyt spørgsmål ca. hver 10. sekund. Intet "Comment" eller spørgsmål til seeren til sidst, og ingen sætning, der kun forklarer.
- Forbilledet er `2026-12-25-00-hjulet-1.json` til `-3.json` (i `queue/` eller `done/`).

## 3D-stil (blokkede figurer)
Kanal 2 laves i 3D med `town3d/` (Three.js) i stedet for stickman: `auto/tts.cjs` laver stemme og ord-tider, `auto/render3d.cjs` filmer siden `town3d/town3d.html` billede for billede.
Ekstra felter i scene-objektet (alle valgfri):
- `cast`: liste af figurer, fx `["hero:laugh","clown:walk","doctor:sad"]`. Typer: hero (rød kasket), kid, adult, mom, dad, old, clown, doctor, mayor, zombie, dog. Handlinger: stand, walk, run, talk, point, laugh, cheer, panic, sit, sad, think, look, hide, fall, sleep, reach, carry. Uden cast: hero + (person → adult og kid, zombie, dog).
- `shot`: aerial, wide, medium, close, low, over (første beat er aerial som standard).
- `weather`: snow, rain, confetti (fest) eller coins (guldmønter der falder), `snowAmt` 0-1, `snowRamp` 0-1 (sneen tager til fra det sted i beatet), `snowy`: true (sne på jorden), `sky`: day/grey/party/night, `face`: smile/laugh/sad/shock/neutral for hovedfiguren.
- Inde-sæt: room, house (seng), school (tavle og borde); alt andet er byen.
- `emo`: tegn over hovedet på en figur (bang, q, z, drop, heart).
- `shot2`: anden indstilling i lange beats (over 2,8 sek. klippes der automatisk midtvejs), `oneShot`: true for ét langt skud.
- Baggrunden har af sig selv biler, skyer og forbipasserende.

## Vis reglen (nyt 25. dec 2026)
Det vigtigste i hver video: billedet skal vise det, der bliver fortalt. Svæver alle i byen, skal de svæve på skærmen. Listerne over alt, der findes, står øverst i `town3d/rules.js`. Tjek altid med `node auto/manus.cjs town/queue/*.json`.

Øverst i manus:
- `rule`: effekt på alle undtagen hovedpersonen, fx `"float=1.1"`, `"glass"`, `"hair=mood"`, `"wall=L3"`.

En figur skrives `type:handling+effekt=værdi+effekt`, fx `"kevin:cheer+float=2.6+tether"`:
- Faste personer, der altid ser ens ud: kevin, linda, grandma, grandpa, teacher, baker, mailman, guard, driver.
- Effekter: `float=højde`, `upside`, `wall=L2.6` (venstre væg i 2,6 m, `R` er højre), `glass` (usynlig, kun tøj), `hair=farve|mood|rainbow|gold|turnblue`, `frozen=sekunder` (fryser efter så lang tid), `mirror=handling` (spejlbillede, `mirror` alene kopierer), `sneeze=stars|glitter|snow|wet` (sammen med handlingen `sneeze`), `hold=ting`, `say=Tekst_med_understreg` (taleboble), `tether` (snor), `blow` (blæser væk), `pack` (rygsæk med sten).
- Styring: `at=x,z` (plads), `free` (reglen gælder ikke), `face=`, `scale=`, `turn=`, `emo=none`.

I scenen: `props` (ting som `moneytree`, `podium`, `finish`; plads med `podium@1,0`), `crowd: {n, act, mods}` (publikum), `count: 14` (stort tal, der tæller op med et pling), `wind: true`, `weather` har også `bills` og `papers`.
Kameraet finder selv afstanden, så alle kommer med. Hovedpersonen skal stå ved siden af mindst én, der følger reglen, i beat 1.

## Musik og lyd
`auto/mix.cjs` bruger én fast melodi på alle videoer med `kind = town`, korte og lange: den, der står i `TOWN` (nu `"In This Town Roblox"`). Det er Malthes egen fil `roblox-in-this-town.mp3`, valgt 25. dec 2026. **Malthe oplyser, at han har bekræftelse på, at han må bruge lyden.** Skift den ikke uden hans ja. Stemmen i filen er fjernet, lydstyrken er jævnet, og den gentages uden hak (10,2 sek.). Melder YouTube en ophavsretssag på en video, så skriv det straks til Malthe, og foreslå at sætte `TOWN` tilbage til `"In This Town Slowed 1"`, som er vores egen melodi (`music/lav_tema.py`, CC0). Vælg en anden til én video med `"music"` i manus. Brug ikke anden lyd fra TikTok eller Myinstants uden Malthes ja: teksten "free to use" dér giver ingen rettigheder.
`auto/mix.cjs` lægger selv musikken 16 dB under stemmen (målt over 250 Hz, så den kan høres på en telefon), falder ud i stilhedsmomentet og krediteres automatisk i beskrivelsen. Højst ét `whoosh` hvert 4. sekund.
Sæt `"rate": 1.2` i manus: stemmen bliver lidt lysere, men taler ca. 3,5 ord i sekundet (1.32 gav 4,3 og var for hurtigt at følge med i).
`town3d/town3d.js` klipper ca. hvert 1,2. sekund og bruger ét lille gulgrønt ord ad gangen (nøgleord er orange).

## Lange samlevideoer (4 om dagen)
`.github/workflows/long-kanal2.yml` kører kl. ca. 08.41, 12.41, 16.41 og 20.41 dansk tid. `auto/long.cjs town` samler 8 historier (kun dem, der allerede er lagt op som Shorts; der skal være mindst 6 ubrugte) til én "In This Town Stories Compilation #N" i 16:9 (1280×720, ca. 9-10 min), som laves i 3D og lægges op som almindelig video. Brugte historier huskes i `town/long.json`.

## Fast lydstyrke og tjek før upload
`auto/mix.cjs` løfter alle videoer til -14 LUFS (YouTubes niveau) med toppe under -1 dBTP. `auto/check.cjs` tjekker den færdige video og stopper upload ved manglende lyd, forkert format, sort eller frosset billede. Kontrolbillederne ligger sammen med videoen under GitHub Actions i 7 dage.

## Detaljer i billedet (27. dec 2026, efter sammenligningen med forbillederne)
- **Nyt sted eller ny ting hvert 2.-3. sekund.** Sæt `world` pr. beat (`town`, `harbor`, `desert`, `autumn`, `candy`, `spring`, `snow`), så stedet skifter, også når historien er den samme. Hjulet eller vartegnet må højst være med i hver fjerde beat.
- **Små ting i billedet**: skilte, en kalender, en lanterne, en dåse, et ur. Nævn dem i teksten, hvis det passer.
- **Hovedpersonen tættere på og filmet opad fra gaden** i mindst hver tredje beat. Hun skal ikke fylde hele billedet hele tiden.
- **Historien skal passe til stederne**: skriv om det, man ser. En historie om hjulet må ikke vise ørkener og sne uden forklaring.
