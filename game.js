console.log("hello");

const isFieldEmpty = (val) => val === null || val === undefined || val === "";

// 1. Helper: Weapon Triangle (±5 Hit only, no Might)
function getTriangleHitBonus(attackerWpn, defenderWpn) {
  const advantage = {
    sword: 'axe',
    axe: 'lance',
    lance: 'sword',
    light: 'dark',
    dark: 'anima', // Or Fire > Wind > Thunder > Fire
    fire: 'wind',
    wind: 'thunder',
    thunder: 'fire'
  };

  if (advantage[attackerWpn.type] === defenderWpn.type) return 5;
  if (advantage[defenderWpn.type] === attackerWpn.type) return -5;
  return 0;
}

// 2. Helper: 1-RN Roll with 1% - 99% Clamp
function rollHitFE5(rawHit) {
  const clampedHit = Math.min(99, Math.max(1, rawHit));
  const rn = Math.floor(Math.random() * 100);
  return rn < clampedHit;
}

// 3. Calculate FE5 Combat Stats
function getFE5CombatStats(attacker, defender, context = {}) {
  const {
    terrainDef = 0,
    terrainAvo = 0,
    atkSupport = 0,     // 10 or 20 from nearby support partners
    defSupport = 0,
    atkAuthority = 0,   // 3 * total ally Leadership stars
    defAuthority = 0,
    atkCharm = 0,       // +10 if ally with Charm is within 3 tiles
    defCharm = 0,
    isEffective = false // x3 Weapon Might (e.g., Bow vs Flier)
  } = context;

  // Attack Speed: Physical uses Build (bld); Magic ignores Build
  const atkBurden = attacker.weapon.isMagic 
    ? attacker.weapon.weight 
    : Math.max(0, attacker.weapon.weight - attacker.bld);
  const defBurden = defender.weapon.isMagic 
    ? defender.weapon.weight 
    : Math.max(0, defender.weapon.weight - defender.bld);

  const atkAS = attacker.spd - atkBurden;
  const defAS = defender.spd - defBurden;

  // Attack & Defense (Magic stat acts as both Mag and Res)
  const effectiveMight = attacker.weapon.might * (isEffective ? 3 : 1);
  const attackPower = attacker.weapon.isMagic 
    ? attacker.mag + effectiveMight 
    : attacker.str + effectiveMight;

  // Terrain Def applies to physical attacks; Magic uses defender.mag
  const defensePower = attacker.weapon.isMagic 
    ? defender.mag 
    : defender.def + terrainDef;

  // Hit Rate & Avoid
  const triHit = getTriangleHitBonus(attacker.weapon, defender.weapon);
  const baseHit = attacker.weapon.hit + (attacker.skl * 2) + attacker.lck 
                  + triHit + atkSupport + atkAuthority + atkCharm;
  
  const avoid = (defAS * 2) + defender.lck + terrainAvo 
                + defSupport + defAuthority + defCharm;

  const finalHit = Math.min(99, Math.max(1, baseHit - avoid));

  // Critical Rate (Initial vs Follow-Up)
  const rawCrit = attacker.weapon.crit + attacker.skl + atkSupport;
  const critAvoid = Math.floor(defender.lck / 2) + defSupport;
  const netCrit = Math.max(0, rawCrit - critAvoid);

  // First hit caps at 25%; Follow-up multiplies by FCM (0 to 5) with no 25% cap
  const initialCrit = Math.min(25, netCrit);
  const followUpCrit = Math.min(100, netCrit * (attacker.fcm ?? 1));

  return {
    attackPower,
    defensePower,
    hit: finalHit,
    initialCrit,
    followUpCrit,
    canDouble: atkAS - defAS >= 4
  };
}

// 4. Execute a Single Strike (FE5 Crit = Attack * 2 - Defense)
function executeFE5Strike(striker, target, stats, isFollowUp, log) {
  if (striker.hp <= 0 || target.hp <= 0) return;

  if (rollHitFE5(stats.hit)) {
    const critChance = isFollowUp ? stats.followUpCrit : stats.initialCrit;
    const isCrit = Math.floor(Math.random() * 100) < critChance;

    // Thracia doubles Attack Power BEFORE subtracting Defense
    const totalAttack = isCrit ? stats.attackPower * 2 : stats.attackPower;
    const damage = Math.max(0, totalAttack - stats.defensePower);

    target.hp = Math.max(0, target.hp - damage);
    log.push(
      `${striker.name} hits ${target.name} for ${damage} dmg${isCrit ? ' (CRITICAL!)' : ''}. (${target.name} HP: ${target.hp})`
    );
  } else {
    log.push(`${striker.name} misses ${target.name}! (${stats.hit}% hit)`);
  }
}

// 5. Full Combat Round Resolver
function resolveFE5Battle(attacker, defender, canCounter = true, atkContext = {}, defContext = {}) {
  const log = [];
  const atkStats = getFE5CombatStats(attacker, defender, atkContext);
  const defStats = getFE5CombatStats(defender, attacker, defContext);

  // 1. Initial Strike
  executeFE5Strike(attacker, defender, atkStats, false, log);

  // 2. Counter-Attack
  if (defender.hp > 0 && canCounter) {
    executeFE5Strike(defender, attacker, defStats, false, log);
  }

  // 3. Follow-Up (Pursuit) Strike using FCM
  if (attacker.hp > 0 && defender.hp > 0 && atkStats.canDouble) {
    executeFE5Strike(attacker, defender, atkStats, true, log);
  } else if (defender.hp > 0 && attacker.hp > 0 && canCounter && defStats.canDouble) {
    executeFE5Strike(defender, attacker, defStats, true, log);
  }

  return log;
}

const fergus = {
  name: 'Fergus',
  hp: 26, str: 8, mag: 1, skl: 8, spd: 10, lck: 6, def: 6, bld: 8,
  fcm: 5, // 5x crit multiplier on follow-up attacks
  weapon: { name: 'Rapier', type: 'sword', might: 5, hit: 95, crit: 10, weight: 3, isMagic: false }
};

const armorKnight = {
  name: 'Armor Knight',
  hp: 28, str: 10, mag: 0, skl: 4, spd: 2, lck: 1, def: 13, bld: 14,
  fcm: 1,
  weapon: { name: 'Iron Lance', type: 'lance', might: 8, hit: 75, crit: 0, weight: 12, isMagic: false }
};

// Against 13 Def, Fergus deals 0 normal damage (13 Atk - 13 Def), 
// but a Critical doubles Atk to 26, dealing 13 damage (26 - 13)!
console.log(resolveFE5Battle(fergus, armorKnight, true, { isEffective: false }));

