import { buildFighter, duel } from "./game.js";
import { setRNG, System } from "./data/mechanics/rng.js";
import { getDebugOption, setDebugOption } from "./data/debug.js";
import { filters, setFilter } from "./data/mechanics/equip.js";
import { tileFilters, setTileFilter } from "./data/mechanics/terrain.js";
import { tiles } from "./data/tables/tiles.js";
import { units } from "./data/tables/units.js";
import { classes } from "./data/tables/classes.js";
import { weapons } from "./data/tables/weapons.js";

setDebugOption("verbose", false);

const fighterCards = [
    document.querySelector("#fighter-one"),
    document.querySelector("#fighter-two")
];
const betButtons = [
    document.querySelector("#bet-one"),
    document.querySelector("#bet-two")
];
const betPanel = document.querySelector("#bet-panel");
const activeSettings = document.querySelector("#active-settings");
const battlePanel = document.querySelector("#battle-panel");
const resultPanel = document.querySelector("#result-panel");
const combatLog = document.querySelector("#combat-log");
const roundLabel = document.querySelector("#round-label");
const healthNames = [
    document.querySelector("#health-one-name"),
    document.querySelector("#health-two-name")
];
const healthBars = [
    document.querySelector("#health-one"),
    document.querySelector("#health-two")
];
const currentSeedLabel = document.querySelector("#rng-current-seed");

let fighters = [];
let selectedBet = null;
let battleToken = 0;
let manualLineup = [null, null];
const excludedWeaponTypes = new Set();
const excludedClassTypes = new Set();
const excludedClasses = new Set();
let includeDismounted = true;
let useCanonicalClasses = false;
const excludedWeaponRanks = new Set();

const debugOptions = [
    ["finalStats", "Final stats"],
    ["baseStats", "Base stats"],
    ["classStats", "Class stats"],
    ["weapon", "Weapon details"],
    ["skills", "Skills"],
    ["hiddenSkills", "Show hidden skills"],
    ["skillsInCombat", "Allow skills in combat"],
    ["combat", "Combat stats"],
    ["rngRolls", "RNG rolls"],
    ["bonusSources", "Bonus stat sources"],
    ["illegalIndicators", "Illegal combination indicators"],
    ["ranks", "Ranks"],
    ["seedInfo", "Seed info"],
    ["verbose", "Console messages"],
    ["filterInfo", "Filter info"],
    ["tileInfo", "Tile info"]
];
const weaponOptions = [
    ["enabled", "Enable weapon filters"],
    ["bypassTypes", "Bypass type requirements"],
    ["bypassRanks", "Bypass rank requirements"],
    ["bypassLocks", "Bypass weapon locks"],
    ["allowMirrors", "Allow mirror matchups"]
];
const tileOptions = [
    ["enabled", "Use tiles (off = no terrain)"],
    ["allowIllegal", "Allow illegal terrain"]
];
const rngModes = [
    [0, "True random"],
    [1, "Daily seed"],
    [2, "Manual seed"]
];
let selectedRngMode = System.mode;
let manualSeed = 1;

function makeToggle(container, label, checked, onChange) {
    const row = document.createElement("label");
    row.className = "toggle";

    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = checked;
    input.addEventListener("change", () => onChange(input.checked));

    const text = document.createElement("span");
    text.textContent = label;
    row.append(input, text);
    container.append(row);
}

function renderNihilInfo(fighters) {
    const nihilOwner = fighters.find(fighter => (fighter.skills ?? []).includes("Nihil"));
    if (!nihilOwner) return "";
    const opponent = fighters.find(fighter => fighter !== nihilOwner);
    const disabledSkills = ["Adept", "Charm", "Miracle", "Vantage", "Charge", "Pavise", "Wrath", "Astra", "Luna", "Sol"];
    const relevantSkills = disabledSkills.filter(skill => (opponent?.skills ?? []).includes(skill));
    return relevantSkills.length
        ? `<p class="nihil-status">${nihilOwner.name}'s Nihil disables ${opponent.name}'s: ${relevantSkills.join(", ")}.</p>`
        : "";
}

