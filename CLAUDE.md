# Stickstudio: AI-Shorts til Malthes to YouTube-kanaler

- Dette ene projekt styrer alle Malthes kanaler. `DRIFT.md` er planen for den daglige runde, fælles læring og nye kanaler (Facebook og Instagram). Opret ikke en opgave pr. kanal.
- `kanal/` = Stickmind (kærlighedshistorier med blokfigurer, `blok/`; `film/` er den gamle stil, og stickman-motoren `cine.js` bruges stadig af Facebook), `town/` = In This Town (3D, `town3d/`). Læs `LÆSMIG.md` og `laering.md` i mappen, før du ændrer noget.
- GitHub Actions laver og uploader videoerne fra `main`. Alt på `main` bliver derfor offentligt af sig selv: læg kun manus i `queue/` på `main`, og ret kun `config.json` (pause), når Malthe har sagt ja.

## Skills: vælg dem selv
Skills ligger i `.claude/skills/` og er med i alle chats og i den daglige runde. Malthe vil ikke slå dem til og fra: **før du går i gang med en opgave i tabellen, så hent skillen med Skill-værktøjet og følg den, uden at spørge.** Det gælder også, når Malthe bare skriver fx "gør layoutet bedre". Står den ikke på listen, så læs `.claude/skills/<navn>/SKILL.md` direkte. Brug kun dem, opgaven har brug for, for Malthe vil spare på sit forbrug.

Skills er generelle, så reglerne i dette projekt vinder:
- Spørg ikke Malthe om det, en skill beder dig spørge om (fx valg mellem tre hooks). Vælg selv det bedste.
- `~/.claude/youtube/` findes ikke. Brug kanalens `LÆSMIG.md` som stemme og kanalprofil, og `laering.md` som noter om, hvor folk falder fra.
- Scripts ligger i `.claude/skills/<navn>/`, ikke i `~/.claude/skills/`.
- Remotion bruges ikke her. Brug kun skillens regler for bevægelse, farver, tekst og tempo.

| Opgave | Skill |
|---|---|
| Finde idéer til nye videoer | `yt-ideas` |
| Skrive et manus | `yt-hook` til beat 1, `yt-script` til resten, `yt-human` før det gemmes |
| Titel, beskrivelse, tags | `yt-title`, `yt-seo` |
| Se tal, og hvor folk falder fra | `yt-stats`, `yt-retention` (først `stats.json`, den er gratis) |
| Svare på kommentarer | `yt-reply` (send først, når Malthe har sagt ja) |
| Klippe, måle lyd, tjekke en videofil | `ffmpeg-skill` |
| Bedre layout, design, animation, klip eller tekst på skærmen | reglerne i `remotion-motion-graphics`, også `references/design-rules.md` (motoren er stadig Three.js og canvas) |
| Thumbnail til en lang video | `yt-thumb` |
| En helt ny videotype, der ikke er town3d, blok eller stickman | `hyperframes` (kun på Mac'en) |
| Fejl | `systematic-debugging` |
| Ændre kode | `ponytail` (den erstatter `karpathy-guidelines`, brug ikke begge), og `verification-before-completion` før du siger, det virker |

## Sådan laves en In This Town-video
1. Skriv manus efter `town/LÆSMIG.md`. **Hvert beat skal vise det, der bliver sagt.** Sæt `rule` og `hook`.
2. `node auto/manus.cjs town/queue/*.json` skal være uden fejl.
3. Ved ændringer i `town3d/`: lav stillbilleder med `auto/render3d.cjs ... --stills=`, og se på dem.
4. `auto/check.cjs` på den færdige video.

## Sådan laves en Stickmind-video
1. Skriv manus efter `blok/LÆSMIG.md` (`"st": "blok"`). Det, der bliver sagt, skal ses, og motoren kan kun vise ordene i `blok/ord.json`.
2. `node auto/manus.cjs kanal/queue/*.json` skal være uden fejl.
3. Ved ændringer i `blok/`: lav stillbilleder med `python3 blok/film.py tl.json ud --stills`, og se på dem.
4. `auto/check.cjs` på den færdige video.
5. Roblox-figurerne må aldrig lægges i repoet. `blok/klar.sh` henter dem.

## Når du skriver til Malthe
Enkelt dansk uden fagord. Start med det, Malthe skal vide eller gøre. Højst ét spørgsmål ad gangen, med din anbefaling.
