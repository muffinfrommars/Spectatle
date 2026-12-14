let verbose = false;

import { units } from './data/units.js';
import { weapons } from './data/weapons.js';
import { classes } from './data/classes.js';
import './data/debug.js';

// function using var verbose to dis/able console output quickly
function log(...args) {
  if (verbose) {
    console.log(...args);
  }
}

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

// take attacker ATK/MAG - defender DEF/MAG
function hitDamage(attacker, defender, isCrit, isMag) {
  // Magic Attack Calculations
  if (isMag) {
    if (isCrit) {
      // Thracia crit formula: (ATK * 2) - Res
      return Math.max(1, (2 * attacker.statMAG) - defender.statMAG)
    }

    return Math.max(1, attacker.statMAG - defender.statMAG)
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

// one instance of attacker striking defender, including crits and misses
// will use different formulas depending on if targeting DEF or RES
function singleRound(attacker, defender) {
  let isMag = weapon.weaponMag;
  if (hitRoll(attacker.statHit)) {
    let isCrit = hitRoll100(attacker.statCrit);

    if (isCrit) {
      log("Critical Hit!");
    }

    let currenthitDamage = (hitDamage(attacker, defender, isCrit, isMag));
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

// determines if weapon is magic or not, defaults to false for phys atk
function magCheck(weapon, distance) {
  switch (weapon.range) {
      case 1:
      case 2:
      case 3:
          return false; // Physical

      case 4:
          return true; // Magical

      case 5:
          return distance === 2; // Magical at range 2

      default:
          return false;
  }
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
function duel() {

    let attacker = { ...units.find(unit => unit.id === getRandomUnit()) };

    let defenderID; // pprevents the same unit from being assigned twice

    do {
        defenderID = getRandomUnit();
    } while (defenderID === attacker.id);

  let defender = { ...units.find(unit => unit.id === defenderID) };
  let debuginfo = true;

  attacker.class = getRandomClass();
  attacker.weapon = getRandomWeapon();
  defender.class = getRandomClass();
  defender.weapon = getRandomWeapon();
  attacker.statHP = (attacker.statBaseHP + attacker.class.statBaseHP);
  defender.statHP = (defender.statBaseHP + defender.class.statBaseHP);

  let magCheck = checkWepType(attacker.weapon);
  attacker.statAS = calcAS(attacker.statSPD, attacker.weapon.weight, attacker.statBLD, magCheck);
  magCheck = checkWepType(defender.weapon);
  defender.statAS = calcAS(defender.statSPD, defender.weapon.weight, defender.statBLD, magCheck);

  let roundNum = 1;
  let canDouble = 0;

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
        canDouble = canFollowUp(attacker, defender);
        if (canDouble) {
          log(attacker.name, " follows up");
          singleRound(attacker, defender);
        }
      }

      // Defender Follow-up, if applicable
      if (bothAlive(attacker, defender)) {
        canDouble = canFollowUp(defender, attacker);
        if (canDouble) {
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

simulateDuels(First, Second, 5000);