function buildSettings() {
    const debugContainer = document.querySelector("#debug-controls");
    const optionContainer = document.querySelector("#option-controls");
    const tileContainer = document.querySelector("#tile-controls");
    const exclusionContainer = document.querySelector("#tile-exclusions");
    const classExclusionContainer = document.querySelector("#class-exclusions");
    const rngContainer = document.querySelector("#rng-controls");
    const seedLabel = document.querySelector("#rng-seed-label");
    const seedInput = document.querySelector("#rng-seed");
    const weaponTypeContainer = document.querySelector("#weapon-type-filters");
    const classTypeContainer = document.querySelector("#class-type-filters");
    const weaponRankContainer = document.querySelector("#weapon-rank-filters");
    const dismountedInput = document.querySelector("#include-dismounted");
    const canonicalInput = document.querySelector("#use-canonical-classes");

    debugOptions.forEach(([name, label]) => {
        makeToggle(debugContainer, label, getDebugOption(name), checked => {
            setDebugOption(name, checked);
            updateSettingsSummary();
            fighters.forEach((fighter, index) => renderFighter(fighterCards[index], fighter, index));
        });
    });

    weaponOptions.forEach(([name, label]) => {
        makeToggle(optionContainer, label, filters[name], checked => {
            setFilter(name, checked);
            createMatchup();
        });
    });

    tileOptions.forEach(([name, label]) => {
        makeToggle(tileContainer, label, tileFilters[name], checked => {
            setTileFilter(name, checked);
            createMatchup();
        });
    });

    rngModes.forEach(([mode, label]) => {
        const row = document.createElement("label");
        row.className = "toggle rng-mode";

        const input = document.createElement("input");
        input.type = "radio";
        input.name = "rng-mode";
        input.checked = mode === selectedRngMode;
        input.addEventListener("change", () => {
            if (!input.checked) return;
            selectedRngMode = mode;
            seedLabel.hidden = mode !== 2;
            setRNG(mode, mode === 2 ? manualSeed : undefined);
            updateRngSeedDisplay();
            createMatchup();
        });

        const text = document.createElement("span");
        text.textContent = label;
        row.append(input, text);
        rngContainer.append(row);
    });

    seedLabel.hidden = selectedRngMode !== 2;
    seedInput.addEventListener("change", () => {
        manualSeed = Math.max(0, Math.trunc(Number(seedInput.value) || 0));
        seedInput.value = manualSeed;
        if (selectedRngMode === 2) setRNG(2, manualSeed);
        updateRngSeedDisplay();
        createMatchup();
    });

    tiles.forEach(tile => {
        makeToggle(exclusionContainer, tile.name, tileFilters.excluded.includes(tile.name), checked => {
            if (checked) {
                tileFilters.excluded.push(tile.name);
            } else {
                tileFilters.excluded = tileFilters.excluded.filter(name => name !== tile.name);
            }
            createMatchup();
        });
    });

    classes.forEach(classRow => {
        makeToggle(classExclusionContainer, classRow.name, false, checked => {
            checked ? excludedClasses.add(classRow.name) : excludedClasses.delete(classRow.name);
            createMatchup();
        });
    });

    const weaponTypes = [...new Set(weapons.map(weapon => weapon.type))].sort();
    weaponTypes.forEach(type => {
        makeToggle(weaponTypeContainer, type, true, checked => {
            checked ? excludedWeaponTypes.delete(type) : excludedWeaponTypes.add(type);
            createMatchup();
        });
    });

    const classTypes = [...new Set(classes.map(classRow => classRow.type))].sort();
    classTypes.forEach(type => {
        makeToggle(classTypeContainer, type, true, checked => {
            checked ? excludedClassTypes.delete(type) : excludedClassTypes.add(type);
            createMatchup();
        });
    });

    dismountedInput.addEventListener("change", () => {
        includeDismounted = dismountedInput.checked;
        createMatchup();
    });

    canonicalInput.addEventListener("change", () => {
        useCanonicalClasses = canonicalInput.checked;
        createMatchup();
    });

    ["*", "A", "B", "C", "D", "E"].forEach(rank => {
        makeToggle(weaponRankContainer, rank === "*" ? "Locked (*)" : `Rank ${rank}`, true, checked => {
            checked ? excludedWeaponRanks.delete(rank) : excludedWeaponRanks.add(rank);
            createMatchup();
        });
    });

    updateRngSeedDisplay();
}

