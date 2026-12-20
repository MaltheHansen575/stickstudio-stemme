# In This Town (kanal nr. 2)

Fungerer præcis som `kanal/`, men uploader til den anden YouTube-kanal.
- `queue/`, `done/`, `config.json`, `state.json`, `stats.json`, `laering.md` – samme betydning som i `kanal/`.
- Workflow: `.github/workflows/town-auto.yml` (hver time, uploader hver `everyHours` time) og `town-stats.yml` (tal hver nat).
- Login til kanal 2 ligger som GitHub-hemmeligheder: YT2_CLIENT_ID, YT2_CLIENT_SECRET, YT2_REFRESH_TOKEN.
  Mangler YT2_REFRESH_TOKEN, springer workflowet bare over (ingen fejl).
