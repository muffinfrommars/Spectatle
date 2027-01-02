import * as rng from './data/mechanics/rng.js';
import { applyMatchupModifiers } from './data/mechanics/modifiers.js';
import { canEquip, filters, setFilter } from './data/mechanics/equip.js';
import { applyTile, tileFilters, canStand, setTileFilter } from './data/mechanics/terrain.js';
import { units, weapons, classes, tiles } from './data/tables/index.js';
import { getDebugOption, setDebugOption, log, debugUnit, debugSeed, debugFilters } from './data/debug.js';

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
function singleRound(attacker, defender, isFollowUp, onEvent) {
  const skillsEnabled = getDebugOption("skillsInCombat");
  let hitChance = Math.min(99, Math.max(0, attacker.statHit - defender.statAvo));
  const hitRollValue = rng.random();
  const skillActive = (unit, opponent, skill) =>
    getDebugOption("skillsInCombat") &&
    (unit.skills ?? []).includes(skill) &&
    !(opponent.skills ?? []).includes("Nihil");
  const wrathActive = skillsEnabled &&
    (attacker.skills ?? []).includes("Wrath") &&
    !attacker.initiatedCombat &&
    !(defender.skills ?? []).includes("Nihil");
  let lunaProcs = false;
  let solProcs = false;
  let lunaRoll = null;
  let solRoll = null;
  if (skillActive(attacker, defender, "Luna")) {
    lunaRoll = rng.random();
    lunaProcs = lunaRoll * 100 < attacker.statSKL;
  }
  if (skillActive(attacker, defender, "Sol")) {
    solRoll = rng.random();
    solProcs = solRoll * 100 < attacker.statSKL;
  }
  const hitRollResult = lunaProcs || solProcs ||
    hitRollValue * 100 < hitChance;
  let miracleProcs = false;
  let immortalProcs = false;
  let event = {
    actor: attacker.name,
    target: defender.name,
    hit: false,
    critical: false,
    damage: 0,
    followUp: isFollowUp,
    targetHP: defender.statHP,
    hitRollValue: Math.floor(hitRollValue * 100),
    hitChance,
    hitRollResult,
    skillRolls: [],
    skills: []
  };

  if (hitRollResult) {
    let finalCrit = calcFinalCrit(attacker, defender, isFollowUp);
    if (wrathActive && !isFollowUp) {
      finalCrit = 100;
    }
    const critRollValue = rng.random();
    const isCrit = critRollValue * 100 < finalCrit;
    event.critRollValue = Math.floor(critRollValue * 100);
    event.critChance = finalCrit;
    event.critRollResult = isCrit;
    event.hit = true;
    event.critical = isCrit;
      event.wrathCritical = wrathActive && !isFollowUp && isCrit;
      if (event.wrathCritical) event.skills.push("Wrath critical");

    if (isCrit) {
      log("Critical Hit!");
    }

    let currenthitDamage = hitDamage(attacker, defender, isCrit);
    const negateHalveAttack = (attacker.weapon.skills ?? []).includes("NegateLoptyr") ||
      attacker.weapon.name === "Bragi's Blade";
    if (getDebugOption("skillsInCombat") &&
        (defender.weapon.skills ?? []).includes("HalveAttack") &&
        !negateHalveAttack) {
      currenthitDamage = Math.max(1, Math.ceil(currenthitDamage / 2));
      event.halveAttack = true;
    }
    const appliesPoison = getDebugOption("skillsInCombat") &&
      (attacker.weapon.skills ?? []).includes("Poison");
    const appliesBerserk = getDebugOption("skillsInCombat") &&
      attacker.weapon.name === "Berserk Sword";
    const appliesSleep = getDebugOption("skillsInCombat") &&
      (attacker.weapon.skills ?? []).includes("Sleep");
    const appliesHel = getDebugOption("skillsInCombat") &&
      (attacker.weapon.skills ?? []).includes("Hel");
    if (appliesHel) {
      currenthitDamage = Math.max(0, defender.statHP - 1);
      event.hel = true;
      event.skills.push("Hel");
    }
    const devilChance = Math.max(0, 21 - attacker.statLCK);
    const devilRoll = rng.random();
    const devilBackfires = getDebugOption("skillsInCombat") &&
      ((attacker.weapon.skills ?? []).includes("Devil") || attacker.berserk) &&
      devilRoll * 100 < devilChance;
    if (devilBackfires) {
      attacker.statHP = Math.max(0, attacker.statHP - currenthitDamage);
      event.actor = attacker.name;
      event.target = attacker.name;
      event.targetHP = attacker.statHP;
      event.damage = currenthitDamage;
      event.hit = false;
      event.critical = false;
      event.skills = ["Devil"];
      event.selfDamage = currenthitDamage;
      event.skills.push("Self-damage");
      event.skillRolls.push(`Devil RN: ${Math.floor(devilRoll * 100)} / ${devilChance}`);
      log(attacker.name, "'s Devil weapon backfires for ", currenthitDamage);
      onEvent?.(event);
      return;
    }
    if ((attacker.weapon.skills ?? []).includes("Devil")) {
      event.skillRolls.push(`Devil RN: ${Math.floor(devilRoll * 100)} / ${devilChance}`);
    }
    if (attacker.berserk) {
      event.skillRolls.push(`Berserk/Devil RN: ${Math.floor(devilRoll * 100)} / ${devilChance}`);
    }
    if (skillsEnabled && skillActive(defender, attacker, "Pavise")) {
      const paviseChance = Math.max(0, defender.statLVL ?? 1);
      const paviseRoll = rng.random();
      if (paviseRoll * 100 < paviseChance) {
        currenthitDamage = 0;
        event.pavise = true;
      }
      event.skillRolls.push(`Pavise RN: ${Math.floor(paviseRoll * 100)} / ${paviseChance}`);
    }
    if (lunaRoll !== null) {
      event.skillRolls.push(`Luna RN: ${Math.floor(lunaRoll * 100)} / ${attacker.statSKL}`);
    }
    if (solRoll !== null) {
      event.skillRolls.push(`Sol RN: ${Math.floor(solRoll * 100)} / ${attacker.statSKL}`);
    }
    if (lunaProcs) {
      currenthitDamage = Math.max(1, attacker.usesMag
        ? attacker.statATK
        : attacker.statATK);
    }
    if (lunaProcs) event.skills.push("Luna proc");
    if (solProcs) event.skills.push("Sol proc");
    const lethalDamage = currenthitDamage;
    defender.statHP -= currenthitDamage;
    if (appliesSleep && !defender.sleep) {
      if (!(defender.skills ?? []).includes("Immortal")) {
        defender.sleep = true;
        event.sleep = true;
        event.skills.push("Sleep");
      }
    }
    if (appliesBerserk && !defender.berserk) {
      if (!(defender.skills ?? []).includes("Immortal")) {
        defender.berserk = true;
        defender.berserkSource = attacker.weapon.name;
        event.berserk = true;
        event.skills.push("Berserk");
      }
    }
    if (appliesPoison && !defender.poisoned) {
      if (!(defender.skills ?? []).includes("Immortal")) {
        defender.poisoned = true;
        event.poisoned = true;
        event.skills.push("Poison");
      }
    }
    if (solProcs) {
      attacker.statHP = Math.min(attacker.statMAXHP, attacker.statHP + Math.ceil(lethalDamage / 2));
    }
    if (defender.statHP <= 0 && skillActive(defender, attacker, "Miracle")) {
      const miracleRoll = rng.random();
      miracleProcs = miracleRoll * 100 < defender.statLCK * 3;
      event.skillRolls.push(`Miracle RN: ${Math.floor(miracleRoll * 100)} / ${defender.statLCK * 3}`);
    }
    if (miracleProcs) event.skills.push("Miracle proc");
    if (miracleProcs) {
      defender.statHP = 1;
    }
    immortalProcs = defender.statHP <= 0 &&
      getDebugOption("skillsInCombat") &&
      (defender.skills ?? []).includes("Immortal");
    if (immortalProcs) {
      defender.statHP = 1;
    }
    if (immortalProcs) event.skills.push("Immortal proc");
    event.damage = currenthitDamage;
    event.targetHP = Math.max(0, defender.statHP);
    log(attacker.name, " attacks for ", currenthitDamage);
  } else {
    log(attacker.name, " misses!");
  }

  if (solProcs && event.hit) event.skills.push("Sol");
  if (lunaProcs && event.hit) event.skills.push("Luna");
  if (miracleProcs && event.hit) event.skills.push("Miracle");
  if (immortalProcs && event.hit) event.skills.push("Immortal");
  if (event.pavise) event.skills.push("Pavise proc");
  onEvent?.(event);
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
function duel(a, b, onEvent) {

  let debuginfo = true;
  let attacker = a;
  let defender = b;
  let roundNum = 1;
  a.initiatedCombat = true;
  b.initiatedCombat = false;
  const hasActiveSkill = (unit, opponent, skill) =>
    getDebugOption("skillsInCombat") &&
    (unit.skills ?? []).includes(skill) &&
    !(opponent.skills ?? []).includes("Nihil");

  if (hasActiveSkill(a, b, "Vantage") && a.statHP <= a.statMAXHP / 2 &&
      (!hasActiveSkill(b, a, "Vantage") || b.statHP > b.statMAXHP / 2)) {
    attacker = b;
    defender = a;
    attacker.initiatedCombat = true;
    defender.initiatedCombat = false;
  } else if (hasActiveSkill(b, a, "Vantage") && b.statHP <= b.statMAXHP / 2 &&
      (!hasActiveSkill(a, b, "Vantage") || a.statHP > a.statMAXHP / 2)) {
    attacker = a;
    defender = b;
    attacker.initiatedCombat = true;
    defender.initiatedCombat = false;
  }

  applyTile(a);
  applyTile(b);
  applyMatchupModifiers(a, b);

  [a, b].forEach(unit => {
    if (getDebugOption("skillsInCombat") &&
        (unit.skills ?? []).includes("Charm") &&
        unit.statHit != null && unit.statAvo != null) {
      unit.statHit += 10;
      unit.statAvo += 10;
    }
  });

  if (debuginfo) {
    debugSeed();
    debugFilters();
    debugUnit(attacker, "ATTACKER");
    debugUnit(defender, "DEFENDER");
  }

  while (bothAlive(attacker, defender) === true && roundNum < 100) {
    [attacker, defender].forEach(unit => {
      if (unit.poisoned && unit.statHP > 0) {
        const poisonDamage = 1 + Math.floor(rng.random() * 3);
        unit.statHP = Math.max(0, unit.statHP - poisonDamage);
        log(unit.name, " takes ", poisonDamage, " poison damage");
        onEvent?.({
          actor: unit.name,
          target: unit.name,
          hit: false,
          damage: poisonDamage,
          targetHP: unit.statHP,
          statusDamage: "Poison",
          skills: []
        });
      }

      const opponent = unit === attacker ? defender : attacker;
      if (getDebugOption("skillsInCombat") &&
          (unit.skills ?? []).includes("Renewal") &&
          !(opponent.skills ?? []).includes("Nihil") &&
          unit.statHP < unit.statMAXHP) {
        const healing = Math.ceil(unit.statMAXHP * (5 + Math.floor(rng.random() * 6)) / 100);
        unit.statHP = Math.min(unit.statMAXHP, unit.statHP + healing);
        onEvent?.({
          actor: unit.name,
          target: unit.name,
          hit: false,
          healed: healing,
          healingSource: "Renewal",
          targetHP: unit.statHP,
          skills: []
        });
      }

      if (unit.tile?.bonus?.healTile && unit.statHP < unit.statMAXHP) {
        const healing = Math.ceil(unit.statMAXHP * (5 + Math.floor(rng.random() * 6)) / 100);
        unit.statHP = Math.min(unit.statMAXHP, unit.statHP + healing);
        log(unit.name, " recovers ", healing, " HP from ", unit.tile.name);
        onEvent?.({
          actor: unit.name,
          target: unit.name,
          hit: false,
          healed: healing,
          healingSource: unit.tile.name,
          targetHP: unit.statHP,
          skills: []
        });
      }
    });
    log("Current Round: ", roundNum);
    log(attacker.name, " initiates");

    // Attacker first
    if (attacker.sleep) {
      onEvent?.({
        actor: attacker.name,
        target: defender.name,
        hit: false,
        skipped: true,
        damage: 0,
        targetHP: defender.statHP,
        skills: ["Sleep"],
        skillRolls: []
      });
      attacker.sleep = false;
      attacker.wokeFromSleep = true;
    } else {
      singleRound(attacker, defender, false, onEvent);
    }

    if (bothAlive(attacker, defender) &&
        getDebugOption("skillsInCombat") && attacker.weapon.brave) {
      log(attacker.name, " uses Brave for a second consecutive attack");
      singleRound(attacker, defender, false, (braveEvent) => {
        braveEvent.braveAttack = true;
        onEvent?.(braveEvent);
      });
    }

    if (!attacker.weapon.brave && bothAlive(attacker, defender) && hasActiveSkill(attacker, defender, "Astra") &&
        rng.hitRoll100(attacker.statSKL)) {
      for (let strike = 0; strike < 4 && bothAlive(attacker, defender); strike++) {
        singleRound(attacker, defender, false, onEvent);
      }
    } else if (!attacker.weapon.brave && bothAlive(attacker, defender) && hasActiveSkill(attacker, defender, "Adept") &&
        rng.hitRoll100(attacker.statAS)) {
      singleRound(attacker, defender, false, onEvent);
    }

    if (bothAlive(attacker, defender) && hasActiveSkill(attacker, defender, "Accost") &&
        rng.hitRoll100(attacker.statSKL)) {
      singleRound(attacker, defender, false, onEvent);
    }

    // Defender Second
    // Check if Defender is alive first
    if (bothAlive(attacker, defender) && !defender.sleep) {
      singleRound(defender, attacker, false, onEvent);

      // Attacker Follow-up, if applicable
      if (bothAlive(attacker, defender) && !attacker.sleep) {
        if (canFollowUp(attacker, defender)) {
          log(attacker.name, " follows up");
          singleRound(attacker, defender, true, onEvent);
        }
      }

      // Defender Follow-up, if applicable
      if (bothAlive(attacker, defender) && !defender.sleep) {
        if (canFollowUp(defender, attacker)) {
          log(defender.name, " follows up");
          singleRound(defender, attacker, true, onEvent);
        }
      }
    }

    const chargeActive = hasActiveSkill(attacker, defender, "Charge") &&
      attacker.statAS > defender.statAS &&
      attacker.statHP > defender.statHP;
    if (chargeActive && bothAlive(attacker, defender)) {
      log(attacker.name, " activates Charge");
      onEvent?.({
        actor: attacker.name,
        target: defender.name,
        charge: true,
        hit: false,
        damage: 0,
        targetHP: defender.statHP,
        skills: ["Charge"],
        skillRolls: []
      });
      singleRound(attacker, defender, false, onEvent);
      if (bothAlive(attacker, defender)) {
        singleRound(defender, attacker, false, onEvent);
      }
    }
    log(attacker.name, "'s remaining HP: ", Math.max(0, attacker.statHP),
      " ", defender.name, "'s remaining HP: ", Math.max(0, defender.statHP));

    // swap roles for next turn
    const temp = attacker;
    attacker = defender;
    defender = temp;
    attacker.initiatedCombat = false;
    defender.initiatedCombat = true;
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
  const classPool = spec.allowedClasses
    ?? (spec.allowedClassTypes?.length
      ? classes.filter(classRow => spec.allowedClassTypes.includes(classRow.type))
      : classes);
  const requestedClass = spec.class?.name ?? spec.class;
  const canonicalClass = classes.find(classRow => classRow.name === fighter.template.class);
  fighter.class = requestedClass
    ? pickFrom(classes, requestedClass)
    : spec.useCanonicalClass
      ? canonicalClass ?? pickFrom(classPool, undefined)
      : pickFrom(classPool, undefined);
  fighter.illegalClass = Boolean(spec.allowedClassTypes?.length &&
    !spec.allowedClassTypes.includes(fighter.class.type));

  // Weapon: named picks bypass the filters, random picks use them
  const named = spec.weapon?.name ?? spec.weapon;

  if (named) {
    fighter.weapon = pickFrom(weapons, named);
    if (!canEquip(fighter, fighter.weapon)) {
      log(`Override: ${fighter.name} (${fighter.class.name}) can't normally equip ${named}`);
    }
  } else {
    const usable = weapons.filter(w =>
      (!spec.allowedWeaponTypes || spec.allowedWeaponTypes.includes(w.type)) &&
      (!spec.allowedWeaponRanks || spec.allowedWeaponRanks.includes(w.rank)) &&
      canEquip(fighter, w));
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
  const manualSkills = spec.skills ?? [];
  fighter.explicitSkills = [...manualSkills];
  fighter.skills = fighter.skills.filter(skill =>
    skill !== "Immortal" || manualSkills.includes("Immortal"));
  if (spec.skills?.length) {
    fighter.skills = [...new Set([
      ...fighter.skills,
      ...spec.skills
    ])];
  }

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
    if (!spec1.unit && !spec2.unit && !filters.allowMirrors) {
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

export { buildFighter, duel, simulateDuels };