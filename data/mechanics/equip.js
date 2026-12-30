const rankOrder = { E: 0, D: 1, C: 2, B: 3, A: 4 };

export function rankValue(letter) {
  return rankOrder[letter] ?? -1;       // missing or "*" gives -1
}

export function bestRank(a, b) {
  return rankValue(a) >= rankValue(b) ? a : b;
}