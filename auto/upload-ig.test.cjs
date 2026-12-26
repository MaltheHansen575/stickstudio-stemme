// node auto/upload-ig.test.cjs
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path');
const { main, caption } = require('./upload-ig.cjs');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ig-')), v = path.join(dir, 'v.mp4'), m = path.join(dir, 'm.json');
fs.writeFileSync(v, 'video'); fs.writeFileSync(m, JSON.stringify({ ti: 'T', yt: { title: 'Titel', description: 'Tekst' } }));
Object.assign(process.env, { IG_TOKEN: 'x', IG_USER_ID: '1' });
async function run({ states, publishFails, at, files = [v, m] }) {
  const calls = [], waits = [];
  process.env.PUBLISH_AT = at || '';
  global.fetch = async (u, o = {}) => {
    calls.push((o.method || 'GET') + ' ' + new URL(u).pathname);
    const bad = publishFails && u.endsWith('media_publish');
    const j = u.includes('status_code') ? { status_code: states.shift() } : bad ? { error: { message: 'nej' } } : u.includes('rupload') ? { success: true } : { id: '9', data: [] };
    return { ok: !bad, status: bad ? 500 : 200, json: async () => j };
  };
  let err; await main(...files, async ms => waits.push(ms)).catch(e => { err = e });
  return { calls, waits, err, published: calls.filter(c => c.endsWith('media_publish')).length };
}
(async () => {
  let r = await run({ states: ['IN_PROGRESS', 'FINISHED'], at: new Date(Date.now() + 3600e3).toISOString() });
  assert(!r.err); assert.equal(r.published, 1); assert.equal(r.waits[0], 10e3); assert(r.waits[1] > 3590e3 && r.waits[1] <= 3600e3);
  r = await run({ states: ['ERROR'] }); assert(r.err); assert.equal(r.published, 0);
  r = await run({ states: ['FINISHED', 'PUBLISHED'], publishFails: true }); assert(!r.err); assert.equal(r.published, 1);
  r = await run({ states: ['FINISHED', 'FINISHED'], publishFails: true }); assert(r.err); assert.equal(r.published, 1);
  r = await run({ states: [], files: [undefined, undefined] }); assert(!r.err); assert(r.calls.every(c => c.startsWith('GET')));
  assert.equal(caption({ ti: 'T', yt: { title: 'A', description: 'B' } }, 'C'), 'A\n\nB\n\nC');
  assert.equal(caption({ ti: 'x'.repeat(3000) }).length, 2200);
  console.log('ok');
})();
