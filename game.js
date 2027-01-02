import * as rng from './data/mechanics/rng.js';
import { applyMatchupModifiers } from './data/mechanics/modifiers.js';
import { canEquip, setFilter } from './data/mechanics/equip.js';
import { applyTile, tileFilters, canStand, setTileFilter } from './data/mechanics/terrain.js';
import { units, weapons, classes, tiles } from './data/tables/index.js';
import { setDebugOption, log, debugUnit, debugSeed, debugFilters } from './data/debug.js';

setDebugOption("finalStats", true);
setDebugOption("baseStats", false);
setDebugOption("classStats", false);
setDebugOption("weapon", false);
setDebugOption("combat", true);
setDebugOption("ranks", false);
setDebugOption("seedInfo", true);
setDebugOption("verbose", true);
setDebugOption("filterInfo", true);
setDebugOption("tileInfo", true);

setFilter("enabled", true);
setFilter("bypassTypes", false);
setFilter("bypassRanks", false);
setFilter("bypassLocks", false);
setFilter("allowMirrors", false);

setTileFilter("enabled", true);
setTileFilter("allowIllegal", false);
setTileFilter("excluded", []);

const STAT_CAP = 20;
const HP_CAP = 80;
const cappedStats = [
  "statSTR",
  "statMAG",
  "statSKL",
  "statSPD",
  "statDEF",
  "statBLD",
  "statLCK"
];

// WepHit + (Skill × 2) + Lck
// TODO: Charm, Leaderhsip, Support, WeaponTriangle
function calcHit(unit) {
  return (unit.weapon.hit + (unit.statSKL * 2) + unit.statLCK);
}

// (AS × 2) + Luck
// TODO: Support + Leadership + Charm + Terrain Bonus
function calcAvo(unit) {
  return ((unit.statAS * 2) + unit.statLCK);
}

// Calculates net crit, applying the 25% initial cap or follow-up multiplier (FCM)
function calcFinalCrit(attacker, defender, isFollowUp) {
  const netCrit = Math.max(0, attacker.statCrit - defender.statCritAvo);

  if (!isFollowUp) {
    return Math.min(25, netCrit);
  }

  const fcm = attacker.statFCC ?? 1;
  return Math.min(100, netCrit * fcm);
}

// Skl + WepCrit
// TODO: Support
function calcCrit(unit) {
  return (unit.statSKL + unit.weapon.crit /*+ Support*/);
}

// (Lck / 2) + WepCrit 
// TODO: Support
function calcCritAvo(unitLCK) {
  return (Math.floor(unitLCK / 2) /*+ Support*/);
}

// take attacker ATK/MAG - defender DEF/MAG
// also takes into account criticals
function hitDamage(attacker, defender, isCrit) {

  let isMag = attacker.usesMag;

  // Magic Attack Calculations
  if (isMag) {
    if (isCrit) {
      // Thracia crit formula: (ATK * 2) - Res
      return Math.max(1, (2 * attacker.statATK) - defender.statMAG)
    }
    return Math.max(1, attacker.statATK - defender.statMAG)
  }

  // Physical Attack Calculations
  else {
    if (isCrit) {
      // Thracia crit formula: (ATK * 2) - Def
      return Math.max(1, (2 * attacker.statATK) - defender.statDEF)
    }
    return Math.max(1, attacker.statATK - defender.statDEF)
  }
}

// check if both units alive
function bothAlive(attacker, defender) {
  return (attacker.statHP > 0 && defender.statHP > 0);
}

// determines if combat will be fought in close range or far. close takes priority
// does NOT determine hit formulas
function detectRange(attackerrange, defenderrange) {
  // if none are melee
  if (attackerrange != 1 && defenderrange != 1) {
    return 2;
  }
  return 1;
}

