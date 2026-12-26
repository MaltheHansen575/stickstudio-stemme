// Hvilken verden et beat i In This Town foregår i: scenens egen "world", så manussets, ellers valgt ud fra titlen.
// En historie med sne skifter mellem sne og den almindelige by.
const WORLDS = ['town', 'spring', 'harbor', 'autumn', 'desert', 'candy'];
const snow = x => (x[3] || {}).snowy || (x[3] || {}).set === 'snow';
module.exports = (d, x) => {
  if ((x[3] || {}).world) return x[3].world;
  if (snow(x)) return 'snow';
  if (d.world) return d.world;
  if (d.b.some(snow)) return 'town';
  let h = 0; for (const c of String(d.ti)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return WORLDS[h % WORLDS.length];
};
