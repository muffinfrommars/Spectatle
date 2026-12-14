let verbose = true;

export function setVerbose(value) {
    verbose = value;
}

export function log(...args) {
    if (verbose) {
        console.log(...args);
    }
}

export function debugUnit(unit, label) {
log(`========== ${label ?? "UNIT"} ==========`);    log(`Name: ${unit.name}`);

    // Unit Stats
    log(`--- Unit Stats ---`);
    log(`HP: ${unit.statHP}/${unit.statMAXHP}`);
    log(`STR: ${unit.statSTR} | MAG: ${unit.statMAG}`);
    log(`SKL: ${unit.statSKL} | SPD: ${unit.statSPD}`);
    log(`DEF: ${unit.statDEF} | BLD: ${unit.statBLD}`);
    log(`LCK: ${unit.statLCK} | FCC: ${unit.statFCC}`);
    log(`Leadership: ${unit.statLEAD}`);

    // Class
    log(`--- Class ---`);
    log(`Name: ${unit.class.name}`);
    log(`Base HP: ${unit.class.statBaseHP}`);
    log(`STR: ${unit.class.statSTR} | MAG: ${unit.class.statMAG}`);
    log(`SKL: ${unit.class.statSKL} | SPD: ${unit.class.statSPD}`);
    log(`DEF: ${unit.class.statDEF} | BLD: ${unit.class.statBLD}`);
    log(`Relative Power: ${unit.class.relativePower}`);
    log(`Skills: ${unit.class.skills.join(", ")}`);

    // Weapon
    log(`--- Weapon ---`);
    log(`Name: ${unit.weapon.name}`);
    log(`Type: ${unit.weapon.type} | Rank: ${unit.weapon.rank}`);
    log(`Might: ${unit.weapon.might} | Weight: ${unit.weapon.weight}`);
    log(`Hit: ${unit.weapon.hit} | Crit: ${unit.weapon.crit}`);
    log(`Range: ${unit.weapon.range} | Durability: ${unit.weapon.health}`);
    log(`Brave: ${unit.weapon.brave}`);
    log(`Skills: ${unit.weapon.skills.join(", ")}`);
    log(`Effectiveness: ${unit.weapon.eff.join(", ")}`);

    // Weapon Ranks
    log(`--- Weapon Ranks ---`);
    log(`Ranks: ${JSON.stringify(unit.ranks)}`);

    // Combat Stats
    log(`--- Combat Stats ---`);
    log(`ATK: ${unit.statATK} | AS: ${unit.statAS}`);
    log(`Hit: ${unit.statHit} | Crit: ${unit.statCrit}`);

    log(`==============================`);
}