function updateRngSeedDisplay() {
    const modeNames = ["True random", "Daily seed", "Manual seed"];
    currentSeedLabel.textContent = `${modeNames[selectedRngMode]}: ${System.currentSeed ?? "Not set"}`;
}

function updateSettingsSummary() {
    const enabledDebug = debugOptions
        .filter(([name]) => getDebugOption(name))
        .map(([, label]) => label);
    const enabledWeapons = weaponOptions
        .filter(([name]) => filters[name])
        .map(([, label]) => label);
    const enabledTiles = tileOptions
        .filter(([name]) => tileFilters[name])
        .map(([, label]) => label);
    const excludedCount = tileFilters.excluded.length;
    const parts = [
        `RNG: ${["true random", "daily seed", "manual seed"][selectedRngMode]}`,
        `Weapons: ${enabledWeapons.length ? enabledWeapons.join(", ") : "defaults"}`,
        `Tiles: ${enabledTiles.length ? enabledTiles.join(", ") : "defaults"}${excludedCount ? ` (${excludedCount} excluded)` : ""}`,
        `Classes: ${document.querySelector("#use-canonical-classes")?.checked ? "canonical defaults" : "random"}`,
        `Debug: ${enabledDebug.length ? enabledDebug.join(", ") : "none"}`
    ];
    activeSettings.textContent = parts.join(" · ");
}

function statRow(label, value) {
    return `<div><span>${label}</span><strong>${value}</strong></div>`;
}

function statRowWithSources(label, value, sources, tileBonus = "") {
    const tileBonusMarkup = tileBonus
        ? `<em class="tile-bonus">${tileBonus}</em>`
        : "";
    return `<div><span>${label}</span><strong>${value}${sources.length ? ` <em>(${sources.join(", ")})</em>` : ""}${tileBonusMarkup}</strong></div>`;
}

function populateDatalist(id, items) {
    const datalist = document.querySelector(id);
    datalist.replaceChildren(...items.map(item => {
        const option = document.createElement("option");
        option.value = item.name;
        return option;
    }));
}

function readManualSpecs() {
    return [0, 1].map(index => {
        const prefix = `#fighter-${index === 0 ? "one" : "two"}-`;
        const value = name => document.querySelector(prefix + name).value.trim();
        return {
            unit: value("name") || undefined,
            class: value("class") || undefined,
            weapon: value("weapon") || undefined,
            tile: value("tile") || undefined,
            skills: value("skills")
                ? value("skills").split(",").map(skill => skill.trim()).filter(Boolean)
                : undefined
        };
    });
}

function applyManualLineup() {
    manualLineup = readManualSpecs();
    createMatchup();
}

function clearManualLineup() {
    document.querySelectorAll(".manual-fighter-grid input").forEach(input => {
        input.value = "";
    });
    manualLineup = [null, null];
    createMatchup();
}

function swapManualLineup() {
    const fields = ["name", "class", "weapon", "tile", "skills"];
    fields.forEach(field => {
        const first = document.querySelector(`#fighter-one-${field}`);
        const second = document.querySelector(`#fighter-two-${field}`);
        [first.value, second.value] = [second.value, first.value];
    });
    applyManualLineup();
}

