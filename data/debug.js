import { System } from './mechanics/rng.js'
import { filters } from "./mechanics/equip.js";

const options = {
  verbose: true,
  finalStats: true,
  baseStats: true,
  classStats: true,
  weapon: true,
  skills: true,
  hiddenSkills: false,
  ranks: true,
  combat: true,
  rngRolls: false,
  skillsInCombat: true,
  bonusSources: true,
  illegalIndicators: true,
  seedInfo: true,
  filterInfo: true,
  tileInfo: true
};

const STAT_LABELS = {
  statSTR: "STR",
  statMAG: "MAG",
  statSKL: "SKL",
  statSPD: "SPD",
  statLCK: "LCK",
  statDEF: "DEF",
  statBLD: "BLD",
  statATK: "ATK",
  statAvo: "Avo",
  statHit: "Hit",
  statAS: "AS"
};

const hiddenSkills = ["Mount", "MountMove", "Steal", "Anchor"];

export function setDebugOption(name, value) {
  options[name] = value;
}

export function getDebugOption(name) {
  return options[name];
}

export function log(...args) {
  if (options.verbose) {
    console.log(...args);
  }
}

function bonusNote(unit, stat) {
  const bonuses = unit?.weapon?.bonus;
  if (!bonuses) return "";

  // 1. Handle for Final Unit Display
  if (stat !== "all") {
    const amount = bonuses[stat];
    if (!amount) return "";
    return ` (+${amount} ${unit.weapon.name})`;
  }

  // 2. Loop through all bonus stats for debug
  const notes = [];
  for (const key in bonuses) {
    const amount = bonuses[key];
    if (amount) {
      // Fallback to uppercase if key isn't in the map
      const label = STAT_LABELS[key] || key.toUpperCase();
      notes.push(`+${amount} ${label}`);
    }
  }

  if (notes.length === 0) return "";
  return `${notes.join(", ")}`;
}

function modNote(unit, stat) {
  const notes = unit.mods
    .filter(m => m.stat === stat)
    .map(m => `${m.amount > 0 ? "+" : ""}${m.amount} from ${m.source}`);
  return notes.length ? ` (${notes.join(", ")})` : "";
}

export function debugSeed() {
  if (options.seedInfo) {
    log(`RNG Mode: ${System.mode} | Seed: ${System.currentSeed}`);
  }
}

export function debugFilters() {
  if (!options.filterInfo) return;
  const list = Object.entries(filters)
    .map(([name, on]) => `${name}: ${on ? "ON" : "off"}`)
    .join(", ");
  log(`Filters: ${list}`);
}

export function debugTile(unit) {
  if (!options.tileInfo || !unit.tile) return;
  const list = Object.entries(unit.tile.bonus ?? {})
    .filter(([, v]) => typeof v === "number")
    .map(([stat, amount]) => {
      const label = STAT_LABELS[stat] || stat.replace("stat", "");
      return `${label}: ${amount > 0 ? "+" : ""}${amount}`;
    })
    .join(", ");
  log(`Tile: ${unit.tile.name} ${list ? "| " + list : ""}${unit.illegalTile ? " (!)" : ""}`);
}

