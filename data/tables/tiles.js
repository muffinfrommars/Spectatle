export const tiles = [
    { id:0, type: "All", name: "Plain"},
    { id:1, type: "All", name: "Cliff"},
    { id:2, type: "All", name: "Drawbridge"},
    { id:3, type: "All", name: "Sand"},
    { id:4, type: "All", name: "Forest", bonus: {statAvo: 10, statDEF: 1}},
    { id:5, type: "All", name: "Village", bonus: {statAvo: 10, statDEF: 1}},
    { id:6, type: "All", name: "Shop", bonus: {statAvo: 10, statDEF: 1}},
    { id:7, type: "All", name: "Wasteland", bonus: {statAvo: 5}},
    { id:8, type: "All", name: "Road", bonus: {statAvo: -10}},
    { id:9, type: "All", name: "Bridge", bonus: {statAvo: -10}},
    { id:10, type: "All", name: "Church", bonus: {statAvo: 20, statDEF: 1, healTile: true}},
    { id:11, type: "All", name: "Gate", bonus: {statAvo: 30, statDEF: 10, healTile: true}},
    { id:12, type: "All*", name: "Fort", bonus: {statAvo: 20, statDEF: 10, healTile: true}},

    { id:13, type: "Indoor", name: "Floor"},
    { id:14, type: "Indoor", name: "Throne", bonus: {statAvo: 30, statDEF: 10, healTile: true}},
    { id:15, type: "Indoor", name: "Pillar", bonus: {statAvo: 30, statDEF: 2}},
    { id:16, type: "Indoor", name: "Magic Floor", bonus: {statMAG: 10}},
    { id:17, type: "Indoor", name: "Magic Circle", bonus: { statAvo: 20, statMAG: 10}},

    { id:18, type: "Flier", name: "Peak", bonus: {statAvo: 40, statDEF: 5}},
    { id:19, type: "Flier", name: "Wall", bonus: {statAvo: 20, statDEF: 5}},
    { id:20, type: "Flier", name: "High Wall", bonus: {statAvo: 20, statDEF: 5}},
    { id:21, type: "Flier", name: "Fence", bonus: {statAvo: 20, statDEF: 5}},
    { id:22, type: "Flier", name: "Building", bonus: {statAvo: 20, statDEF: 5}},

    { id:23, type: "Water", name: "Sea", bonus: {statAvo: 20} },
    { id:24, type: "Water", name: "River", bonus: {statAvo: 20} },
    { id:25, type: "Water", name: "Lake", bonus: {statAvo: 20} },

    { id:26, type: "Mountain", name: "Mountain", bonus: {statAvo: 30, statDEF: 5}},
    { id:27, type: "Thicket", name: "Thicket", bonus: {statAvo: 40, statDEF: 5}}
];

// All = All classes
// All* = No Cav A
// Indoor = Infantry/Armored Only
// Water = Fliers, Pirates
// Mountain = Infantry, Fliers, Cav B
// Thicket = Fliers, Bandits

// Cav A = Cavalier, Lance, Bow, Axe, Sword, Troubadour, BowF
// Cav B = Knight Lord, Duke, Master, MasterF, Paladin, PaladinF,
//         Arch, ArchF, Mage, MageF, Great, Ranger