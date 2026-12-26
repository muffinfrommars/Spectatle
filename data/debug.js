let verbose = true;

const options = {
    FinalStats: true,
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
    if (options.FinalStats) {
    log(`--- Unit Stats ---`);
    log(`HP: ${unit.statHP}/${unit.statMAXHP}`);
    log(`STR: ${unit.statSTR} | MAG: ${unit.statMAG}`);
    log(`SKL: ${unit.statSKL} | SPD: ${unit.statSPD}`);
    log(`DEF: ${unit.statDEF} | BLD: ${unit.statBLD}`);
    log(`LCK: ${unit.statLCK} | FCC: ${unit.statFCC}`);
    log(`Leadership: ${unit.statLEAD}`);
    }

        // Base Unit Stats
    if (options.FinalStats) {
    log(`--- Unit Stats ---`);
    log(`HP: ${unit.template.statHP}`);
    log(`STR: ${unit.template.statSTR} | MAG: ${unit.templatestatMAG}`);
    log(`SKL: ${unit.template.statSKL} | SPD: ${unit.template.statSPD}`);
    log(`DEF: ${unit.template.statDEF} | BLD: ${unit.statBLD}`);
    log(`LCK: ${unit.statLCK} | FCC: ${unit.template.statFCC}`);
    log(`Leadership: ${unit.template.statLEAD}`);
    log(`Skills: ${unit.template.skills}`);
    }

    // Class
    if (options.classStats) {
    log(`--- Class ---`);
    log(`Name: ${unit.class.name}`);
    log(`Base HP: ${unit.class.statBaseHP}`);
    log(`STR: ${unit.statSTR}${bonusNote(unit, "statSTR")} | MAG: ${unit.statMAG}${bonusNote(unit, "statMAG")}`);    log(`Relative Power: ${unit.class.relativePower}`);
    log(`SKL: ${unit.statSKL}${bonusNote(unit, "statSKL")} | SPD: ${unit.statSPD}${bonusNote(unit, "statSPD")}`);    log(`Relative Power: ${unit.class.relativePower}`);
    log(`DEF: ${unit.statDEF}${bonusNote(unit, "statDEF")} | BLD: ${unit.statBLD}${bonusNote(unit, "statBLD")}`);    log(`Relative Power: ${unit.class.relativePower}`);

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