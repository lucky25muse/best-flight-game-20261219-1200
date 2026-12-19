// A small seeded generator and helpers, so a given ?seed=N always rebuilds the same course and the
// screenshot scenes reproduce exactly. mulberry32: fast, tiny, good enough for scenery and rings.

export function createRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function range(rng, lo, hi) {
  return lo + (hi - lo) * rng();
}

export function pick(rng, list) {
  return list[Math.floor(rng() * list.length) % list.length];
}

export function clamp(value, lo, hi) {
  return value < lo ? lo : value > hi ? hi : value;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function hash01(n) {
  // deterministic pseudo-noise in [0,1) from an integer, for scenery that needs no rng state
  let x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
}