function renderFighter(card, fighter, index) {
    const showFinal = getDebugOption("finalStats");
    const showCombat = getDebugOption("combat");
    const showBonusSources = getDebugOption("bonusSources");
    const showBase = getDebugOption("baseStats");
    const showClass = getDebugOption("classStats");
    const showWeapon = getDebugOption("weapon");
    const showSkills = getDebugOption("skills");
    const showHiddenSkills = getDebugOption("hiddenSkills");
    const showRanks = getDebugOption("ranks");
    const showTile = getDebugOption("tileInfo");
    const showSeed = getDebugOption("seedInfo");
    const showIllegal = getDebugOption("illegalIndicators");
    const tileBonuses = Object.entries(fighter.tile?.bonus ?? {})
        .filter(([stat, amount]) => typeof amount === "number")
        .map(([stat, amount]) => `${amount > 0 ? "+" : ""}${amount} ${stat.replace("stat", "")}`)
        .join(" · ");
    const tileHealText = fighter.tile?.bonus?.healTile ? "Heals" : "";
    const tileBonusByStat = Object.fromEntries(
        Object.entries(fighter.tile?.bonus ?? {})
            .filter(([, amount]) => typeof amount === "number")
    );
    const weaponBonuses = fighter.weapon.bonus ?? {};
    const bonusSourcesByStat = {};
    Object.entries(weaponBonuses).forEach(([stat, amount]) => {
        bonusSourcesByStat[stat] ??= [];
        bonusSourcesByStat[stat].push(`+${amount} ${fighter.weapon.name}`);
    });
    (fighter.mods ?? []).forEach(mod => {
        bonusSourcesByStat[mod.stat] ??= [];
        bonusSourcesByStat[mod.stat].push(`${mod.amount > 0 ? "+" : ""}${mod.amount} from ${mod.source}`);
    });
    const finalStatSources = stat => showBonusSources
        ? (bonusSourcesByStat[stat] ?? [])
        : [];
    const finalStatTileBonus = stat => showTile && tileBonusByStat[stat]
        ? `${tileBonusByStat[stat] > 0 ? "+" : ""}${tileBonusByStat[stat]}`
        : "";
    const finalStats = showFinal ? `
        <div class="stat-group-label">Final stats</div>
        <div class="fighter-stats">
            ${statRowWithSources("HP", fighter.statHP, finalStatSources("statHP"), finalStatTileBonus("statHP"))}
            ${statRowWithSources("LVL", fighter.statLVL, finalStatSources("statLVL"))}
            ${statRowWithSources("STR", fighter.statSTR, finalStatSources("statSTR"), finalStatTileBonus("statSTR"))}
            ${statRowWithSources("MAG", fighter.statMAG, finalStatSources("statMAG"), finalStatTileBonus("statMAG"))}
            ${statRowWithSources("SKL", fighter.statSKL, finalStatSources("statSKL"), finalStatTileBonus("statSKL"))}
            ${statRowWithSources("SPD", fighter.statSPD, finalStatSources("statSPD"), finalStatTileBonus("statSPD"))}
            ${statRowWithSources("DEF", fighter.statDEF, finalStatSources("statDEF"), finalStatTileBonus("statDEF"))}
            ${statRowWithSources("LCK", fighter.statLCK, finalStatSources("statLCK"), finalStatTileBonus("statLCK"))}
            ${statRowWithSources("FCC", fighter.statFCC, finalStatSources("statFCC"), finalStatTileBonus("statFCC"))}
            ${statRowWithSources("LEAD", fighter.statLEAD, finalStatSources("statLEAD"), finalStatTileBonus("statLEAD"))}
        </div>` : "";
    const combatStats = showCombat ? `
        <div class="stat-group-label">Combat stats</div>
        <div class="fighter-stats combat-stats">
            ${statRowWithSources("ATK", fighter.statATK, finalStatSources("statATK"))}
            ${statRowWithSources("HIT", Math.min(99, Math.max(0, fighter.statHit - fighter.statAvo)), finalStatSources("statHit"), finalStatTileBonus("statHit"))}
            ${statRowWithSources("AVO", fighter.statAvo, finalStatSources("statAvo"), finalStatTileBonus("statAvo"))}
            ${statRowWithSources("AS", fighter.statAS, finalStatSources("statAS"))}
            ${statRowWithSources("CRIT", fighter.statCrit, finalStatSources("statCrit"))}
            ${statRowWithSources("CRT AVO", fighter.statCritAvo, finalStatSources("statCritAvo"))}
        </div>` : "";
    const detailGroups = [
        showBase ? `<div class="fighter-detail"><span>Base</span><strong>HP ${fighter.template.statBaseHP} · STR ${fighter.template.statSTR} · MAG ${fighter.template.statMAG} · SKL ${fighter.template.statSKL} · SPD ${fighter.template.statSPD} · DEF ${fighter.template.statDEF}</strong></div>` : "",
        showClass ? `<div class="fighter-detail"><span>Class</span><strong>${fighter.class.name}${showIllegal && fighter.illegalClass ? " !" : ""} · HP ${fighter.class.statBaseHP} · STR ${fighter.class.statSTR} · MAG ${fighter.class.statMAG} · SKL ${fighter.class.statSKL} · SPD ${fighter.class.statSPD} · DEF ${fighter.class.statDEF}</strong></div>` : "",
        showWeapon ? `<div class="fighter-detail"><span>Weapon</span><strong>${fighter.weapon.name}${showIllegal && fighter.illegal ? " !" : ""} · MIGHT ${fighter.weapon.might} · HIT ${fighter.weapon.hit} · CRT ${fighter.weapon.crit} · RANGE ${fighter.weapon.range} · WT ${fighter.weapon.weight}</strong></div>` : "",
        showSkills ? `<div class="fighter-detail"><span>Skills</span><strong>${(fighter.skills ?? []).filter(skill => showHiddenSkills || !["Mount", "MountMove", "Steal", "Anchor"].includes(skill)).join(" · ") || "None"}</strong></div>` : "",
        showRanks ? `<div class="fighter-detail"><span>Ranks</span><strong>${Object.entries(fighter.template.ranks ?? {}).map(([type, rank]) => `${type} ${rank}`).join(" · ") || "None"}</strong></div>` : "",
        showTile ? `<div class="fighter-detail"><span>Tile</span><strong>${fighter.tile?.name ?? "Open"}${showIllegal && fighter.illegalTile ? " !" : ""}${tileBonuses ? ` · ${tileBonuses}` : ""}${tileHealText ? ` · ${tileHealText}` : ""}</strong></div>` : "",
        showSeed ? `<div class="fighter-detail"><span>Seed</span><strong>${System.currentSeed ?? "Not set"}</strong></div>` : ""
    ].filter(Boolean).join("");
    const bonusSources = showBonusSources ? [
        ...(fighter.weapon.bonus ? Object.entries(fighter.weapon.bonus).map(([stat, amount]) =>
            `+${amount} ${stat.replace("stat", "")} ${fighter.weapon.name}`) : []),
        ...(fighter.mods ?? []).filter(mod => mod.source !== fighter.tile?.name).map(mod =>
            `${mod.amount > 0 ? "+" : ""}${mod.amount} ${mod.stat.replace("stat", "")} from ${mod.source}`)
    ] : [];

    card.innerHTML = `
        <p class="contestant">Contestant ${index + 1}</p>
        <h2>${fighter.name}${renderFighterStatuses(fighter)}</h2>
        <p class="fighter-meta">${fighter.class.name} · ${fighter.weapon.name}</p>
        ${finalStats}
        ${combatStats}
        ${renderNihilInfo(fighters)}
        ${bonusSources.length ? `<div class="fighter-bonus-sources"><span>Bonuses</span><strong>${bonusSources.join(" · ")}</strong></div>` : ""}
        ${detailGroups ? `<div class="fighter-details">${detailGroups}</div>` : ""}
        ${showTile ? "" : `<p class="terrain">Terrain: ${fighter.tile?.name ?? "Open"}</p>`}
    `;
}

