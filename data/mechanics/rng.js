// RNG MODES:
// 0 - True RNG using Math.random
// 1 - Fixed RNG using seed generated at 00:00 UTC
// 2 - RNG using a manually implented seed

// rolls for hit (0-99 inclusive), with Thracia's 1% - 99% hit clamp
function hitRoll(chanceStat) {
  const clampedHit = Math.min(99, Math.max(1, chanceStat));
  const RNG = Math.floor(Math.random() * 100);
  return RNG < clampedHit;
}

// roll check for crit (0-99 inclusive)
function hitRoll100(chanceStat) {
  const RNG = Math.floor(Math.random() * 100);
  return RNG < chanceStat;
}

export { hitRoll, hitRoll100 };