let verbose = false;

// function using var verbose to dis/able console output quickly
function log(...args) {
  if (verbose) {
    console.log(...args);
  }
}

// take attacker ATK/MAG - defender DEF/MAG
function hitDamage(attacker, defender, isCrit) {
  if (isCrit) {
    // Thracia crit formula: (ATK * 2) - Def
    return Math.max(1, (2 * attacker.statATK) - defender.statDEF)
  }

  return Math.max(1, attacker.statATK - defender.statDEF)
}

// check if both units alive
function bothAlive(attacker, defender) {
  return (attacker.statHP > 0 && defender.statHP > 0);
}

// one instance of attacker striking defender, including crits and misses
function striker(attacker, defender) {
  if (hitRoll(attacker.statHit)) {
        let isCrit = hitRoll(attacker.statCrit);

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

// function: compares values like hitrate or critrate to a fresh RNG roll capped at 99
function hitRoll(chanceStat) {
  let RNG = Math.floor(Math.random() * 100);
  return (RNG < chanceStat);
}

// function: compares attack speeds, determines if first unit "doubles" the second
// for now, directly compares speed stats. Later, Attack Speed will be implemented
// Skills may impact/override this in the future
function canFollowUp(attacker, defender) {
  // Thracia double formula: Attacker AS > Defender AS + 4
  let oppSpd = (defender.statSPD + 4);
  return (attacker.statSPD > oppSpd);
}

// function duel: from Max HP until one unit drops to 0
function duel(a, b) {
  let attacker = {...a};
  let defender = {...b};

  attacker.statHP = attacker.statMAXHP;
  defender.statHP = defender.statMAXHP;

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

const Finn = { name: "Finn", statMAXHP: 48, statHP: null, statATK: 11, statSPD: 12, statDEF: 8, statRES: 6, statHit: 67, statCrit: 8 };
const Osian = { name: "Osian", statMAXHP: 53, statHP: null, statATK: 13, statSPD: 7, statDEF: 7, statRES: 6, statHit: 80, statCrit: 5 };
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