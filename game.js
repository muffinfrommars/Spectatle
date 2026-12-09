let verbose = false;

// function using var verbose to dis/able console output quickly
function log(...args) {
  if (verbose) {
    console.log(...args);
  }
}

// take attacker ATK/MAG - defender DEF/MAG
function hitDamage(attacker, defender, isCrit, isMag) {

  // Magic Attack Calculations
  if(isMag) {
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
function striker(attacker, defender) {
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
function hitroll100(chanceStat) {
  let RNG = (Math.floor(Math.random() * 101));
  return (RNG < chanceStat);
}

// determines if weapon is magic or not, defaults to false for phys atk
function magCheck(weaponMag) {
  let doyoubeliveinmagic = false
  doyoubeliveinmagic = weaponMag;
  return doyoubeliveinmagic;
}

// calculates and returns unit AS, defaults to phys AS calculation
function calcAS(unitSPD, wepWT, unitBLD, isMag) {
  let ATKSPD = 0;
    if(isMag) {
      // mag wep calculation
      ATKSPD = Math.max(0,(unitSPD - wepWT));
   }
    else {
      // phys wep calculation
      ATKSPD = Math.max(0, unitSPD - Math.max(0, wepWT - unitBLD));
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
  let attacker = {...a};
  let defender = {...b};

  let magCheck = checkWepType(attacker.weapon);
  attacker.statHP = attacker.statMAXHP;
  attacker.statAS = calcAS(attacker.statSPD, wepWT, attacker.statBLD, magCheck);

  magCheck = checkWepType(defender.weapon);
  defender.statHP = defender.statMAXHP;
  attacker.statAS = calcAS(defender.statSPD, wepWT, defender.statBLD, magCheck);

  let roundNum = 1;
  let canDouble = 0;

    while (bothAlive(attacker, defender) === true) {
      log("Current Round: ", roundNum);
      log(attacker.name, " initiates");
      
      // Attacker first
      striker(attacker, defender);

      // Defender Second
      // Check if Defender is alive first
      if (bothAlive(attacker, defender)) {
        striker(defender, attacker);

        // Attacker Follow-up, if applicable
        if (bothAlive(attacker, defender)) {
        canDouble = canFollowUp(attacker, defender);
        if (canDouble) {
          log(attacker.name, " follows up");
          striker(attacker, defender);
            }
          }

        // Defender Follow-up, if applicable
        if (bothAlive(attacker, defender)) {
          canDouble = canFollowUp(defender, attacker);
          if (canDouble) {
            log(defender.name, " follows up");
            striker(defender, attacker);
          }
        }
    }
      log(attacker.name, "'s remaining HP: ", Math.max(0,attacker.statHP),
        " ", defender.name, "'s remaining HP: ", Math.max(0,defender.statHP));

      // swap roles for next turn
      const temp = attacker;
      attacker = defender;
      defender = temp;
      roundNum++;
    }

  return attacker.statHP > 0 ? attacker : defender;
}

const Finn = { name: "Finn", statMAXHP: 48, statHP: null, statATK: 11, statSPD: 12, statDEF: 8, statMAG: 6, statHit: 67, statCrit: 8, statAS: 0 };
const Osian = { name: "Osian", statMAXHP: 53, statHP: null, statATK: 13, statSPD: 7, statDEF: 7, statMAG: 6, statHit: 80, statCrit: 5, statAS: 0 };
const debugCount = {Finn: 0, Osian: 0}

for (let i = 0; i < 1000; i++) {
  let winner = duel(Finn, Osian);
  if (winner.name === Finn.name) {
    debugCount.Finn++
  }
  else {
    debugCount.Osian++
  }
}

console.log(debugCount);