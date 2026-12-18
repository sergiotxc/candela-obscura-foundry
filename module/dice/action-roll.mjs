import { CANDELA, SYSTEM_ID } from "../config.mjs";
import { buildPool, driveDice, evaluate, chooseGilded, resistancePool, tier } from "./logic.mjs";
import { render, formData, resolveCharacter, esc, postCard } from "../helpers/chat.mjs";
import { requestUpdate } from "../helpers/socket.mjs";

const { DialogV2 } = foundry.applications.api;
const loc = key => game.i18n.localize(key);

/* -------------------------------------------- */
/*  Diálogo de tirada                           */
/* -------------------------------------------- */

/**
 * Abre el diálogo de tirada de acción de un investigador y resuelve la tirada.
 * Si se indica una acción (al pulsarla en la ficha o desde su macro), el diálogo la muestra fija y no se puede
 * cambiar. Sin acción (macro genérica), el diálogo deja elegirla.
 * @param {string|null} [actionId]     Acción que se tira.
 * @param {object} [options]
 * @param {Actor}  [options.actor]     Investigador; si falta se usa el seleccionado o el asignado.
 */
export async function rollAction(actionId = null, { actor = null } = {}) {
  actor = resolveCharacter(actor);
  if (!actor) return null;
  const fixed = actionId in CANDELA.actions;
  if (!fixed) actionId = "move";
  const sys = actor.system;
  const circle = actor.circle;
  const stamina = circle?.hasAbility("Stamina Training") ? circle.system.staminaDice : 0;
  const actionDrive = CANDELA.actions[actionId].drive;

  const actions = Object.entries(CANDELA.actions).map(([id, a]) => ({
    id, label: loc(a.label), drive: a.drive, driveLabel: loc(CANDELA.drives[a.drive].label),
    rating: sys.actions[id].value, gilded: sys.actions[id].gilded, selected: id === actionId
  }));
  const context = {
    fixed,
    action: actions.find(a => a.selected),
    actions,
    drives: Object.entries(CANDELA.drives).map(([id, d]) => ({
      id, label: loc(d.label), value: sys.drives[id].value, max: sys.drives[id].max, selected: id === actionDrive
    })),
    trainDice: sys.trainDice,
    stamina,
    abilities: actor.items.filter(i => i.type === "ability").map(i => ({ name: i.name, tip: stripHTML(i.system.description) })),
    circleAbilities: circle?.items.filter(i => i.type === "ability").map(i => ({ name: i.name, tip: stripHTML(i.system.description) })) ?? [],
    gear: actor.items.filter(i => i.type === "gear" && i.system.marked).map(i => ({ name: i.name, tip: i.system.effect }))
  };
  const content = await render("apps/roll-dialog.hbs", context);

  const title = fixed
    ? game.i18n.localize("CANDELA.Roll.DialogTitleAction", { name: actor.name, action: context.action.label })
    : game.i18n.localize("CANDELA.Roll.DialogTitle", { name: actor.name });
  const data = await DialogV2.wait({
    classes: ["candela-obscura", "candela-dialog", "roll-dialog"],
    window: { title, icon: "fa-solid fa-dice-d6", resizable: true },
    position: { width: 520 },
    content,
    rejectClose: false,
    render: (event, dialog) => activateRollDialog(dialog?.element ?? dialog, actor),
    buttons: [
      { action: "roll", label: loc("CANDELA.Roll.Roll"), icon: "fa-solid fa-dice-d6", default: true, callback: (event, button) => formData(button.form) },
      { action: "cancel", label: loc("CANDELA.Cancel"), icon: "fa-solid fa-xmark", callback: () => null }
    ]
  });
  if (!data || data === "cancel") return null;
  return executeRoll(actor, data);
}

/** Texto plano para tooltips. */
function stripHTML(html) {
  const div = document.createElement("div");
  div.innerHTML = html ?? "";
  return div.textContent.trim();
}

/** Lee los valores del formulario del diálogo y calcula la reserva. */
function readPool(form, actor) {
  const d = formData(form);
  const action = CANDELA.actions[d.action] ? d.action : "move";
  const a = actor.system.actions[action];
  const num = v => Math.max(0, Math.trunc(Number(v)) || 0);
  const spent = num(d.driveSpent);
  const pool = buildPool({
    rating: a.value,
    gilded: a.gilded,
    drive: driveDice(spent, d.driveWorth),
    bonus: num(d.assist) + num(d.bonus) + num(d.train),
    bonusGilded: num(d.bonusGilded) + num(d.stamina),
    gild: num(d.gild)
  });
  return { d, action, a, spent, pool };
}

