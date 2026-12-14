import { units } from './data/units.js';
import { weapons } from './data/weapons.js';
import { classes } from './data/classes.js';
import { log, debugUnit } from './data/debug.js';

// randomly pick a unit from unit table
function getRandomUnit() {
  const randomIndex = Math.floor(Math.random() * units.length);
  return units[randomIndex].id;
}

// randomly assign a weapon to unit
function getRandomWeapon() {
  const randomIndex = Math.floor(Math.random() * weapons.length);
  return weapons[randomIndex];
}

// randomly assign a class to unit
function getRandomClass() {
  const randomIndex = Math.floor(Math.random() * classes.length);
  return classes[randomIndex];
}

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

// Skl + WepCrit
// TODO: Support
function calcCrit(unit) {
  return (unit.statSKL + unit.weapon.crit /*+ Support*/);
}

// (Lck / 2) + WepCrit 
// TODO: Support
function calcCritAvo(unit) {
  return (Math.floor(unit.statLCK / 2) /*+ Support*/);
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
// will use different formulas depending on if targeting DEF or RES
function singleRound(attacker, defender) {
  let isCrit = hitRoll100((attacker.statCrit - defender.statCritAvo));
  let hitChance = (attacker.statHit - defender.statAvo);

  if (hitRoll(hitChance)) {
    if (isCrit) {
      log("Critical Hit!");
    }

    let currenthitDamage = (hitDamage(attacker, defender, isCrit));
    defender.statHP -= currenthitDamage;
    log(attacker.name, " attacks for ", currenthitDamage);
  }

  else {
    log(attacker.name, " misses!");
  }
}

// rolls for hit, generates a roll 1-99 inclusive
function hitRoll(chanceStat) {
  let RNG = (Math.floor(Math.random() * 99 + 1));
  return (RNG < chanceStat);
}

// roll check for values other than hit, such as crit. 0-100 inclusive
function hitRoll100(chanceStat) {
  let RNG = (Math.floor(Math.random() * 101));
  return (RNG < chanceStat);
}

// calculates and returns unit AS, defaults to phys AS calculation
function calcAS(unitSPD, weaponweight, unitBLD, isMag) {
  let ATKSPD = 0;
  if (isMag) {
    // mag wep calculation
    ATKSPD = Math.max(0, (unitSPD - weaponweight));
  }
  else {
    // phys wep calculation
    ATKSPD = Math.max(0, unitSPD - Math.max(0, weaponweight - unitBLD));
  }

  return ATKSPD;
}

// determines if attacker can follow up based on AS comparison
// certain skills may override in the future
function canFollowUp(attacker, defender) {
  // Thracia double formula: Attacker AS > Defender AS + 4
  let oppSpd = (defender.statAS + 4);
  return (attacker.statAS > oppSpd);
}

// function duel: from Max HP until one unit drops to 0
function duel(a, b) {

  let debuginfo = true;
  let attacker = a;
  let defender = b;


  attacker = { ...units[getRandomUnit()] };

  let defenderID; // prevents the same unit from being assigned twice
  do {
    defenderID = getRandomUnit();
  } while (defenderID === attacker.id);
  defender = { ...units[defenderID] };

  attacker.class = getRandomClass();
  attacker.weapon = getRandomWeapon();
  
  attacker.statHP = (attacker.statBaseHP + attacker.class.statBaseHP);
  attacker.statMAXHP = attacker.statHP
  attacker.statDEF = attacker.statDEF + attacker.class.statDEF;  
  attacker.statMAG = attacker.statMAG + attacker.class.statMAG;  
  attacker.statSPD = attacker.statSPD + attacker.class.statSPD;  
  attacker.statSKL = attacker.statSKL + attacker.class.statSKL;  
  attacker.statBLD = attacker.statBLD + attacker.class.statBLD;
  attacker.statCrit = calcCrit(attacker);
  attacker.statCritAvo = calcCritAvo(attacker);
  
  defender.class = getRandomClass();
  defender.weapon = getRandomWeapon();

  defender.statHP = (defender.statBaseHP + defender.class.statBaseHP);
  defender.statMAXHP = defender.statHP
  defender.statDEF = defender.statDEF + defender.class.statDEF;
  defender.statMAG = defender.statMAG + defender.class.statMAG;  
  defender.statSPD = defender.statSPD + defender.class.statSPD;  
  defender.statSKL = defender.statSKL + defender.class.statSKL;  
  defender.statBLD = defender.statBLD + defender.class.statBLD;
  defender.statCrit = calcCrit(defender);
  defender.statCritAvo = calcCritAvo(defender);

  // if range = 2 and weapons are dynamic, use mag formula
  // or, if magic
  let combatRange = detectRange(attacker.weapon.range, defender.weapon.range);

  if ((combatRange === 2 && attacker.weapon.range === 5) || attacker.weapon.range === 4) {
    // magic formulas
    attacker.usesMag = true;
    attacker.statATK = (attacker.statMAG + attacker.class.statMAG + attacker.weapon.might);
    attacker.statAS = calcAS(attacker.statSPD, attacker.weapon.weight, attacker.statBLD, attacker.usesMag);
  }

  else {
    // physical formulas
    attacker.usesMag = false;
    attacker.statATK = (attacker.statSTR + attacker.class.statSTR + attacker.weapon.might);
    attacker.statAS = calcAS(attacker.statSPD, attacker.weapon.weight, attacker.statBLD, attacker.usesMag);
  }

  if ((combatRange === 2 && defender.weapon.range === 5) || defender.weapon.range === 4) {
    defender.usesMag = true;
    defender.statATK = (defender.statMAG + defender.class.statMAG + defender.weapon.might);
    defender.statAS = calcAS(defender.statSPD, defender.weapon.weight, defender.statBLD, defender.usesMag);
  }

  else {
    defender.usesMag = false;
    defender.statATK = (defender.statSTR + defender.class.statSTR + defender.weapon.might);
    defender.statAS = calcAS(defender.statSPD, defender.weapon.weight, defender.statBLD, defender.usesMag);
  }

  attacker.statHit = calcHit(attacker);
  attacker.statAvo = calcAvo(attacker);
  defender.statHit = calcHit(defender);
  defender.statAvo = calcAvo(defender);

  let roundNum = 1;

  if (debuginfo) {
    debugUnit(attacker, "ATTACKER");
    debugUnit(defender, "DEFENDER");
  }

  while (bothAlive(attacker, defender) === true) {
    log("Current Round: ", roundNum);
    log(attacker.name, " initiates");

    // Attacker first
    singleRound(attacker, defender);

    // Defender Second
    // Check if Defender is alive first
    if (bothAlive(attacker, defender)) {
      singleRound(defender, attacker);

      // Attacker Follow-up, if applicable
      if (bothAlive(attacker, defender)) {
        if (canFollowUp(attacker, defender)) {
          log(attacker.name, " follows up");
          singleRound(attacker, defender);
        }
      }

      // Defender Follow-up, if applicable
      if (bothAlive(attacker, defender)) {
        if (canFollowUp(defender, attacker)) {
          log(defender.name, " follows up");
          singleRound(defender, attacker);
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

function simulateDuels(unit1, unit2, iterations = 1000) {
  const debugCount = {
    [unit1.name]: 0,
    [unit2.name]: 0
  };

  for (let i = 0; i < iterations; i++) {
    let winner = duel(unit1, unit2);
    debugCount[winner.name]++;
  }

  console.log(debugCount);
  return debugCount;
}
let FirstUnit = { name: First };
let SecondUnit = { name: Second };
simulateDuels(FirstUnit, SecondUnit, 1000);