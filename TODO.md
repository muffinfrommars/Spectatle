Spectatle TODO:

- Create and poopulate list of units
- Create and populate list of weapons
- Create and populate list of skills

Daily-style mechanics:
    Daily Seed
    Betting / Predicting Victor
    Rewards
    Stat Tracking

Weapons:
    Weapon Type / Unit Effectiveness
    Targeting Atk or Mag
    Might, Weight, Rank
    Bonus Stats / Skills

Stats:
    Implement Authority
    Implement Brave
    Implement Supports (?)

Skills Psuedocode:

unused skills: steal, paragon, dance, bargain
unique combat skills: charm, nihil, renewal

// lvl%
function procPavise(attacker) {
    if(hitroll100(attacker.statLVL)) {
        return true;
    }
    return false;
}

// if defending
function procWrath(attacker) {
    if(attacker.initiate === false) {
        return true;
    }
    return false;
}

// if defending - identical to procWrath but in fe5 the skills dont stack
function procVantage(attacker {
    if(attacker.initiate === false) {
        return true;
    }
    return false;
})

// AS %
function procAdept(attacker) {
    if(hitroll100(attacker.statAS)) {
        return true;
    }
    return false;
}

// Luck*3%
function procMiracle(attacker) {
    let proccalcMiracle = (attacker.statLCK * 3);
    if(hitroll100(proccalcMiracle)) {
        return true;
    }
    return false;
}

// if attacker AS & current HP > defenders
function procCharge(attacker, defender) {
    if ((attacker.statAS > defender.statAS) && (attacker.statHP > defender.statHP)) {
        return true;
    }
    return false;
}

// Luna/Sol/Astra have skill % proc rates
function procLunaSolAstra(attacker) {
    if(hitroll100(attacker.statSKL)) {
        return true;
    }
    return false;
}

Idea: Allies in the crowd witnessing the battle can provide bonuses such as support or Charm

Charm: Allies gain +10 Hit/Avo
Authority: Allies/Self gain +3 Hit/Avo per star
FCC: First hit crit cap: 20, followup is 20 * FCC (0-5)
Renewal: 5 + (0-5) % of max HP restored

Terrain:

All, No bonuses:
Plain, Cliff, Drawbridge, Sand, Floor

All:
Forest: +20 Avo, +2 Def
Wasteland: +5 Avo
Village/Shop: +10 Avo, +1 Def
Fort: +20 Avo, +10 Def, Heal (NO CAV A)
Road/Bridge: -10 Avo
Church: +20 Avo, +1 Def, Heal
Gate: +30 Avo, +10 Def, Heal

Inf, Cav B, Fliers, Bandits:
Mountain +30 Avo, +5 Def

Fliers & Bandits:
Thicket: +40 Avo, +5 Def

Fliers & Pirates:
Sea/River/Lake: +20 Avo

Flier Only:
Peak: +40 Avo, +5 Def (Flier only)
Wall/Fence/High Wall/Building: +20 Avo, +5 Def

Indoor Only:
Throne: +30 Avo, +10 Def, Heal
Mag Floor: +10 Mag
Pillar: +20 Abo, +2 Def
Mag Circle: +20 Avo, +10 Mag