/** Comportamiento dinámico del diálogo: resumen de la reserva y avisos. */
function activateRollDialog(root, actor) {
  const form = root.querySelector("form");
  if (!form) return;
  const summary = form.querySelector("[data-pool-summary]");
  const driveSelect = form.querySelector('[name="driveKey"]');
  const actionSelect = form.querySelector('[name="action"]');
  let driveTouched = false;
  driveSelect?.addEventListener("change", () => { driveTouched = true; });

  const refresh = () => {
    if (!driveTouched && driveSelect) driveSelect.value = CANDELA.actions[actionSelect.value]?.drive ?? driveSelect.value;
    const { d, pool, spent } = readPool(form, actor);
    const available = actor.system.drives[d.driveKey]?.value ?? 0;
    const lines = [];
    if (pool.zeroMode) lines.push(`<strong>${loc("CANDELA.Roll.ZeroMode")}</strong>`);
    else lines.push(game.i18n.localize("CANDELA.Roll.PoolSummary", { total: pool.total, gilded: pool.gilded }));
    if (pool.capped) lines.push(`<span class="warn">${game.i18n.localize("CANDELA.Roll.Capped", { requested: pool.requested })}</span>`);
    if (spent > available) lines.push(`<span class="warn">${game.i18n.localize("CANDELA.Roll.NotEnoughDrive", { available })}</span>`);
    summary.innerHTML = lines.join("<br>");
  };
  form.addEventListener("input", refresh);
  form.addEventListener("change", refresh);
  refresh();
}

/** Gasta los recursos declarados y lanza los dados. */
async function executeRoll(actor, data) {
  const num = v => Math.max(0, Math.trunc(Number(v)) || 0);
  const action = CANDELA.actions[data.action] ? data.action : "move";
  const a = actor.system.actions[action];
  const driveKey = CANDELA.drives[data.driveKey] ? data.driveKey : CANDELA.actions[action].drive;
  const spent = num(data.driveSpent);
  const train = Math.min(num(data.train), actor.system.trainDice);
  const circle = actor.circle;
  const stamina = circle?.hasAbility("Stamina Training") ? Math.min(num(data.stamina), circle.system.staminaDice) : 0;

  if (spent > actor.system.drives[driveKey].value) {
    ui.notifications.warn(game.i18n.localize("CANDELA.Roll.NotEnoughDrive", { available: actor.system.drives[driveKey].value }));
    return null;
  }

  const pool = buildPool({
    rating: a.value,
    gilded: a.gilded,
    drive: driveDice(spent, data.driveWorth),
    bonus: num(data.assist) + num(data.bonus) + train,
    bonusGilded: num(data.bonusGilded) + stamina,
    gild: num(data.gild)
  });

  // Gasto de recursos.
  const update = {};
  if (spent) update[`system.drives.${driveKey}.value`] = actor.system.drives[driveKey].value - spent;
  if (train) update["system.trainDice"] = actor.system.trainDice - train;
  if (!foundry.utils.isEmpty(update)) await actor.update(update);
  if (stamina) await requestUpdate(circle, { "system.staminaDice": circle.system.staminaDice - stamina });

  const spentNotes = [];
  if (spent) spentNotes.push(game.i18n.localize("CANDELA.Roll.SpentDrive", { n: spent, drive: loc(CANDELA.drives[driveKey].label) }));
  if (num(data.assist)) spentNotes.push(game.i18n.localize("CANDELA.Roll.SpentAssist", { n: num(data.assist) }));
  if (train) spentNotes.push(game.i18n.localize("CANDELA.Roll.SpentTrain", { n: train }));
  if (stamina) spentNotes.push(game.i18n.localize("CANDELA.Roll.SpentStamina", { n: stamina }));

  return throwDice({
    actor, pool,
    state: {
      actorUuid: actor.uuid,
      action,
      rating: a.value,
      actionGilded: a.gilded,
      spent: spentNotes,
      resist: 0
    }
  });
}

/* -------------------------------------------- */
/*  Lanzamiento y tarjeta                       */
/* -------------------------------------------- */