function createMatchup() {
    battleToken += 1;
    selectedBet = null;
    fighters = [];
    setRNG(selectedRngMode, selectedRngMode === 2 ? manualSeed : undefined);
    updateRngSeedDisplay();
    updateSettingsSummary();

    const availableWeaponTypes = weapons
        .map(weapon => weapon.type)
        .filter(type => !excludedWeaponTypes.has(type));
    const availableWeaponRanks = ["*", "A", "B", "C", "D", "E"]
        .filter(rank => !excludedWeaponRanks.has(rank));
    const availableClassTypes = classes
        .map(classRow => classRow.type)
        .filter(type => !excludedClassTypes.has(type));
    const randomFilters = {
        weaponTypes: availableWeaponTypes,
        classTypes: availableClassTypes
    };
    const firstSpec = manualLineup[0] ?? {};
    const secondSpec = manualLineup[1] ?? {};
    const canonicalClassEnabled =
        document.querySelector("#use-canonical-classes")?.checked ?? useCanonicalClasses;
    useCanonicalClasses = canonicalClassEnabled;
    const classPool = (includeDismounted
        ? classes
        : classes.filter(classRow => !classRow.name.toLowerCase().includes("dismounted")))
        .filter(classRow =>
            randomFilters.classTypes.includes(classRow.type) &&
            !excludedClasses.has(classRow.name));
    let first = buildFighter({
        ...firstSpec,
        allowedWeaponTypes: firstSpec.weapon ? undefined : randomFilters.weaponTypes,
        allowedWeaponRanks: firstSpec.weapon ? undefined : availableWeaponRanks,
        allowedClassTypes: firstSpec.class ? undefined : randomFilters.classTypes,
        allowedClasses: firstSpec.class ? undefined : classPool,
        useCanonicalClass: canonicalClassEnabled && !firstSpec.class
    });
    let second = buildFighter({
        ...secondSpec,
        allowedWeaponTypes: secondSpec.weapon ? undefined : randomFilters.weaponTypes,
        allowedWeaponRanks: secondSpec.weapon ? undefined : availableWeaponRanks,
        allowedClassTypes: secondSpec.class ? undefined : randomFilters.classTypes,
        allowedClasses: secondSpec.class ? undefined : classPool,
        useCanonicalClass: canonicalClassEnabled && !secondSpec.class
    });
    while (!filters.allowMirrors && first.id === second.id) {
        second = buildFighter({
            ...secondSpec,
            allowedWeaponTypes: secondSpec.weapon ? undefined : randomFilters.weaponTypes,
            allowedWeaponRanks: secondSpec.weapon ? undefined : availableWeaponRanks,
            allowedClassTypes: secondSpec.class ? undefined : randomFilters.classTypes,
            allowedClasses: secondSpec.class ? undefined : classPool,
            useCanonicalClass: canonicalClassEnabled && !secondSpec.class
        });
    }
    fighters = [first, second];

    fighters.forEach((fighter, index) => renderFighter(fighterCards[index], fighter, index));
    healthNames.forEach((name, index) => {
        name.textContent = fighters[index].name;
    });
    updateHealth([fighters[0].statHP, fighters[1].statHP]);

    betPanel.hidden = false;
    battlePanel.hidden = true;
    resultPanel.hidden = true;
    combatLog.replaceChildren();
    betButtons.forEach(button => {
        button.disabled = false;
        button.classList.remove("selected");
    });
    document.querySelector("#bet-fighter-one-name").textContent = fighters[0].name;
    document.querySelector("#bet-fighter-two-name").textContent = fighters[1].name;
}

