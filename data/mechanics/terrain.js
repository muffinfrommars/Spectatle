import { addMod } from "./modifiers.js";

export const tileFilters = { enabled: false, allowIllegal: false, excluded: [] };

export function setTileFilter(name, value) {
    tileFilters[name] = value;
}

const cavA = ["Cavalier", "Lance Knight", "Bow Knight", "Axe Knight", "Sword Knight", "Troubadour", "Bow Knight F"];
const cavB = ["Knight Lord", "Duke Knight", "Master Knight", "Master Knight F", "Paladin", "Paladin F",
    "Arch Knight", "Arch Knight F", "Mage Knight", "Mage Knight F", "Great Knight", "Ranger"];

const tileRules = {
    "All": c => true,
    "All*": c => !cavA.includes(c.name),
    "Indoor": c => c.type === "Infantry" || c.type === "Armored",
    "Flying": c => c.type === "Flying",
    "Water": c => c.type === "Flying" || c.name === "Pirate",
    "Mountain": c => c.type === "Infantry" || c.type === "Flying" || cavB.includes(c.name),
    "Thicket": c => c.type === "Flying" || c.name.startsWith("Brigand"),
};

export function canStand(fighter, tile) {
    return tileRules[tile.type](fighter.class);
}

export function applyTile(fighter) {
    const bonus = fighter.tile?.bonus;
    if (!bonus) return;
    for (const stat in bonus) {
        if (typeof bonus[stat] !== "number") continue;      // skips healTile: true
        addMod(fighter, stat, bonus[stat], fighter.tile.name);
        if (stat === "statMAG" && fighter.usesMag) {
            addMod(fighter, "statATK", bonus[stat], fighter.tile.name);
        }
    }
}