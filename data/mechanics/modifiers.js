// Applies a stat change and records where it came from (for debug output)
export function addMod(fighter, stat, amount, source) {
  fighter[stat] += amount;
  fighter.mods.push({ stat, amount, source });
}

const triangleGroup = {
  Sword: "Sword", Axe: "Axe", Lance: "Lance",
  Fire: "Anima", Wind: "Anima", Thunder: "Anima",
  Light: "Light", Dark: "Dark"
};
const groupBeats = { Sword: "Axe", Axe: "Lance", Lance: "Sword", Light: "Dark", Dark: "Anima", Anima: "Light" };
const animaBeats = { Fire: "Wind", Wind: "Thunder", Thunder: "Fire" };

function beats(typeA, typeB) {
  const groupA = triangleGroup[typeA];
  const groupB = triangleGroup[typeB];
  if (!groupA || !groupB) return false;
  if (groupA === "Anima" && groupB === "Anima") return animaBeats[typeA] === typeB;
  return groupBeats[groupA] === groupB;
}

function applyWeaponTriangle(attacker, defender) {
  if (beats(attacker.weapon.type, defender.weapon.type)) {
    addMod(attacker, "statHit", 5, "Weapon Advantage");
    addMod(defender, "statHit", -5, "Weapon Disadvantage");
  } else if (beats(defender.weapon.type, attacker.weapon.type)) {
    addMod(defender, "statHit", 5, "Weapon Advantage");
    addMod(attacker, "statHit", -5, "Weapon Disadvantage");
  }
}

function applyEffectiveness(attacker, defender) {
  if (attacker.weapon.eff.includes(defender.class.type)) {
    addMod(attacker, "statATK", attacker.weapon.might * 2, "Effectiveness");
  }
}

// One call per duel, after both fighters are built
export function applyMatchupModifiers(a, b) {
  applyWeaponTriangle(a, b);
  applyEffectiveness(a, b);
  applyEffectiveness(b, a);
}