/**
 * Tirada libre sin ficha (por ejemplo para el GM).
 * @param {object} o
 * @param {number} o.standard  Dados normales.
 * @param {number} o.gilded    Dados dorados.
 * @param {boolean} o.zeroMode Dos dados y se toma el peor.
 */
export async function rollDice({ standard = 1, gilded = 0, zeroMode = false, note = "" } = {}) {
  const total = Math.min(CANDELA.limits.maxDice, Math.max(0, standard) + Math.max(0, gilded));
  const g = Math.min(total, Math.max(0, gilded));
  const pool = zeroMode
    ? { total: 2, standard: 2 - Math.min(2, g), gilded: Math.min(2, g), zeroMode: true }
    : { total, standard: total - g, gilded: g, zeroMode: false };
  if (!pool.total) return null;
  return throwDice({ actor: null, pool, state: { actorUuid: null, action: null, note, spent: [], resist: 0 } });
}

/** Lanza los dados de una reserva y publica la tarjeta. */
async function throwDice({ actor, pool, state }) {
  const { Die, OperatorTerm } = foundry.dice.terms;
  const terms = [];
  // Dice So Nice: con el ajuste «Dados oficiales», los normales salen verdes y los dorados, dorados (set oficial);
  // sin él, los normales usan los colores de cada jugador y los dorados mantienen su color para distinguirlos.
  const official = game.settings.get(SYSTEM_ID, "officialDice");
  const LOOKS = {
    standard: official ? { colorset: "candela-standard", system: "candela-obscura" } : null,
    gilded: official ? { colorset: "candela-gilded", system: "candela-obscura-gilded" } : { colorset: "candela-gilded" }
  };
  const die = (number, kind) => new Die({
    number, faces: 6, options: LOOKS[kind] ? { candela: kind, appearance: LOOKS[kind] } : { candela: kind }
  });
  if (pool.standard > 0) terms.push(die(pool.standard, "standard"));
  if (pool.gilded > 0) {
    if (terms.length) terms.push(new OperatorTerm({ operator: "+" }));
    terms.push(die(pool.gilded, "gilded"));
  }
  const roll = Roll.fromTerms(terms);
  await roll.evaluate();

  const values = kind => roll.dice.filter(d => d.options.candela === kind).flatMap(d => d.results.map(r => r.result));
  Object.assign(state, { standard: values("standard"), gilded: values("gilded"), zeroMode: pool.zeroMode, resolved: null, superseded: false });

  // Resolución automática cuando no hay nada que elegir.
  const ev = evaluate(state);
  if (pool.zeroMode) {
    state.resolved = { value: ev.value, outcome: ev.outcome, recover: ev.zeroRecover, gilded: ev.zeroRecover };
  } else if (ev.gildedFree) {
    state.resolved = { ...chooseGilded(ev, ev.value), gilded: true };
  } else if (!ev.gildedOptions.length) {
    state.resolved = { value: ev.value, outcome: ev.outcome, recover: false, gilded: false };
  }
  if (state.resolved?.recover && actor) {
    state.resolved.recovered = await actor.recoverDrive(CANDELA.actions[state.action].drive, 1);
  }

  const messageData = {
    speaker: ChatMessage.implementation.getSpeaker({ actor }),
    content: await renderRollCard(state),
    rolls: [roll],
    sound: CONFIG.sounds.dice,
    flags: { [SYSTEM_ID]: { roll: state } }
  };
  // V14: los «modos de tirada» pasan a ser modos de visibilidad del mensaje; sin modo, se usa el elegido en el chat.
  return ChatMessage.implementation.create(ChatMessage.implementation.applyMode(messageData));
}