// one instance of attacker striking defender, including crits and misses
function singleRound(attacker, defender, isFollowUp) {
  let hitChance = Math.max(0, attacker.statHit - defender.statAvo);

  if (rng.hitRoll(hitChance)) {
    let finalCrit = calcFinalCrit(attacker, defender, isFollowUp);
    let isCrit = rng.hitRoll100(finalCrit);

    if (isCrit) {
      log("Critical Hit!");
    }

    let currenthitDamage = hitDamage(attacker, defender, isCrit);
    defender.statHP -= currenthitDamage;
    log(attacker.name, " attacks for ", currenthitDamage);
  } else {
    log(attacker.name, " misses!");
  }
}

// calculates and returns unit AS, defaults to phys AS calculation
function calcAS(unitSPD, weaponweight, unitBLD, isMag) {
  if (isMag) {
    // mag wep calculation
    return Math.max(0, (unitSPD - weaponweight));
  }
  // phys wep calculation
  return Math.max(0, unitSPD - Math.max(0, weaponweight - unitBLD));
}

// determines if attacker can follow up based on AS comparison
// certain skills may override in the future
function canFollowUp(attacker, defender) {
  // Thracia double formula: Attacker AS > Defender AS + 4
  let oppSpd = (defender.statAS + 4);
  return (attacker.statAS >= oppSpd);
}

// function duel: from Max HP until one unit drops to 0
function duel(a, b) {

  let debuginfo = true;
  let attacker = a;
  let defender = b;
  let roundNum = 1;

  applyTile(a);
  applyTile(b);
  applyMatchupModifiers(a, b);

  if (debuginfo) {
    debugSeed();
    debugFilters();
    debugUnit(attacker, "ATTACKER");
    debugUnit(defender, "DEFENDER");
  }

  while (bothAlive(attacker, defender) === true && roundNum < 100) {
    log("Current Round: ", roundNum);
    log(attacker.name, " initiates");

    // Attacker first
    singleRound(attacker, defender, false);

    // Defender Second
    // Check if Defender is alive first
    if (bothAlive(attacker, defender)) {
      singleRound(defender, attacker, false);

      // Attacker Follow-up, if applicable
      if (bothAlive(attacker, defender)) {
        if (canFollowUp(attacker, defender)) {
          log(attacker.name, " follows up");
          singleRound(attacker, defender, true);
        }
      }

      // Defender Follow-up, if applicable
      if (bothAlive(attacker, defender)) {
        if (canFollowUp(defender, attacker)) {
          log(defender.name, " follows up");
          singleRound(defender, attacker, true);
        }
      }
    }
    log(attacker.name, "'s remaining HP: ", Math.max(0, attacker.statHP),
      " ", defender.name, "'s remaining HP: ", Math.max(0, defender.statHP));

    // swap roles for next turn
    const temp = attacker;
    attacker = defender;
    defender = temp;
    roundNum++;
  }

  return attacker.statHP > 0 ? attacker : defender;
}

function pickFrom(list, name) {

  // No name specified: select randomly
  if (name === undefined || name === "none" || name === null) {
    const randomIndex = Math.floor(rng.random() * list.length);
    return list[randomIndex];
  }

  // Name specified: find matching entry
  const result = list.find(item =>
    item.name.trim().toLowerCase() === name.trim().toLowerCase()
  );

  // Throw error if name doesn't exist
  if (!result) {
    throw new Error(`Unknown name: ${name}`);
  }

  return result;
}

