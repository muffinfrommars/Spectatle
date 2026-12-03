// Fire Emblem combat simulator using formulas from Fire Emblem: Thracia 776

// function hitDamage: take attacker ATK/MAG - defender DEF/MAG
function hitDamage(attacker, defender, isCrit) {
  if (isCrit) {
    // Thracia crit formula: (ATK * 2) - Def
    return Math.max(1, (2 * attacker.statATK) - defender.statDEF)
  }

  return Math.max(1, attacker.statATK - defender.statDEF)
}

// function: compares values like hitrate or critrate to a fresh RNG roll capped at 99
function hitRoll(chanceStat) {
  let RNG = Math.floor(Math.random() * 100);
  return (RNG < chanceStat);
}

// function duel: from Max HP until one unit drops to 0
function duel(a, b) {
  let attacker = {...a};
  let defender = {...b};

  let currenthitDamage = 0;
  let isCrit = hitRoll(attacker.statCrit);
  

  attacker.statHP = attacker.statMAXHP;
  defender.statHP = defender.statMAXHP;

    while (attacker.statHP > 0 && defender.statHP > 0) {

      if (hitRoll(attacker.statHit)) {

        if (isCrit) {
        console.log("Critical Hit!");
        }

        currenthitDamage = (hitDamage(attacker, defender, isCrit));
        defender.statHP -= currenthitDamage;
        console.log(attacker.name, " attacks for ", currenthitDamage);
        }

      else {
         console.log(attacker.name, " misses!");
      }

      
      console.log(attacker.name, "'s remaining HP: ", attacker.statHP,
        " ", defender.name, "'s remaining HP: ", Math.max(0,defender.statHP));

      // swap roles for next turn
      const temp = attacker;
      attacker = defender;
      defender = temp;
      isCrit = hitRoll(attacker.statCrit);
    }

  return attacker.statHP > 0 ? attacker : defender;
}

const Finn = { name: "Finn", statMAXHP: 48, statHP: null, statATK: 11, statDEF: 8, statRES: 6, statHit: 67, statCrit: 8 };
const Osian = { name: "Osian", statMAXHP: 53, statHP: null, statATK: 13, statDEF: 7, statRES: 6, statHit: 80, statCrit: 5 };

console.log(duel(Finn, Osian).name);

