// node auto/meta-stats.test.cjs
const assert = require('assert');
const { facebook, instagram } = require('./meta-stats.cjs');
const answer = map => { global.fetch = async u => { const k = Object.keys(map).find(k => u.includes(k)), j = k ? map[k] : { error: { message: 'nej' } }; return { ok: !j.error, status: j.error ? 400 : 200, json: async () => j } } };
(async () => {
  answer({ 'fields=followers_count': { followers_count: 7 }, '/media?': { data: [{ id: '1', caption: 'Titel\n\nTekst', timestamp: 'x' }, { id: '2' }] }, '/1/insights': { data: [{ values: [{ value: 5 }] }] }, '/2/insights': { data: [{ total_value: { value: 9 } }] } });
  let s = await instagram('t', 'u'); assert.equal(s.followers, 7); assert.deepEqual(s.videos.map(v => [v.t, v.v]), [['Titel', 5], ['', 9]]); assert.equal(s.errors.length, 0);
  answer({ '/media?': { data: [{ id: '1' }, { id: '2' }] } }); // ingen adgang til visninger: videoerne gemmes stadig
  s = await instagram('t', 'u'); assert.equal(s.videos.length, 2); assert.equal(s.videos[0].v, null); assert.equal(s.errors.filter(e => e.startsWith('visninger')).length, 1);
  answer({ '/videos?': { data: [{ id: '3', title: 'F', views: 4 }] } });
  s = await facebook('t', 'p'); assert.equal(s.videos[0].v, 4); assert.equal(s.followers, null); assert.equal(s.errors.length, 1);
  console.log('ok');
})();