function updateHealth(values) {
    values.forEach((value, index) => {
        const percent = Math.max(0, Math.min(100, (value / fighters[index].statMAXHP) * 100));
        healthBars[index].style.width = `${percent}%`;
        healthBars[index].classList.toggle("low", percent <= 25);
        const statuses = [];
        if (fighters[index].poisoned) statuses.push("Poisoned");
        if (fighters[index].sleep) statuses.push("Sleep");
        if (fighters[index].berserk) statuses.push("Berserk");
        healthNames[index].textContent = `${fighters[index].name}${statuses.length ? ` [${statuses.join(", ")}]` : ""} — ${Math.max(0, value)} HP`;
    });
}

function addLog(text, type = "") {
    const line = document.createElement("p");
    line.textContent = text;
    if (type) line.className = type;
    combatLog.append(line);
    combatLog.scrollTop = combatLog.scrollHeight;
}

function renderFighterStatuses(fighter) {
    const statuses = [];
    if (fighter.poisoned) statuses.push("Poisoned");
    if (fighter.sleep) statuses.push("Sleep");
    if (fighter.berserk) statuses.push("Berserk");
    return statuses.length ? ` <span class="fighter-statuses">[${statuses.join(", ")}]</span>` : "";
}

function formatCombatEvent(event) {
    if (event.charge) {
        return `${event.actor}'s Charge activates for another combat round.`;
    }
    if (event.healed) {
        return `${event.actor} recovers ${event.healed} HP from ${event.healingSource}.`;
    }
    if (event.skipped) {
        return `${event.actor} is asleep and skips this turn, then wakes up.`;
    }
    if (event.statusDamage) {
        return `${event.actor} takes ${event.damage} ${event.statusDamage.toLowerCase()} damage at the start of the round.`;
    }
    const selfDamageText = event.selfDamage
        ? `${event.actor}'s Devil/Berserk weapon backfires, dealing ${event.selfDamage} damage to itself.`
        : "";
    const hitText = event.selfDamage
        ? ""
        : event.hit
            ? `${event.actor} hits ${event.target} for ${event.damage}.${event.critical ? " Critical hit!" : ""}`
            : `${event.actor} misses ${event.target}.`;
    const braveText = event.braveAttack ? " Brave follow-up." : "";
    const followUpText = event.followUp ? " Follow-up attack." : "";
    const halveAttackText = event.halveAttack
        ? " Loptyrian Fang halves incoming damage."
        : "";
    const skillText = event.skills?.length ? ` [${event.skills.join(", ")}]` : "";
    const wrathText = event.wrathCritical
        ? " Wrath forced this critical hit."
        : "";
    const berserkText = event.berserk ? " Berserk status is inflicted." : "";
    const sleepText = event.sleep ? " Sleep status is inflicted." : "";
    const helText = event.hel ? " Hel leaves the target at 1 HP." : "";
    const poisonText = event.poisoned ? " Poison is inflicted." : "";
    const baseText = `${hitText}${skillText}${braveText}${followUpText}${halveAttackText}`.trim();
    const skillRollText = getDebugOption("rngRolls") && event.skillRolls?.length
        ? ` ${event.skillRolls.join(" · ")}`
        : "";
    if (!getDebugOption("rngRolls")) return `${selfDamageText || baseText}${helText}${poisonText}${berserkText}${sleepText}${wrathText}`;
    const hitRollText = `RN: ${event.hitRollValue} / ${event.hitChance}`;
    const critRollText = event.hit
        ? ` Crit RN: ${event.critRollValue} / ${event.critChance}`
        : "";
    return `${selfDamageText || baseText}${helText}${poisonText}${berserkText}${sleepText}${wrathText} (${hitRollText}${critRollText})${skillRollText}`;
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function startBattle() {
    const token = battleToken;
    betButtons.forEach(button => button.disabled = true);
    betPanel.hidden = true;
    battlePanel.hidden = false;
    resultPanel.hidden = true;
    combatLog.replaceChildren();

    const events = [];
    duel(fighters[0], fighters[1], event => events.push(event));
    let hp = [fighters[0].statMAXHP, fighters[1].statMAXHP];

    for (let i = 0; i < events.length; i += 1) {
        if (token !== battleToken) return;

        const event = events[i];
        const attackerIndex = fighters.findIndex(fighter => fighter.name === event.actor);
        const defenderIndex = 1 - attackerIndex;
        hp[defenderIndex] = event.targetHP;
        updateHealth(hp);
        roundLabel.textContent = `Round ${Math.floor(i / 4) + 1}`;

        addLog(formatCombatEvent(event), event.hit
            ? (event.critical ? "critical" : "")
            : "miss");
        await sleep(650);
    }

    if (token !== battleToken) return;

    const winner = fighters.find(fighter => fighter.statHP > 0);
    const winnerIndex = fighters.indexOf(winner);
    const correct = selectedBet === winnerIndex;
    resultPanel.hidden = false;
    document.querySelector("#result-title").textContent = correct
        ? `You picked the winner: ${winner.name}!`
        : `${winner.name} won.`;
    document.querySelector("#result-detail").textContent = correct
        ? `You bet correctly!`
        : `Your contestant ${selectedBet + 1} lost. The winning contestant was ${winnerIndex + 1}.`;
}

betButtons.forEach((button, index) => {
    button.addEventListener("click", () => {
        selectedBet = index;
        betButtons.forEach((other, otherIndex) => {
            other.classList.toggle("selected", otherIndex === index);
        });
        startBattle();
    });
});

document.querySelector("#next-battle").addEventListener("click", createMatchup);
document.querySelector("#apply-lineup").addEventListener("click", applyManualLineup);
document.querySelector("#clear-lineup").addEventListener("click", clearManualLineup);
document.querySelector("#swap-lineup").addEventListener("click", swapManualLineup);

buildSettings();
populateDatalist("#unit-names", units);
populateDatalist("#class-names", classes);
populateDatalist("#weapon-names", weapons);
populateDatalist("#tile-names", tiles);
createMatchup();
