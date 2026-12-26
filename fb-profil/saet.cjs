// Sætter profilbillede, forsidebillede og tekst på Facebook-siden. Køres én gang af .github/workflows/facebook-profil.yml.
const fs = require('fs');
const PAGE = require('../kanal-fb/config.json').pageId, V = 'https://graph.facebook.com/v25.0/';
let TOKEN = process.env.FB_PAGE_TOKEN;
const api = async (path, form) => {
  if (form) form.set('access_token', TOKEN);
  const j = await (await fetch(V + path, form ? { method: 'POST', body: form } : { headers: { Authorization: 'Bearer ' + TOKEN } })).json();
  if (j.error) throw new Error(j.error.message);
  return j;
};
const fd = o => { const x = new FormData(); for (const [k, v] of Object.entries(o)) x.set(k, v); return x };
const png = f => new Blob([fs.readFileSync(__dirname + '/' + f)], { type: 'image/png' });
const step = async (name, fn) => { try { await fn(); console.log('OK: ' + name) } catch (e) { console.log(`::error::${name}: ${e.message}`); process.exitCode = 1 } };
(async () => {
  try { TOKEN = (await api(PAGE + '?fields=access_token')).access_token || TOKEN } catch (e) { console.log('Bruger nøglen, som den er: ' + e.message) }
  await step('profilbillede', () => api(PAGE + '/picture', fd({ source: png('profil.png') })));
  await step('forsidebillede', async () => api(PAGE, fd({ cover: (await api(PAGE + '/photos', fd({ source: png('forside.png'), published: 'false' }))).id })));
  await step('kort tekst', () => api(PAGE, fd({ about: 'What would you do? Stickman survival stories about the worst nights. A new full story every day.' })));
  await step('lang tekst', () => api(PAGE, fd({ description: 'What would you do? Stickman stories about surviving the worst nights: blackouts, blizzards, earthquakes, zombies. A new full story every day. Follow so you do not miss the next one.' })));
  await step('tjek', async () => console.log(JSON.stringify(await api(PAGE + '?fields=name,about,description,cover,link'))));
})();
