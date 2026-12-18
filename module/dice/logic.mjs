/**
 * Lógica pura de la tirada de acción (sin dependencias de Foundry, para poder probarla).
 * Reglas: Core Rulebook p. 8-13 y 198.
 */

export const MAX_DICE = 6;

/**
 * Dados que aportan los puntos de impulso gastados.
 * @param {number} spent   Puntos gastados.
 * @param {"normal"|"first"|"all"} worth  normal: +1d cada uno; first: el primero vale +2d; all: todos valen +2d.
 */
export function driveDice(spent, worth = "normal") {
  spent = Math.max(0, Math.trunc(spent) || 0);
  if (!spent) return 0;
  if (worth === "first") return spent + 1;
  if (worth === "all") return spent * 2;
  return spent;
}

/**
 * Construye la reserva de dados.
 * @param {object} o
 * @param {number} o.rating         Puntuación de la acción (0-3).
 * @param {boolean} o.gilded        ¿La acción está dorada?
 * @param {number} [o.drive]        Dados obtenidos por gastar impulso.
 * @param {number} [o.bonus]        Dados normales extra (ayuda, habilidades, equipo, entrenamiento).
 * @param {number} [o.bonusGilded]  Dados extra que ya llegan dorados (+1d dorado).
 * @param {number} [o.gild]         Dados de la reserva que pasan a ser dorados («dora un dado adicional»).
 * @returns {{total:number, standard:number, gilded:number, zeroMode:boolean, requested:number, capped:boolean}}
 */
export function buildPool({ rating = 0, gilded = false, drive = 0, bonus = 0, bonusGilded = 0, gild = 0 } = {}) {
  const n = v => Math.max(0, Math.trunc(v) || 0);
  rating = n(rating); drive = n(drive); bonus = n(bonus); bonusGilded = n(bonusGilded); gild = n(gild);
  const requested = rating + drive + bonus + bonusGilded;
  const wantGilded = (gilded ? 1 : 0) + gild + bonusGilded;

  // Puntuación cero sin dados añadidos: dos dados y se toma el peor (p. 11).
  if (requested === 0) {
    const g = Math.min(2, wantGilded);
    return { total: 2, standard: 2 - g, gilded: g, zeroMode: true, requested, capped: false };
  }
  // Regla del seis (p. 11).
  const total = Math.min(MAX_DICE, requested);
  const g = Math.min(total, wantGilded);
  return { total, standard: total - g, gilded: g, zeroMode: false, requested, capped: requested > MAX_DICE };
}

/** Categoría de resultado de un valor de dado (p. 10). */
export function tier(value) {
  if (value >= 6) return "full";
  if (value >= 4) return "mixed";
  return "fail";
}

/**
 * Evalúa una tirada.
 * @param {object} o
 * @param {number[]} o.standard  Resultados de los dados normales.
 * @param {number[]} o.gilded    Resultados de los dados dorados.
 * @param {boolean} o.zeroMode   Tirada de puntuación cero (se toma el peor, sin crítico).
 * @returns {{value:number, outcome:string, crit:boolean, gildedFree:boolean, gildedOptions:number[], zeroRecover:boolean}}
 *   - gildedFree: hay un dado dorado con el mismo valor que el resultado; elegirlo no empeora nada.
 *   - gildedOptions: valores dorados inferiores al resultado que se pueden elegir a cambio de recuperar impulso.
 *   - zeroRecover: en tirada de puntuación cero, el dorado es el peor dado y se recupera impulso (p. 11).
 */
export function evaluate({ standard = [], gilded = [], zeroMode = false } = {}) {
  const all = [...standard, ...gilded];
  if (!all.length) throw new Error("Tirada sin dados");
  if (zeroMode) {
    const value = Math.min(...all);
    return {
      value, outcome: tier(value), crit: false, gildedFree: false, gildedOptions: [],
      zeroRecover: gilded.some(g => g === value)
    };
  }
  const value = Math.max(...all);
  const crit = all.filter(d => d === 6).length >= 2;
  const distinct = [...new Set(gilded)].sort((a, b) => b - a);
  return {
    value,
    outcome: crit ? "crit" : tier(value),
    crit,
    gildedFree: distinct.includes(value),
    gildedOptions: distinct.filter(g => g < value),
    zeroRecover: false
  };
}

/**
 * Resultado final si se elige un dado dorado de valor `value`.
 * Elegir un dorado que iguala el mejor dado conserva el crítico; uno inferior no puede ser crítico.
 */
export function chooseGilded(evaluation, value) {
  if (value === evaluation.value) return { value, outcome: evaluation.outcome, recover: true };
  return { value, outcome: tier(value), recover: true };
}

/**
 * Reserva para una tirada de resistencia (p. 13): solo los dados de la puntuación de la acción.
 * Si la acción está dorada, sigue llevando un dado dorado; con puntuación 0, dos dados y el peor.
 */
export function resistancePool({ rating = 0, gilded = false } = {}) {
  return buildPool({ rating, gilded });
}

/** Reducción de una cuenta atrás según el tipo y el resultado (p. 166). */
export function countdownStep(type, outcome) {
  const table = {
    completion: { crit: 3, full: 2, mixed: 1, fail: 0 },
    consequence: { crit: 0, full: 0, mixed: 1, fail: 2 }
  };
  return table[type]?.[outcome] ?? 0;
}

/**
 * Aplica marcas a una categoría (p. 14 y 198).
 * Con 3 marcas, la siguiente se convierte en cicatriz: se borran las marcas de la categoría
 * y las que sobren más allá de la cuarta se arrastran.
 * @returns {{value:number, scars:number}}
 */
export function applyMarks(current, incoming, max = 3) {
  let value = Math.max(0, current);
  let scars = 0;
  let left = Math.max(0, incoming);
  while (left > 0) {
    const room = max - value;
    if (left <= room) { value += left; left = 0; }
    else { left -= room + 1; value = 0; scars += 1; }
  }
  return { value, scars };
}

/** Iluminación ganada al cerrar un encargo (p. 55). */
export function tallyIllumination({ questions = 0, keys = "none", extra = 0 } = {}) {
  const k = keys === "all" ? 4 : keys === "some" ? 2 : 0;
  return Math.max(0, questions) + k + Math.max(0, extra);
}

/**
 * Avanza el registro de Iluminación.
 * @returns {{value:number, advances:number, milestones:number[]}}
 */
export function advanceIllumination(current, gained, max = 24, milestones = [7, 14, 21]) {
  let value = current;
  let advances = 0;
  const hit = [];
  let left = gained;
  while (left > 0) {
    const step = Math.min(left, max - value);
    for (const m of milestones) if (value < m && value + step >= m) hit.push(m);
    value += step; left -= step;
    if (value >= max) { advances += 1; value = 0; }
  }
  return { value, advances, milestones: hit };
}
