const assert = require('assert'), { caption, queue } = require('./instagram.cjs');
assert.strictEqual(caption({ ti: 'T', yt: { description: 'D #a' } }, 'Music: x'), 'T\n\nD #a\n\nMusic: x');
assert.strictEqual(caption({ yt: { title: 'x'.repeat(3000) } }).length, 2200);
const a = n => ({ name: n, url: 'u/' + n });
const q = queue(['200-b_-1.mp4', '200-b_-1.json', '100-a.json', '100-a.mp4', '50-half.mp4'].map(a));
assert.deepStrictEqual(q.map(x => [x.at, x.id]), [[100000, 'a'], [200000, 'b_-1']]);
console.log('ok');
