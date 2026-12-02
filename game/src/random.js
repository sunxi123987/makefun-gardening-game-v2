// Mosslight Garden — random.js
// A small seeded generator (mulberry32) so the garden, the weather and the
// pests are the same every time a seed is given. The game never calls
// Math.random for anything the player can see.

export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickFrom(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

export function rangeInt(rng, low, high) {
  return low + Math.floor(rng() * (high - low + 1));
}
