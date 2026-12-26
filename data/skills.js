// lvl%
function procPavise(attacker) {
    return hitroll100(attacker.statLVL);
}

// if defending
function procWrath(attacker) {
    if (attacker.initiate === false) {
        return true;
    }
    return false;
}

// if defending - identical to procWrath but in fe5 the skills dont stack, so maybe diff check for now
function procVantage(attacker) {
    if(attacker.initiate === false) {
        return true;
    }
    return false;
}

// AS %
function procAdept(attacker) {
    return hitroll100(attacker.statAS);
}

// Luck*3%
function procMiracle(attacker) {
    let proccalcMiracle = (attacker.statLCK * 3);
    	return hitroll100(proccalcMiracle);
}

// if attacker AS & current HP > defenders
function procCharge(attacker, defender) {
    return (attacker.statAS > defender.statAS) && (attacker.statHP > defender.statHP)
}

// Luna/Sol/Astra have skill % proc rates
function procLunaSolAstra(attacker) {
    return hitroll100(attacker.statSKL)
}

const nihilList = [
    "Adept", 
    "Charm", 
    "Miracle", 
    "Vantage", 
    "Charge",
    "Pavise", 
    "Wrath", 
    "Astra", 
    "Luna", 
    "Sol"
];

function procNihil(attacker, defender) {

}

export { 
    procAdept, procCharge, procLunaSolAstra , procMiracle,
    procNihil, procPavise, procVantage, procWrath
}