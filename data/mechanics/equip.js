// ---------- Rank helpers ----------
const rankOrder = { E: 0, D: 1, C: 2, B: 3, A: 4 };

export function rankValue(letter) {
  return rankOrder[letter] ?? -1;       // missing or "*" gives -1
}

export function bestRank(a, b) {
  return rankValue(a) >= rankValue(b) ? a : b;
}

export const filters = { enabled: true, bypassTypes: false, bypassRanks: false, bypassLocks: false, allowMirrors: false,};
const strictFilters = { enabled: true, bypassTypes: false, bypassRanks: false, bypassLocks: false };

export function setFilter(name, value) {
  filters[name] = value;
}

// ---------- Weapon locks ----------
// Locked ("*") weapons and who may use them: by unit name, by class name, or both
export const weaponLocks = [
  { name: "Light Brand", unit: "Leif" },
  { name: "Brave Lance", unit: "Finn" },
  { name: "Earth Sword", unit: "Nanna" },
  { name: "Shadow Sword", unit: "Mareeta" },
  { name: "Mareeta's Sword", unit: "Mareeta" },
  { name: "Vouge", unit: "Osian" },
  { name: "Grafcalibur", unit: "Asbel" },
  { name: "Dragonpike", unit: ["Deen", "Altena"] },
  { name: "Beowulf's Blade", unit: ["Fergus", "Diarmuid"] },
  { name: "Blessed Sword", unit: ["Olwen", "Reinhardt"] },
  { name: "Dire Thunder", unit: ["Olwen", "Reinhardt"] },
  { name: "Bragi's Blade", unit: ["Leif", "Nanna", "Diarmuid", "Fergus"] },
  { name: "Forseti", unit: "Ced" },
  { name: "Loptyrian Fang", unit: ["Raydrik", "Mus"] },
  { name: "Hel", unit: ["Veld"] },
  { name: "Petrify", unit: ["Veld"] },
  { name: "Gae Bolg", unit: "Altena" },
  { name: "Gungnir", unit: ["Travant", "Arion"] },
  { name: "Ballista", class: ["Ballistician", "Iron Ballistician", "Killer Ballistician", "Venin Ballistician"] },
  { name: "Iron Ballista", class: ["Ballistician", "Iron Ballistician", "Killer Ballistician", "Venin Ballistician"] },
  { name: "Killer Ballista", class: ["Ballistician", "Iron Ballistician", "Killer Ballistician", "Venin Ballistician"] },
  { name: "Venin Ballista", class: ["Ballistician", "Iron Ballistician", "Killer Ballistician", "Venin Ballistician"] },
];

// look up a weapon's lock by name
const lockByWeapon = new Map(weaponLocks.map(lock => [lock.name, lock]));

// lock unit/class be a single string, an array, or missing
function toArray(value) {
  return value == null ? [] : Array.isArray(value) ? value : [value];
}

// ---------- Can this fighter use this weapon? ----------
export function canEquip(fighter, weapon, strict = false) {
  const f = strict ? strictFilters : filters;
  const classRank = fighter.class[weapon.type.toLowerCase() + "Rank"];
  const unitRank = fighter.template.ranks?.[weapon.type];

  if (!f.enabled) return true;                       // everything is fair game

  // Broken weapons are never handed out
  if (weapon.name.startsWith("Broken")) return false;

  // The fighter must have some rank in this weapon type
  if (!f.bypassTypes && !classRank ) return false;

  // Locked weapons: only their listed units or classes
  if (weapon.rank === "*") {
    if (f.bypassLocks) return true;
    const lock = lockByWeapon.get(weapon.name);
    if (!lock) return false;                                  // locked, but no owner listed
    return toArray(lock.unit).includes(fighter.name)
        || toArray(lock.class).includes(fighter.class.name);  // unit OR class match
  }
  // Normal weapons: the fighter's best rank must meet the weapon's rank
  if (f.bypassRanks) return true;
  if (f.bypassTypes && !classRank && !unitRank) return true;
  return rankValue(bestRank(classRank, unitRank)) >= rankValue(weapon.rank);
}