/** Genera el HTML de la tarjeta a partir del estado guardado en el mensaje. */
export async function renderRollCard(state) {
  const ev = evaluate(state);
  const best = ev.value;
  const dice = [
    ...state.standard.map(v => ({ value: v, gilded: false })),
    ...state.gilded.map(v => ({ value: v, gilded: true }))
  ].map(d => ({ ...d, tier: tier(d.value) }));

  // Marca el dado que cuenta.
  const chosenValue = state.resolved?.value ?? best;
  const wantGilded = state.resolved ? !!state.resolved.gilded : false;
  let marked = dice.find(d => d.value === chosenValue && d.gilded === wantGilded) ?? dice.find(d => d.value === chosenValue);
  if (marked) marked.chosen = true;

  const drive = state.action ? CANDELA.actions[state.action].drive : null;
  const driveLabel = drive ? loc(CANDELA.drives[drive].label) : "";
  const outcomeOf = o => ({ key: o, label: loc(CANDELA.outcomes[o]), hint: loc(`CANDELA.OutcomeHint.${o}`) });

  const context = {
    state,
    dice,
    isAction: !!state.action,
    actionLabel: state.action ? loc(CANDELA.actions[state.action].label) : loc("CANDELA.Roll.FreeRoll"),
    driveLabel,
    zeroMode: state.zeroMode,
    isResistance: state.resist > 0,
    resistNumber: state.resist,
    pending: !state.resolved && !state.superseded,
    resolved: state.resolved ? {
      ...state.resolved,
      ...outcomeOf(state.resolved.outcome),
      recoverText: state.resolved.recover && drive
        ? (state.resolved.recovered === 0
          ? game.i18n.localize("CANDELA.Roll.RecoverFull", { drive: driveLabel })
          : game.i18n.localize("CANDELA.Roll.Recovered", { drive: driveLabel }))
        : ""
    } : null,
    keep: { value: ev.value, ...outcomeOf(ev.outcome) },
    gildedChoice: ev.gildedOptions.length
      ? { value: ev.gildedOptions[0], ...outcomeOf(tier(ev.gildedOptions[0])) }
      : null,
    canResist: !!state.action && !state.superseded
  };
  return render("chat/action-roll.hbs", context);
}

/* -------------------------------------------- */
/*  Interacción con la tarjeta                  */
/* -------------------------------------------- */

/** Engancha los botones de la tarjeta de tirada (hook renderChatMessageHTML). */
export function onRenderChatMessage(message, html) {
  const state = message.getFlag(SYSTEM_ID, "roll");
  if (!state) return;
  const actor = state.actorUuid ? fromUuidSync(state.actorUuid) : null;
  const canAct = (message.isAuthor || game.user.isGM) && (!actor || actor.isOwner);
  const buttons = html.querySelectorAll("[data-candela-roll]");
  if (!canAct) { buttons.forEach(b => b.remove()); return; }

  // La resistencia solo se ofrece si queda alguna en el impulso de la acción.
  if (actor && state.action) {
    const drive = CANDELA.actions[state.action].drive;
    const left = actor.system.drives[drive]?.resistance ?? 0;
    const resist = html.querySelector('[data-candela-roll="resist"]');
    if (resist) {
      if (left < 1) resist.remove();
      else resist.querySelector("[data-resist-left]")?.replaceChildren(String(left));
    }
  } else html.querySelector('[data-candela-roll="resist"]')?.remove();

  buttons.forEach(button => button.addEventListener("click", async event => {
    event.preventDefault();
    button.disabled = true;
    try {
      const act = button.dataset.candelaRoll;
      if (act === "keep") await resolveRoll(message, { gilded: false });
      else if (act === "gilded") await resolveRoll(message, { gilded: true });
      else if (act === "resist") await resistRoll(message);
    } finally { button.disabled = false; }
  }));
}

/** Fija el resultado elegido: el dado más alto o el dado dorado. */
async function resolveRoll(message, { gilded }) {
  const state = foundry.utils.deepClone(message.getFlag(SYSTEM_ID, "roll"));
  if (!state || state.resolved || state.superseded) return;
  const ev = evaluate(state);
  const actor = state.actorUuid ? await fromUuid(state.actorUuid) : null;
  if (gilded && ev.gildedOptions.length) {
    state.resolved = { ...chooseGilded(ev, ev.gildedOptions[0]), gilded: true };
    if (actor && state.action) state.resolved.recovered = await actor.recoverDrive(CANDELA.actions[state.action].drive, 1);
  } else {
    state.resolved = { value: ev.value, outcome: ev.outcome, recover: false, gilded: false };
  }
  await message.update({ content: await renderRollCard(state), [`flags.${SYSTEM_ID}.roll`]: state });
}