export function debugUnit(unit, label) {
  log(`========== ${label ?? "UNIT"} ==========`);
  log(`Name: ${unit.name} | Class: ${unit.class.name} | Weapon: ${unit.weapon.name}${unit.illegal ? " (!)" : ""}`);
  debugTile(unit);
  // Final Product Unit Stats
  if (options.finalStats) {
    log(`--- Final Stats ---`);
    log(`HP: ${unit.statHP}/${unit.statMAXHP}`);
    log(`STR: ${unit.statSTR}${bonusNote(unit, "statSTR")}${modNote(unit, "statSTR")} | MAG: ${unit.statMAG}${bonusNote(unit, "statMAG")}${modNote(unit, "statMAG")}`);
    log(`SKL: ${unit.statSKL}${bonusNote(unit, "statSKL")}${modNote(unit, "statSKL")} | SPD: ${unit.statSPD}${bonusNote(unit, "statSPD")}${modNote(unit, "statSPD")}`);
    log(`DEF: ${unit.statDEF}${bonusNote(unit, "statDEF")}${modNote(unit, "statDEF")} | BLD: ${unit.statBLD}${bonusNote(unit, "statBLD")}${modNote(unit, "statBLD")}`);
    log(`LCK: ${unit.statLCK}${bonusNote(unit, "statLCK")}${modNote(unit, "statLCK")} | FCC: ${unit.template.statFCC}`);
    log(`Leadership: ${unit.statLEAD}`);

    const skillLabels = [];
    for (const skill of unit.skills) {
      const sources = [];
      if (hiddenSkills.includes(skill)) continue
      if (unit.template.skills.includes(skill)) sources.push("unit");
      if (unit.class.skills.includes(skill)) sources.push("class");
      if (unit.weapon.skills.includes(skill)) sources.push("weapon");
      skillLabels.push(`${skill} (${sources.join(", ")})`);
    }

    if (skillLabels?.length) { log(`Skills: ${skillLabels.join(", ")}`); }
    else { log(`Skills: None`); }
  }

  // Base Unit Stats
  if (options.baseStats) {
    log(`--- Base Stats ---`);
    log(`ID: ${unit.id} | NAME: ${unit.name}`);
    log(`HP: ${unit.template.statBaseHP}`);
    log(`STR: ${unit.template.statSTR} | MAG: ${unit.template.statMAG}`);
    log(`SKL: ${unit.template.statSKL} | SPD: ${unit.template.statSPD}`);
    log(`DEF: ${unit.template.statDEF} | BLD: ${unit.template.statBLD}`);
    log(`LCK: ${unit.template.statLCK} | FCC: ${unit.template.statFCC}`);
    log(`Leadership: ${unit.template.statLEAD}`);

    const visiblebaseSkills = unit.template.skills?.filter(s => !hiddenSkills.includes(s));
    if (visiblebaseSkills?.length) {
      log(`Skills: ${visiblebaseSkills.join(", ")}`);
    } else { log(`Skills: None`); }
  }

  // Class
  if (options.classStats) {
    log(`--- Class ---`);
    log(`Class: ${unit.class.name} | ID: ${unit.class.id} | Type: ${unit.class.type}`);
    log(`Class HP: ${unit.class.statBaseHP}`);
    log(`STR: ${unit.class.statSTR} | MAG: ${unit.class.statMAG}`);
    log(`SKL: ${unit.class.statSKL} | SPD: ${unit.class.statSPD}`);
    log(`DEF: ${unit.class.statDEF} | BLD: ${unit.class.statBLD}`);
    const visibleclassSkills = unit.class.skills?.filter(s => !hiddenSkills.includes(s));

    if (visibleclassSkills?.length) {
      log(`Skills: ${visibleclassSkills.join(", ")}`);
    } else { log(`Skills: None`); }
    //log(`Relative Power: ${unit.class.relativePower}`);
  }

  // Weapon
  if (options.weapon) {
    log(`--- Weapon ---`);
    log(`Name: ${unit.weapon.name}`);
    log(`Type: ${unit.weapon.type} | Rank: ${unit.weapon.rank}`);
    log(`Might: ${unit.weapon.might} | Weight: ${unit.weapon.weight}`);
    log(`Hit: ${unit.weapon.hit} | Crit: ${unit.weapon.crit}`);
    log(`Range: ${unit.weapon.range} | Durability: ${unit.weapon.health}`);
    //log(`Brave: ${unit.weapon.brave}`);

    const { bonus, skills, eff } = unit.weapon;

    if (bonus && Object.keys(bonus).length > 0) {
      log(`Bonuses: ${bonusNote(unit, "all")}`);
    }

    if (skills?.length) {
      log(`Skills: ${skills.join(", ")}`);
    }

    if (eff?.length) {
      log(`Effectiveness: ${eff.join(", ")}`);
    }

  }

  // Weapon Ranks
  if (options.ranks) {
    log(`--- Weapon Ranks ---`);
    const rankText = Object.entries(unit.ranks)
      .map(([type, rank]) => `${type}: ${rank}`)
      .join(", ");
    log(`Ranks: ${rankText}`);
  }

  // Combat Stats
  if (options.combat) {
    log(`--- Combat Stats ---`);
    log(`ATK: ${unit.statATK}${modNote(unit, "statATK")} | Hit: ${unit.statHit}${modNote(unit, "statHit")} | Avo: ${unit.statAvo}${modNote(unit, "statAvo")}`);
    log(`AS: ${unit.statAS} | Crit: ${unit.statCrit} | Crit Avo: ${unit.statCritAvo}`);
  }
}