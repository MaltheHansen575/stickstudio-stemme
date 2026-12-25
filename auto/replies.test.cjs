const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path'), run = require('./replies.cjs');
const now = Date.parse('2026-12-25T12:00:00Z');
const thread = (id, by = 'viewer', at = '2026-12-24T00:00:00Z', replies) => ({ snippet: { videoId: 'v', topLevelComment: { id, snippet: { authorChannelId: { value: by }, textOriginal: id, publishedAt: at } } }, replies });
const posted = [];
global.fetch = async (url, o) => ({ ok: true, json: async () => {
  if (url.includes('oauth2')) return { access_token: 't' };
  if (url.includes('channels?')) return { items: [{ id: 'me' }] };
  if (url.includes('commentThreads')) return { items: [thread('a'), thread('b'), thread('c'), thread('own', 'me'), thread('old', 'viewer', '2026-01-01T00:00:00Z'), thread('done', 'viewer', undefined, { comments: [{ snippet: { authorChannelId: { value: 'me' } } }] })] };
  posted.push(JSON.parse(o.body).snippet.parentId); return {};
} });
(async () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'r'));
  fs.writeFileSync(path.join(d, 'replies.json'), JSON.stringify([{ id: 'a', text: 'Hi!' }, { id: 'a', text: 'Again' }, { id: 'b', text: 'hi!' }, { id: 'c', text: 'see www.x.com' }, { id: 'done', text: 'Yo' }, { id: 'old', text: 'Old' }]));
  assert.deepStrictEqual(await run(d, {}, now), { sent: 1, open: 2 });
  assert.deepStrictEqual(posted, ['a']);
  console.log('ok');
})();