/** Quema una resistencia y repite la tirada solo con los dados de la acción (p. 13). */
async function resistRoll(message) {
  const state = foundry.utils.deepClone(message.getFlag(SYSTEM_ID, "roll"));
  if (!state?.action || state.superseded) return;
  const actor = await fromUuid(state.actorUuid);
  if (!actor) return;
  const drive = CANDELA.actions[state.action].drive;
  const driveLabel = loc(CANDELA.drives[drive].label);
  const pool = resistancePool({ rating: state.rating, gilded: state.actionGilded });
  const ok = await DialogV2.confirm({
    window: { title: loc("CANDELA.Resist.Title") },
    content: `<p>${game.i18n.localize("CANDELA.Resist.Confirm", {
      drive: driveLabel,
      dice: pool.zeroMode ? loc("CANDELA.Roll.ZeroModeShort") : pool.total
    })}</p>`,
    rejectClose: false
  });
  if (!ok) return;
  if (!(await actor.burnResistance(drive))) {
    ui.notifications.warn(game.i18n.localize("CANDELA.Resist.None", { drive: driveLabel }));
    return;
  }
  state.superseded = true;
  await message.update({ content: await renderRollCard(state), [`flags.${SYSTEM_ID}.roll`]: state });
  return throwDice({
    actor, pool,
    state: {
      actorUuid: state.actorUuid,
      action: state.action,
      rating: state.rating,
      actionGilded: state.actionGilded,
      note: "",
      spent: [game.i18n.localize("CANDELA.Resist.Burned", { drive: driveLabel })],
      resist: (state.resist ?? 0) + 1
    }
  });
}

/* -------------------------------------------- */
/*  Ayuda a un aliado                           */
/* -------------------------------------------- */

/**
 * Ayudar a un aliado (p. 11): gasta 1 punto del impulso que contiene la acción que usa el aliado
 * y lo anuncia en el chat para que el aliado añada +1d a su tirada.
 */
export async function assistAlly({ actor = null } = {}) {
  actor = resolveCharacter(actor);
  if (!actor) return null;
  const options = Object.entries(CANDELA.actions).map(([id, a]) =>
    `<option value="${id}">${esc(loc(a.label))} (${esc(loc(CANDELA.drives[a.drive].label))}: ${actor.system.drives[a.drive].value})</option>`).join("");
  const allies = (actor.circle?.members ?? game.actors.filter(a => a.type === "character"))
    .filter(a => a.id !== actor.id)
    .map(a => `<option value="${esc(a.name)}">${esc(a.name)}</option>`).join("");
  const content = `
    <div class="form-group"><label>${loc("CANDELA.Assist.Ally")}</label>
      <div class="form-fields"><input type="text" name="ally" list="candela-allies" placeholder="${loc("CANDELA.Assist.AllyPlaceholder")}"><datalist id="candela-allies">${allies}</datalist></div></div>
    <div class="form-group"><label>${loc("CANDELA.Assist.Action")}</label>
      <div class="form-fields"><select name="action">${options}</select></div></div>
    <div class="form-group"><label>${loc("CANDELA.Assist.How")}</label>
      <div class="form-fields"><input type="text" name="how"></div></div>
    <p class="hint">${loc("CANDELA.Assist.Hint")}</p>`;
  const data = await DialogV2.wait({
    classes: ["candela-obscura", "candela-dialog"],
    window: { title: game.i18n.localize("CANDELA.Assist.Title", { name: actor.name }), icon: "fa-solid fa-handshake-angle" },
    content, rejectClose: false,
    buttons: [
      { action: "ok", label: loc("CANDELA.Assist.Confirm"), icon: "fa-solid fa-handshake-angle", default: true, callback: (event, button) => formData(button.form) },
      { action: "cancel", label: loc("CANDELA.Cancel"), callback: () => null }
    ]
  });
  if (!data || data === "cancel") return null;
  const drive = CANDELA.actions[data.action].drive;
  const driveLabel = loc(CANDELA.drives[drive].label);
  if (!(await actor.spendDrive(drive, 1))) {
    ui.notifications.warn(game.i18n.localize("CANDELA.Assist.NoDrive", { drive: driveLabel }));
    return null;
  }
  let body = `<p>${game.i18n.localize("CANDELA.Assist.Card", {
    name: esc(actor.name), ally: esc(data.ally || loc("CANDELA.Assist.SomeAlly")),
    action: esc(loc(CANDELA.actions[data.action].label)), drive: esc(driveLabel)
  })}</p>`;
  if (data.how) body += `<p><em>${esc(data.how)}</em></p>`;
  return postCard({ actor, title: loc("CANDELA.Assist.CardTitle"), content: body, cls: "assist" });
}
