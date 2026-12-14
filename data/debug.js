let verbose = false;
// function using var verbose to dis/able console output quickly
export function log(...args) {
  if (verbose) {
    console.log(...args);
  }
}

export function debugUnit(unit, label) {
    log(`========== ATTACKER ==========`);
    log(`Name: ${attacker.name}`);

    // Unit Stats
    log(`--- Unit Stats ---`);
    log(`HP: ${attacker.statHP}/${attacker.statMAXHP}`);
    log(`STR: ${attacker.statSTR} | MAG: ${attacker.statMAG}`);
    log(`SKL: ${attacker.statSKL} | SPD: ${attacker.statSPD}`);
    log(`DEF: ${attacker.statDEF} | BLD: ${attacker.statBLD}`);
    log(`LCK: ${attacker.statLCK} | FCC: ${attacker.statFCC}`);
    log(`Leadership: ${attacker.statLEAD}`);

    // Class
    log(`--- Class ---`);
    log(`Name: ${attacker.class.name}`);
    log(`Base HP: ${attacker.class.statBaseHP}`);
    log(`STR: ${attacker.class.statSTR} | MAG: ${attacker.class.statMAG}`);
    log(`SKL: ${attacker.class.statSKL} | SPD: ${attacker.class.statSPD}`);
    log(`DEF: ${attacker.class.statDEF} | BLD: ${attacker.class.statBLD}`);
    log(`Relative Power: ${attacker.class.relativePower}`);
    log(`Skills: ${attacker.class.skills.join(", ")}`);

    // Weapon
    log(`--- Weapon ---`);
    log(`Name: ${attacker.weapon.name}`);
    log(`Type: ${attacker.weapon.type} | Rank: ${attacker.weapon.rank}`);
    log(`Might: ${attacker.weapon.might} | Weight: ${attacker.weapon.weight}`);
    log(`Hit: ${attacker.weapon.hit} | Crit: ${attacker.weapon.crit}`);
    log(`Range: ${attacker.weapon.range} | Durability: ${attacker.weapon.health}`);
    log(`Brave: ${attacker.weapon.brave}`);
    log(`Skills: ${attacker.weapon.skills.join(", ")}`);
    log(`Effectiveness: ${attacker.weapon.eff.join(", ")}`);

    // Weapon Ranks
    log(`--- Weapon Ranks ---`);
    log(`Ranks: ${JSON.stringify(attacker.ranks)}`);

    // Combat Stats
    log(`--- Combat Stats ---`);
    log(`ATK: ${attacker.statATK} | AS: ${attacker.statAS}`);
    log(`Hit: ${attacker.statHit} | Crit: ${attacker.statCrit}`);

    log(`==============================`);
}