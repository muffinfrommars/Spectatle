// RNG MODES:
// 0 - True RNG using Math.random
// 1 - Fixed RNG using seed generated at 00:00 UTC
// 2 - RNG using a manually implented seed

const System = {
  mode: 2, 
  currentSeed: null, 
  seedState: 0
};

export function setRNG(mode, seed) {
  switch (mode) {
    case 0:
      seedRandom();
      break;
    case 1:
      seedFromToday();
      break;
    case 2:
      setSeed(seed, 2);
      break;
    default:
      throw new Error(`Unknown RNG mode: ${mode}`);
  }
}

export function setSeed(seed, currentMode = 0) {
  System.currentSeed = seed;
  System.seedState = seed >>> 0;
  System.mode = currentMode;
}

// mulberry32: returns float in [0, 1), akin to Math.random()
export function random() {
  System.seedState = (System.seedState + 0x6D2B79F5) >>> 0;
  let t = System.seedState;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

// Mode 0: pick a random seed, then run on the seeded generator like every other mode
export function seedRandom() {
  setSeed(Math.floor(Math.random() * 2 ** 32), 0);
}

// Mode 1: Fixed RNG using seed generated at 00:00 UTC
export function seedFromToday() {
  const today = new Date().toISOString().slice(0, 10).replaceAll("-", "");
  setSeed(Number(today), 1);   // e.g. 20261226
}

// rolls for hit (0-99 inclusive), with Thracia's 1% - 99% hit clamp
function hitRoll(chanceStat) {
  const clampedHit = Math.min(99, Math.max(1, chanceStat));
  const RNG = Math.floor(random() * 100);
  return RNG < clampedHit;
}

// roll check for crit (0-99 inclusive)
function hitRoll100(chanceStat) {
  const RNG = Math.floor(random() * 100);
  return RNG < chanceStat;
}

seedRandom(); 

export { hitRoll, hitRoll100, System };