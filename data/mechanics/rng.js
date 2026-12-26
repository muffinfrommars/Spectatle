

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