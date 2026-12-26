let verbose = true;

const options = {
    finalStats: true,
    baseStats: true,
    classStats: true,
    weapon: true,
    ranks: true,
    combat: true,
    verbose: true
};

export function setDebugOption(name, value) {
    options[name] = value;
}

export function log(...args) {
    if (verbose) {
        console.log(...args);
    }
}

function bonusNote(unit, stat) {
    const amount = unit.weapon.bonus?.[stat];
    if (!amount) return "";
    return ` (+${amount} ${unit.weapon.name})`;}

export function debugUnit(unit, label) {
log(`========== ${label ?? "UNIT"} ==========`);    log(`Name: ${unit.name}`);

    // Final Product Unit Stats
    if (options.finalStats) {
    log(`--- Final Stats ---`);
    log(`HP: ${unit.statHP}/${unit.statMAXHP}`);
    log(`STR: ${unit.class.statSTR}${bonusNote(unit, "statSTR")} | MAG: ${unit.class.statMAG}${bonusNote(unit, "statMAG")}`);    log(`Relative Power: ${unit.class.relativePower}`);
    log(`SKL: ${unit.class.statSKL}${bonusNote(unit, "statSKL")} | SPD: ${unit.class.statSPD}${bonusNote(unit, "statSPD")}`);    log(`Relative Power: ${unit.class.relativePower}`);
    log(`DEF: ${unit.class.statDEF}${bonusNote(unit, "statDEF")} | BLD: ${unit.class.statBLD}${bonusNote(unit, "statBLD")}`);    log(`Relative Power: ${unit.class.relativePower}`);
    log(`Leadership: ${unit.statLEAD}`);
   
    const skillLabels = [];
    for (const skill of unit.skills) {
        const sources = [];
        if (unit.unitSkills.includes(skill)) sources.push("unit");
        if (unit.class.skills.includes(skill)) sources.push("class");
        if (unit.weapon.skills.includes(skill)) sources.push("weapon");
        skillLabels.push(`${skill} (${sources.join(", ")})`);
    }
    log(`Skills: ${skillLabels.join(", ")}`);
    }

    // Base Unit Stats
    if (options.baseStats) {
    log(`--- Base Stats ---`);
    log(`ID: ${unit.id} | NAME: ${unit.name}`);
    log(`HP: ${unit.statHP}`);
    log(`STR: ${unit.template.statSTR} | MAG: ${unit.template.statMAG}`);
    log(`SKL: ${unit.template.statSKL} | SPD: ${unit.template.statSPD}`);
    log(`DEF: ${unit.template.statDEF} | BLD: ${unit.template.statBLD}`);
    log(`LCK: ${unit.template.statLCK} | FCC: ${unit.template.statFCC}`);
    log(`Leadership: ${unit.template.statLEAD}`);
    log(`Skills: ${unit.template.skills}`);
    }

    // Class
    if (options.classStats) {
    log(`--- Class ---`);
    log(`Class: ${unit.class.name}`);
    log(`Class HP: ${unit.class.statBaseHP}`);
    log(`STR: ${unit.class.statSTR}} | MAG: ${unit.class.statMAG}}`);    
    log(`SKL: ${unit.class.statSKL}} | SPD: ${unit.class.statSPD}}`);
    log(`DEF: ${unit.class.statDEF}} | BLD: ${unit.class.statBLD}}`);
    log(`Skills: ${unit.class.skills}`);
    log(`Relative Power: ${unit.class.relativePower}`);
    }

    // Weapon
    if (options.weapon) {
    log(`--- Weapon ---`);
    log(`Name: ${unit.weapon.name}`);
    log(`Type: ${unit.weapon.type} | Rank: ${unit.weapon.rank}`);
    log(`Might: ${unit.weapon.might} | Weight: ${unit.weapon.weight}`);
    log(`Hit: ${unit.weapon.hit} | Crit: ${unit.weapon.crit}`);
    log(`Range: ${unit.weapon.range} | Durability: ${unit.weapon.health}`);
    log(`Brave: ${unit.weapon.brave}`);
    log(`Skills: ${unit.weapon.skills.join(", ")}`);
    log(`Effectiveness: ${unit.weapon.eff.join(", ")}`);
    }

    // Weapon Ranks
    if (options.ranks) {
    log(`--- Weapon Ranks ---`);
    log(`Ranks: ${JSON.stringify(unit.ranks)}`);
    }

    // Combat Stats
    if (options.combat) {
    log(`--- Combat Stats ---`);
    log(`ATK: ${unit.statATK} | AS: ${unit.statAS}`);
    log(`Hit: ${unit.statHit} | Crit: ${unit.statCrit}`);
    }

    log(`==============================`);
}