
// range: 1 = melee, 2 = ranged, 3 = 1-2 physical,
// 4 = 1-2 magic, 5 = 1-2 dynamic (physical at 1, magic at 2). 0 is unused.
export const weapons = [
    { id: 0, name: "Short Sword", type: "Sword", rank: "E", health: 40, range: 1, weight: 8, might: 6, hit: 75, crit: 0, brave: false, skills: [], eff: [] },
    { id: 1, name: "Iron Sword", type: "Sword", rank: "E", health: 40, range: 1, weight: 6, might: 6, hit: 70, crit: 0, brave: false, skills: [], eff: [] },
    { id: 2, name: "Poison Sword", type: "Sword", rank: "E", health: 40, range: 1, weight: 6, might: 3, hit: 60, crit: 0, brave: false, skills: ["Poison"], eff: [] },
    { id: 3, name: "Slim Sword", type: "Sword", rank: "E", health: 30, range: 1, weight: 2, might: 3, hit: 100, crit: 5, brave: false, skills: [], eff: [] },
    { id: 4, name: "Elite Sword", type: "Sword", rank: "E", health: 40, range: 1, weight: 9, might: 9, hit: 65, crit: 0, brave: false, skills: ["Paragon"], bonus: { statDEF: 5 }, eff: [] },
    { id: 5, name: "Long Sword", type: "Sword", rank: "D", health: 30, range: 1, weight: 12, might: 10, hit: 65, crit: 0, brave: false, skills: [], eff: [] },
    { id: 6, name: "Steel Sword", type: "Sword", rank: "D", health: 30, range: 1, weight: 11, might: 9, hit: 65, crit: 0, brave: false, skills: [], eff: [] },
    { id: 7, name: "Iron Blade", type: "Sword", rank: "C", health: 30, range: 1, weight: 15, might: 12, hit: 55, crit: 0, brave: false, skills: [], eff: [] },
    { id: 8, name: "Rapier", type: "Sword", rank: "C", health: 20, range: 1, weight: 3, might: 4, hit: 90, crit: 10, brave: false, skills: [], eff: ["Armored", "Horseback"] },
    { id: 9, name: "Killing Edge", type: "Sword", rank: "C", health: 30, range: 1, weight: 7, might: 9, hit: 80, crit: 30, brave: false, skills: [], eff: [] },
    { id: 10, name: "King Sword", type: "Sword", rank: "C", health: 60, range: 1, weight: 10, might: 13, hit: 70, crit: 20, brave: true, skills: ["Charm"], eff: [] },
    { id: 11, name: "Great Sword", type: "Sword", rank: "B", health: 20, range: 1, weight: 16, might: 15, hit: 55, crit: 0, brave: false, skills: [], eff: [] },
    { id: 12, name: "Silver Sword", type: "Sword", rank: "B", health: 20, range: 1, weight: 8, might: 14, hit: 75, crit: 0, brave: false, skills: [], eff: [] },
    { id: 13, name: "Armorslayer", type: "Sword", rank: "B", health: 30, range: 1, weight: 12, might: 10, hit: 60, crit: 0, brave: false, skills: [], eff: ["Armored"] },
    { id: 14, name: "Brave Sword", type: "Sword", rank: "B", health: 60, range: 1, weight: 14, might: 15, hit: 75, crit: 0, brave: true, skills: [], eff: [] },
    { id: 15, name: "Flame Sword", type: "Sword", rank: "B", health: 40, range: 5, weight: 9, might: 9, hit: 70, crit: 0, brave: false, skills: [], bonus: { statMAG: 5 }, eff: [] }, // Magical fire
    { id: 16, name: "Levin Sword", type: "Sword", rank: "B", health: 40, range: 5, weight: 9, might: 9, hit: 70, crit: 0, brave: false, skills: [], bonus: { statSKL: 5 }, eff: [] }, // Magical thunder
    { id: 17, name: "Wind Sword", type: "Sword", rank: "B", health: 40, range: 5, weight: 9, might: 9, hit: 70, crit: 0, brave: false, skills: [], bonus: { statSPD: 5 }, eff: [] }, // Magical wind (no bonus vs. fliers)
    { id: 18, name: "Meisterschwert", type: "Sword", rank: "A", health: 20, range: 1, weight: 15, might: 14, hit: 60, crit: 10, brave: true, skills: [], eff: [] },
    { id: 19, name: "Sleep Sword", type: "Sword", rank: "A", health: 10, range: 1, weight: 20, might: 8, hit: 55, crit: 0, brave: false, skills: ["Sleep"], eff: [] },
    { id: 20, name: "Berserk Sword", type: "Sword", rank: "A", health: 10, range: 1, weight: 20, might: 8, hit: 55, crit: 0, brave: false, skills: [], eff: [] }, // Inflicts Berserk upon contact.
    { id: 21, name: "Light Brand", type: "Sword", rank: "*", health: 60, range: 5, weight: 10, might: 12, hit: 80, crit: 0, brave: false, skills: [], bonus: { statLCK: 10 }, exclusive: ["Leif"], eff: [] }, // Magical light
    { id: 22, name: "Earth Sword", type: "Sword", rank: "*", health: 60, range: 5, weight: 9, might: 12, hit: 80, crit: 0, brave: false, skills: ["Nosferatu"], exclusive: ["Nanna"], eff: [] }, // Magical light
    { id: 23, name: "Shadow Sword", type: "Sword", rank: "*", health: 60, range: 1, weight: 6, might: 11, hit: 70, crit: 20, brave: true, skills: ["Nihil"], exclusive: ["Mareeta"], eff: [] },
    { id: 24, name: "Mareeta's Sword", type: "Sword", rank: "*", health: 60, range: 1, weight: 6, might: 11, hit: 70, crit: 20, brave: true, skills: ["Nihil"], exclusive: ["Mareeta"], eff: [] },
    { id: 25, name: "Beowulf's Blade", type: "Sword", rank: "*", health: 60, range: 1, weight: 13, might: 16, hit: 70, crit: 30, brave: false, skills: ["Vantage", "Wrath"], exclusive: ["Diarmuid", "Fergus"], eff: [] },
    { id: 26, name: "Blessed Sword", type: "Sword", rank: "*", health: 60, range: 1, weight: 11, might: 17, hit: 65, crit: 20, brave: true, skills: ["Miracle"], bonus: { statMAG: 10 }, exclusive: ["Olwen", "Reinhardt"], eff: ["Horseback"] },
    { id: 27, name: "Bragi Sword", type: "Sword", rank: "*", health: 60, range: 1, weight: 12, might: 15, hit: 70, crit: 0, brave: false, skills: ["Miracle", "NegateLoptyr"], exclusive: ["Leif", "Nanna", "Diarmuid", "Fergus"], eff: ["Armored"] },
    { id: 28, name: "Loptyr Sword", type: "Sword", rank: "*", health: 60, range: 1, weight: 20, might: 15, hit: 70, crit: 0, brave: false, skills: ["HalveAttack"], exclusive: ["Raydrik", "Mus"], bonus: { statMAG: 20 }, eff: [] },
    { id: 29, name: "Broken Sword", type: "Sword", rank: "E", health: null, range: 1, weight: 20, might: 0, hit: 0, crit: 0, brave: false, skills: [], eff: [] },
];