function buildFighter(spec = {}) {

  // Copies a fighter from unit table to modify
  const row = pickFrom(units, spec.unit?.name ?? spec.unit);
  let fighter = { ...row };
  fighter.template = row;
  fighter.mods = [];

  // Class: named or random
  fighter.class = pickFrom(classes, spec.class?.name ?? spec.class);

  // Weapon: named picks bypass the filters, random picks use them
  const named = spec.weapon?.name ?? spec.weapon;

  if (named) {
    fighter.weapon = pickFrom(weapons, named);
    if (!canEquip(fighter, fighter.weapon)) {
      log(`Override: ${fighter.name} (${fighter.class.name}) can't normally equip ${named}`);
    }
  } else {
    const usable = weapons.filter(w => canEquip(fighter, w));
    if (usable.length === 0) {
      throw new Error(`${fighter.name} (${fighter.class.name}) has no usable weapons`);
    }
    fighter.weapon = pickFrom(usable, undefined);
  }

  fighter.illegal = !canEquip(fighter, fighter.weapon, true);

  // Initialize HP
  fighter.statHP = fighter.statBaseHP + fighter.class.statBaseHP;
  fighter.statMAXHP = fighter.statHP;

  // Apply class bonuses
  fighter.statSTR += fighter.class.statSTR;
  fighter.statMAG += fighter.class.statMAG;
  fighter.statSKL += fighter.class.statSKL;
  fighter.statSPD += fighter.class.statSPD;
  fighter.statDEF += fighter.class.statDEF;
  fighter.statBLD += fighter.class.statBLD;

  // Apply stat caps, if applicable
  for (const stat of cappedStats) {
    fighter[stat] = Math.min(fighter[stat], STAT_CAP);
  }
  fighter.statHP = Math.min(fighter.statHP, HP_CAP);
  fighter.statMAXHP = fighter.statHP;

  // Apply weapon bonuses, if any
  const bonus = fighter.weapon.bonus ?? {};
  for (const stat in bonus) {
    fighter[stat] += bonus[stat];
  }

  if (tileFilters.enabled) {
    const namedTile = spec.tile?.name ?? spec.tile;
    if (namedTile) {
      fighter.tile = pickFrom(tiles, namedTile);          // named: no filtering
    } else {
      const pool = tiles.filter(t =>
        !tileFilters.excluded.includes(t.type) &&
        !tileFilters.excluded.includes(t.name) &&
        (tileFilters.allowIllegal || canStand(fighter, t)));
      fighter.tile = pickFrom(pool, undefined);
    }
    fighter.illegalTile = !canStand(fighter, fighter.tile);
  }

  // Remove duplicate skills, if any
  fighter.skills = [...new Set([
    ...(fighter.skills ?? []),
    ...(fighter.class.skills ?? []),
    ...(fighter.weapon.skills ?? [])
  ])];

  // Calculate combat stats
  fighter.statCrit = calcCrit(fighter);
  fighter.statCritAvo = calcCritAvo(fighter.statLCK);

  let combatRange = 1;

  fighter.usesMag = fighter.weapon.range === 4 ||
    (fighter.weapon.range === 5 && combatRange === 2);

  fighter.statATK = fighter.usesMag
    ? fighter.statMAG + fighter.weapon.might
    : fighter.statSTR + fighter.weapon.might;

  fighter.statAS = calcAS(
    fighter.statSPD,
    fighter.weapon.weight,
    fighter.statBLD,
    fighter.usesMag
  );

  fighter.statHit = calcHit(fighter);
  fighter.statAvo = calcAvo(fighter);

  return fighter;
}

function simulateDuels(spec1, spec2, iterations = 1) {

  const debugCount = {};

  for (let i = 0; i < iterations; i++) {

    let fighter1 = buildFighter(spec1);
    let fighter2 = buildFighter(spec2);

    // Prevent accidental mirror matches
    if (!spec1.unit && !spec2.unit && setFilter.allowMirrors) {
      while (fighter1.id === fighter2.id) {
        fighter2 = buildFighter(spec2);
      }
    }


    let winner = duel(fighter1, fighter2);

    debugCount[winner.name] = (debugCount[winner.name] ?? 0) + 1;

    // turn off verbose after first round to prevent console spam
    if (i === 0) { setDebugOption("verbose", false); }
  }

  console.log(debugCount);
  return debugCount;
}

let FirstUnit = {
  unit: null,
  class: null,
  weapon: null,
  tile: 'Pillar'
};

let SecondUnit = {
  unit: null,
  class: null,
  weapon: null,
  tile: null
};

rng.setRNG(1);          // daily
//rng.setRNG(2, 20261230);     // manual seed 123
//rng.setRNG(0);
simulateDuels(FirstUnit, SecondUnit, 1);