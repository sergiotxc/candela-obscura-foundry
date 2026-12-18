// Pruebas de la lógica de dados contra los ejemplos del Core Rulebook. Ejecutar: node tools/test-logic.mjs
import assert from "node:assert/strict";
import * as L from "../module/dice/logic.mjs";

// Reserva: puntuación + impulso + ayuda, regla del seis (p. 11)
assert.deepEqual(L.buildPool({ rating: 2, gilded: true, drive: 1 }), { total: 3, standard: 2, gilded: 1, zeroMode: false, requested: 3, capped: false });
assert.equal(L.buildPool({ rating: 3, drive: 3, bonus: 2 }).total, 6);
assert.equal(L.buildPool({ rating: 3, drive: 3, bonus: 2 }).capped, true);
// Puntuación 0 sin dados: 2 dados, el peor (p. 11); con acción dorada uno es dorado
assert.deepEqual(L.buildPool({ rating: 0, gilded: true }), { total: 2, standard: 1, gilded: 1, zeroMode: true, requested: 0, capped: false });
// Puntuación 0 pero con 1 de impulso: tirada normal de 1 dado
assert.equal(L.buildPool({ rating: 0, drive: 1 }).zeroMode, false);
// Impulso que vale +2d
assert.equal(L.driveDice(2, "first"), 3);
assert.equal(L.driveDice(2, "all"), 4);

// Resultados (p. 10)
assert.equal(L.evaluate({ standard: [1, 3, 3] }).outcome, "fail");
assert.equal(L.evaluate({ standard: [2, 5] }).outcome, "mixed");
assert.equal(L.evaluate({ standard: [6, 2] }).outcome, "full");
assert.equal(L.evaluate({ standard: [6, 6, 1] }).outcome, "crit");
// Ejemplo p. 12: dorado 5 y normal 6 -> se puede elegir el 5 (parcial) para recuperar impulso
let ev = L.evaluate({ standard: [6], gilded: [5] });
assert.equal(ev.value, 6); assert.deepEqual(ev.gildedOptions, [5]); assert.equal(ev.gildedFree, false);
assert.deepEqual(L.chooseGilded(ev, 5), { value: 5, outcome: "mixed", recover: true });
// Dorado igual al mejor: gratis
ev = L.evaluate({ standard: [2], gilded: [6] });
assert.equal(ev.gildedFree, true);
// Tirada de puntuación 0: se toma el peor y no hay crítico; el dorado recupera si es el peor
ev = L.evaluate({ standard: [6], gilded: [6], zeroMode: true });
assert.equal(ev.outcome, "full"); assert.equal(ev.crit, false); assert.equal(ev.zeroRecover, true);
ev = L.evaluate({ standard: [2], gilded: [5], zeroMode: true });
assert.equal(ev.value, 2); assert.equal(ev.zeroRecover, false);

// Resistencia (p. 13): solo los dados de la acción
assert.equal(L.resistancePool({ rating: 2, gilded: true }).total, 2);
assert.equal(L.resistancePool({ rating: 0 }).zeroMode, true);

// Marcas (p. 14): 3 marcas + 2 -> cicatriz y arrastra 1
assert.deepEqual(L.applyMarks(3, 2), { value: 1, scars: 1 });
assert.deepEqual(L.applyMarks(2, 1), { value: 3, scars: 0 });
assert.deepEqual(L.applyMarks(3, 1), { value: 0, scars: 1 });

// Cuentas atrás (p. 166)
assert.equal(L.countdownStep("completion", "crit"), 3);
assert.equal(L.countdownStep("completion", "mixed"), 1);
assert.equal(L.countdownStep("consequence", "fail"), 2);
assert.equal(L.countdownStep("consequence", "full"), 0);

// Iluminación (p. 55): ejemplo del libro 3 preguntas + todas las claves = 7
assert.equal(L.tallyIllumination({ questions: 3, keys: "all" }), 7);
assert.equal(L.tallyIllumination({ questions: 1, keys: "some", extra: 1 }), 4);
assert.deepEqual(L.advanceIllumination(0, 7), { value: 7, advances: 0, milestones: [7] });
assert.deepEqual(L.advanceIllumination(20, 7), { value: 3, advances: 1, milestones: [21] });
console.log("OK: todas las pruebas de lógica pasan");
