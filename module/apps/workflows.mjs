import { CANDELA, SYSTEM_ID } from "../config.mjs";
import { tallyIllumination, advanceIllumination } from "../dice/logic.mjs";
import { postCard, formData, resolveCharacter, resolveCircle, esc } from "../helpers/chat.mjs";
import { requestUpdate } from "../helpers/socket.mjs";

const { DialogV2 } = foundry.applications.api;
const loc = key => game.i18n.localize(key);
const fmt = (key, data) => game.i18n.localize(key, data);
const num = v => Math.max(0, Math.trunc(Number(v)) || 0);

/** Diálogo de formulario genérico. Devuelve los datos del formulario o null. */
async function formDialog({ title, icon, content, ok, width = 480, render = null }) {
  const data = await DialogV2.wait({
    classes: ["candela-obscura", "candela-dialog"],
    window: { title, icon },
    position: { width },
    content,
    rejectClose: false,
    render: render ? (event, dialog) => render(dialog?.element ?? dialog) : undefined,
    buttons: [
      { action: "ok", label: ok ?? loc("CANDELA.Confirm"), icon: "fa-solid fa-check", default: true, callback: (event, button) => formData(button.form) },
      { action: "cancel", label: loc("CANDELA.Cancel"), icon: "fa-solid fa-xmark", callback: () => null }
    ]
  });
  return (!data || data === "cancel") ? null : data;
}

const group = (label, field, hint = "") =>
  `<div class="form-group"><label>${label}</label><div class="form-fields">${field}</div>${hint ? `<p class="hint">${hint}</p>` : ""}</div>`;
const options = (entries, selected = "") =>
  entries.map(([value, label]) => `<option value="${esc(value)}" ${value === selected ? "selected" : ""}>${esc(label)}</option>`).join("");
const actionEntries = filter => Object.entries(CANDELA.actions).filter(([id]) => !filter || filter(id)).map(([id, a]) => [id, loc(a.label)]);

/* -------------------------------------------- */
/*  Marcas y cicatrices                         */
/* -------------------------------------------- */

/** Diálogo «Recibir marcas»: marcas entrantes, marcas absorbidas y cicatrices resultantes (p. 14). */
export async function takeMarks({ actor = null } = {}) {
  actor = resolveCharacter(actor);
  if (!actor) return null;
  const rows = Object.entries(CANDELA.marks).map(([id, cfg]) => `
    <tr><th>${esc(loc(cfg.label))} <small>(${actor.system.marks[id].value}/${CANDELA.limits.marksMax})</small></th>
      <td><input type="number" name="take.${id}" value="0" min="0" max="9" step="1"></td>
      <td><input type="number" name="soak.${id}" value="0" min="0" max="9" step="1"></td></tr>`).join("");
  const content = `<table class="candela-table"><thead><tr><th></th><th>${loc("CANDELA.Marks.Incoming")}</th><th>${loc("CANDELA.Marks.Soaked")}</th></tr></thead>
    <tbody>${rows}</tbody></table><p class="hint">${loc("CANDELA.Marks.DialogHint")}</p>`;
  const data = await formDialog({
    title: fmt("CANDELA.Marks.DialogTitle", { name: actor.name }), icon: "fa-solid fa-droplet", content, ok: loc("CANDELA.Marks.Apply")
  });
  if (!data) return null;
  const marks = {};
  for (const id of Object.keys(CANDELA.marks)) marks[id] = Math.max(0, num(data.take?.[id]) - num(data.soak?.[id]));
  const scars = await actor.takeMarks(marks);
  for (const type of scars) await scarDialog(actor, { type });
  return scars;
}

/** Diálogo para registrar una cicatriz y el punto de acción que se desplaza. */
export async function scarDialog(actor, { type = "body", manual = false } = {}) {
  const from = actionEntries(id => actor.system.actions[id].value > 0);
  const to = actionEntries(id => actor.system.actions[id].value < CANDELA.limits.actionMax);
  const typeField = manual
    ? `<select name="type">${options(Object.entries(CANDELA.marks).map(([id, m]) => [id, loc(m.label)]), type)}</select>`
    : `<input type="hidden" name="type" value="${type}"><strong>${esc(loc(CANDELA.marks[type].label))}</strong>`;
  const content = `
    <p>${loc(manual ? "CANDELA.Scar.DialogManual" : "CANDELA.Scar.DialogIntro")}</p>
    ${group(loc("CANDELA.Scar.Type"), typeField)}
    ${group(loc("CANDELA.Scar.Name"), `<input type="text" name="name" autofocus>`)}
    ${group(loc("CANDELA.Scar.Description"), `<input type="text" name="description">`)}
    ${group(loc("CANDELA.Scar.From"), `<select name="from"><option value="">—</option>${options(from)}</select>`)}
    ${group(loc("CANDELA.Scar.To"), `<select name="to"><option value="">—</option>${options(to)}</select>`, loc("CANDELA.Scar.ShiftHint"))}`;
  const data = await formDialog({
    title: fmt("CANDELA.Scar.DialogTitle", { name: actor.name }), icon: "fa-solid fa-bandage", content, ok: loc("CANDELA.Scar.Save")
  });
  if (!data) return null;
  return actor.addScar(data);
}

/* -------------------------------------------- */
/*  Círculo: miembros y recursos                */
/* -------------------------------------------- */

/** Une un investigador a un círculo (y lo saca de cualquier otro). */
export async function joinCircle(character, circle) {
  if (character?.type !== "character" || circle?.type !== "circle") return null;
  for (const other of game.actors.filter(a => a.type === "circle" && a.id !== circle.id && a.system.members.includes(character.id))) {
    if (other.isOwner) await other.update({ "system.members": other.system.members.filter(m => m !== character.id) });
  }
  if (circle.system.members.includes(character.id)) return circle;
  await circle.update({ "system.members": [...circle.system.members, character.id] });
  ui.notifications.info(fmt("CANDELA.Circle.Joined", { name: character.name, circle: circle.name }));
  return circle;
}

/** Asigna los puntos de recurso iniciales: 1 + número de miembros (p. 41). */
export async function setupResources(circle) {
  circle = resolveCircle(circle);
  if (!circle) return null;
  const n = Math.min(CANDELA.limits.resourceMax, 1 + circle.system.members.length);
  const ok = await DialogV2.confirm({
    window: { title: loc("CANDELA.Resource.SetupTitle") },
    content: `<p>${fmt("CANDELA.Resource.SetupConfirm", { n, members: circle.system.members.length })}</p>`,
    rejectClose: false
  });
  if (!ok) return null;
  const update = {};
  for (const id of Object.keys(CANDELA.resources)) {
    update[`system.resources.${id}.max`] = n;
    update[`system.resources.${id}.value`] = n;
  }
  return circle.update(update);
}

/** Repone todos los recursos al máximo (al completar el registro de Iluminación, p. 41). */
export async function refillResources(circle, { confirm = true } = {}) {
  circle = resolveCircle(circle);
  if (!circle) return null;
  if (confirm) {
    const ok = await DialogV2.confirm({
      window: { title: loc("CANDELA.Resource.RefillTitle") },
      content: `<p>${loc("CANDELA.Resource.RefillConfirm")}</p>`,
      rejectClose: false
    });
    if (!ok) return null;
  }
  const update = {};
  for (const [id, r] of Object.entries(circle.system.resources)) update[`system.resources.${id}.value`] = r.max;
  return circle.update(update);
}

/** Tira 1d6 en la tabla de preguntas de círculo (p. 39). */
export async function rollCircleQuestion(circle = null) {
  const roll = await new Roll("1d6").evaluate();
  return roll.toMessage({
    speaker: ChatMessage.implementation.getSpeaker({ actor: circle }),
    flavor: `<strong>${loc("CANDELA.Circle.QuestionRoll")}</strong><br>${esc(loc(`CANDELA.CircleQuestion.${roll.total}`))}`
      + `<br><small>${fmt("CANDELA.Page", { page: 39 })}</small>`
  });
}

/* -------------------------------------------- */
/*  Entre encargos                              */
/* -------------------------------------------- */

/** Diálogo «Entre encargos»: cada jugador puede gastar hasta dos recursos del círculo (p. 41 y 45). */
export async function downtime({ actor = null } = {}) {
  actor = resolveCharacter(actor);
  if (!actor) return null;
  const circle = actor.circle;
  if (!circle) { ui.notifications.warn(loc("CANDELA.Warn.NoCircle")); return null; }
  const res = circle.system.resources;
  const limit = CANDELA.limits.resourcesPerDowntime;
  const row = (id, max) => {
    const cfg = CANDELA.resources[id];
    return `<tr><th><i class="${cfg.icon}"></i> ${esc(loc(cfg.label))}</th><td>${esc(loc(cfg.hint))}</td>
      <td><small>${res[id].value}/${res[id].max}</small></td>
      <td><input type="number" name="${id}" value="0" min="0" max="${Math.min(max, res[id].value)}" step="1"></td></tr>`;
  };
  const content = `<p>${fmt("CANDELA.Downtime.Intro", { limit, circle: esc(circle.name) })}</p>
    <table class="candela-table"><tbody>${row("stitch", 1)}${row("refresh", 1)}${row("train", limit)}</tbody></table>
    ${group(loc("CANDELA.Downtime.Scene"), `<input type="text" name="scene" placeholder="${loc("CANDELA.Downtime.ScenePlaceholder")}">`)}`;
  const data = await formDialog({
    title: fmt("CANDELA.Downtime.Title", { name: actor.name }), icon: "fa-solid fa-bed", content, ok: loc("CANDELA.Downtime.Apply"), width: 560
  });
  if (!data) return null;
  const want = { stitch: Math.min(1, num(data.stitch)), refresh: Math.min(1, num(data.refresh)), train: num(data.train) };
  const total = want.stitch + want.refresh + want.train;
  if (!total) return null;
  if (total > limit) { ui.notifications.warn(fmt("CANDELA.Downtime.TooMany", { limit })); return null; }
  for (const [id, n] of Object.entries(want)) {
    if (n > res[id].value) { ui.notifications.warn(fmt("CANDELA.Downtime.NotEnough", { resource: loc(CANDELA.resources[id].label) })); return null; }
  }
  const update = {};
  for (const [id, n] of Object.entries(want)) if (n) update[`system.resources.${id}.value`] = res[id].value - n;
  await requestUpdate(circle, update);

  const lines = [];
  if (want.stitch) { await actor.clearMarks(); lines.push(loc("CANDELA.Downtime.DidStitch")); }
  if (want.refresh) { await actor.refreshDrives(); lines.push(loc("CANDELA.Downtime.DidRefresh")); }
  if (want.train) {
    await actor.update({ "system.trainDice": actor.system.trainDice + want.train });
    lines.push(fmt("CANDELA.Downtime.DidTrain", { n: want.train }));
  }
  let body = `<ul>${lines.map(l => `<li>${l}</li>`).join("")}</ul>`;
  if (data.scene) body += `<p><em>${esc(data.scene)}</em></p>`;
  return postCard({ actor, title: loc("CANDELA.Downtime.CardTitle"), content: body, cls: "downtime" });
}

/* -------------------------------------------- */
/*  Cierre de encargo e Iluminación             */
/* -------------------------------------------- */

/** Cierra un encargo: cuenta la Iluminación, comprueba hitos y avance, y prepara el siguiente (p. 45 y 54-55). */
export async function closeAssignment({ circle = null } = {}) {
  circle = resolveCircle(circle);
  if (!circle) return null;
  if (!circle.isOwner) { ui.notifications.warn(loc("CANDELA.Warn.CircleOwner")); return null; }
  const members = circle.members;
  const withKey = members.filter(m => m.system.keys.some(k => k.done));
  const suggested = !members.length || !withKey.length ? "none" : (withKey.length === members.length ? "all" : "some");
  const notes = members.filter(m => m.hasAbility("Meticulous Notes")).length;
  const cfg = CANDELA.illumination;
  const memberList = members.map(m => `<li>${esc(m.name)}: ${m.system.keys.filter(k => k.done).map(k => esc(k.text)).join(", ") || "—"}</li>`).join("");
  const q = n => `<label class="checkbox"><input type="checkbox" name="q${n}"> ${loc(`CANDELA.Illumination.Q${n}`)}</label>`;
  const radio = (v, label) => `<label class="radio"><input type="radio" name="keys" value="${v}" ${v === suggested ? "checked" : ""}> ${label}</label>`;
  const content = `
    <fieldset><legend>${loc("CANDELA.Illumination.Questions")} (+${cfg.perQuestion})</legend>${q(1)}${q(2)}${q(3)}</fieldset>
    <fieldset><legend>${loc("CANDELA.Illumination.Keys")}</legend>
      ${radio("none", loc("CANDELA.Illumination.KeysNone"))}
      ${radio("some", fmt("CANDELA.Illumination.KeysSome", { n: cfg.someKeys }))}
      ${radio("all", fmt("CANDELA.Illumination.KeysAll", { n: cfg.allKeys }))}
      ${memberList ? `<ul class="hint">${memberList}</ul>` : ""}
    </fieldset>
    ${group(loc("CANDELA.Illumination.Extra"), `<input type="number" name="extra" value="${notes}" min="0" step="1">`, loc("CANDELA.Illumination.ExtraHint"))}
    <label class="checkbox"><input type="checkbox" name="prepare" checked> ${loc("CANDELA.Illumination.Prepare")}</label>
    <p class="hint">${loc("CANDELA.Illumination.PrepareHint")}</p>`;
  const data = await formDialog({
    title: fmt("CANDELA.Illumination.DialogTitle", { name: circle.name }), icon: "fa-solid fa-flag-checkered", content,
    ok: loc("CANDELA.Illumination.Apply"), width: 560
  });
  if (!data) return null;

  const questions = [data.q1, data.q2, data.q3].filter(Boolean).length;
  const gained = tallyIllumination({ questions, keys: data.keys, extra: num(data.extra) });
  const before = circle.system.illumination.value;
  const result = advanceIllumination(before, gained, cfg.max, cfg.milestones);

  const update = { "system.illumination.value": result.value };
  const lines = [fmt("CANDELA.Illumination.Gained", { gained, before, after: result.value, max: cfg.max })];
  if (result.milestones.length) {
    lines.push(fmt("CANDELA.Illumination.MilestoneHit", { list: result.milestones.join(", ") }));
    if (circle.hasAbility("Resource Management")) {
      lines.push(fmt("CANDELA.Illumination.ResourceManagement", { n: result.milestones.length }));
    }
  }
  if (result.advances > 0) {
    for (const [id, r] of Object.entries(circle.system.resources)) update[`system.resources.${id}.value`] = r.max;
    lines.push(`<strong>${loc("CANDELA.Illumination.Advance")}</strong>`);
    lines.push(loc("CANDELA.Illumination.AdvanceResources"));
    lines.push(loc("CANDELA.Illumination.AdvanceCircle"));
    lines.push(loc(circle.system.lastRun ? "CANDELA.Illumination.AdvancePlayersAll" : "CANDELA.Illumination.AdvancePlayers"));
  }
  if (data.prepare) {
    for (const m of members) if (m.isOwner) await m.endAssignment();
    const gear = circle.items.filter(i => i.type === "gear" && i.system.holder).map(i => ({ _id: i.id, "system.holder": "" }));
    const abilities = circle.items.filter(i => i.type === "ability" && i.system.uses.per === "assignment")
      .map(i => ({ _id: i.id, "system.uses.value": i.system.uses.max }));
    if (gear.length || abilities.length) await circle.updateEmbeddedDocuments("Item", [...gear, ...abilities]);
    if (circle.hasAbility("Stamina Training")) update["system.staminaDice"] = CANDELA.limits.staminaDice;
    lines.push(loc("CANDELA.Illumination.Prepared"));
  }
  await circle.update(update);
  return postCard({
    actor: circle, title: loc("CANDELA.Illumination.CardTitle"),
    content: `<ul>${lines.map(l => `<li>${l}</li>`).join("")}</ul>`, cls: "illumination"
  });
}

/* -------------------------------------------- */
/*  Avance del investigador                     */
/* -------------------------------------------- */

/** Diálogo de avance: dos opciones distintas (las cuatro con One Last Run), p. 55. */
export async function advance({ actor = null } = {}) {
  actor = resolveCharacter(actor);
  if (!actor) return null;
  const sys = actor.system;
  const circle = actor.circle;
  const picks = circle?.system.lastRun ? 4 : 2;
  const driveEntries = Object.entries(CANDELA.drives).filter(([id]) => sys.drives[id].max < CANDELA.limits.driveMax).map(([id, d]) => [id, `${loc(d.label)} (${sys.drives[id].max})`]);
  const upActions = actionEntries(id => sys.actions[id].value < CANDELA.limits.actionMax).map(([id, l]) => [id, `${l} (${sys.actions[id].value})`]);
  const gildActions = actionEntries(id => !sys.actions[id].gilded);

  // Habilidades disponibles en el compendio.
  const pack = game.packs.get(`${SYSTEM_ID}.habilidades`);
  let abilityEntries = [];
  if (pack) {
    const index = await pack.getIndex({ fields: ["system.category", "system.source", "system.original"] });
    const owned = new Set(actor.items.filter(i => i.type === "ability").map(i => i.system.original));
    abilityEntries = index.filter(e => e.system?.category !== "circle" && !owned.has(e.system?.original))
      .map(e => ({ id: e._id, name: e.name, own: [sys.role, sys.specialty].includes(e.system?.source), source: e.system?.source }))
      .sort((a, b) => a.name.localeCompare(b.name, game.i18n.lang));
  }
  const srcLabel = s => loc(CANDELA.roles[s]?.label ?? CANDELA.specialties[s]?.label ?? "");
  const own = abilityEntries.filter(a => a.own).map(a => [a.id, `${a.name} — ${srcLabel(a.source)}`]);
  const other = abilityEntries.filter(a => !a.own).map(a => [a.id, `${a.name} — ${srcLabel(a.source)}`]);
  const abilitySelect = `<select name="ability"><option value="">—</option>
    <optgroup label="${loc("CANDELA.Advance.OwnAbilities")}">${options(own)}</optgroup>
    <optgroup label="${loc("CANDELA.Advance.OtherAbilities")}">${options(other)}</optgroup></select>`;

  const opt = (id, label, body) => `<fieldset class="advance-option"><legend><label class="checkbox"><input type="checkbox" name="use.${id}"> ${label}</label></legend>${body}</fieldset>`;
  const content = `<p>${fmt("CANDELA.Advance.Intro", { picks })}</p>
    ${opt("action", loc("CANDELA.Advance.Action"), group(loc("CANDELA.Roll.Action"), `<select name="action">${options(upActions)}</select>`))}
    ${opt("drives", loc("CANDELA.Advance.Drives"),
      group(loc("CANDELA.Advance.Drive1"), `<select name="drive1">${options(driveEntries)}</select>`)
      + group(loc("CANDELA.Advance.Drive2"), `<select name="drive2">${options(driveEntries)}</select>`))}
    ${opt("ability", loc("CANDELA.Advance.Ability"), group(loc("CANDELA.Advance.AbilityPick"), abilitySelect, loc("CANDELA.Advance.AbilityHint")))}
    ${opt("gild", loc("CANDELA.Advance.Gild"), group(loc("CANDELA.Roll.Action"), `<select name="gild">${options(gildActions)}</select>`))}`;
  const data = await formDialog({
    title: fmt("CANDELA.Advance.Title", { name: actor.name }), icon: "fa-solid fa-arrow-up-right-dots", content, ok: loc("CANDELA.Advance.Apply"), width: 540
  });
  if (!data) return null;
  const chosen = CANDELA.advancement.filter(id => data.use?.[id]);
  if (!chosen.length) return null;
  if (chosen.length > picks) { ui.notifications.warn(fmt("CANDELA.Advance.TooMany", { picks })); return null; }

  const update = {};
  const lines = [];
  if (chosen.includes("action") && data.action) {
    update[`system.actions.${data.action}.value`] = Math.min(CANDELA.limits.actionMax, sys.actions[data.action].value + 1);
    lines.push(fmt("CANDELA.Advance.DidAction", { action: loc(CANDELA.actions[data.action].label) }));
  }
  if (chosen.includes("drives")) {
    const add = {};
    for (const key of [data.drive1, data.drive2]) if (CANDELA.drives[key]) add[key] = (add[key] ?? 0) + 1;
    for (const [key, n] of Object.entries(add)) {
      const d = sys.drives[key];
      const max = Math.min(CANDELA.limits.driveMax, d.max + n);
      const gain = max - d.max;
      update[`system.drives.${key}.max`] = max;
      update[`system.drives.${key}.value`] = Math.min(max, d.value + gain);
      update[`system.drives.${key}.resistance`] = Math.min(Math.floor(max / 3), d.resistance + (Math.floor(max / 3) - d.resistanceMax));
      lines.push(fmt("CANDELA.Advance.DidDrive", { n: gain, drive: loc(CANDELA.drives[key].label) }));
    }
  }
  if (chosen.includes("gild") && data.gild) {
    update[`system.actions.${data.gild}.gilded`] = true;
    lines.push(fmt("CANDELA.Advance.DidGild", { action: loc(CANDELA.actions[data.gild].label) }));
  }
  if (!foundry.utils.isEmpty(update)) await actor.update(update);
  if (chosen.includes("ability")) {
    if (data.ability && pack) {
      const doc = await pack.getDocument(data.ability);
      if (doc) {
        await actor.createEmbeddedDocuments("Item", [doc.toObject()]);
        lines.push(fmt("CANDELA.Advance.DidAbility", { name: esc(doc.name) }));
      }
    } else lines.push(loc("CANDELA.Advance.AbilityManual"));
  }
  return postCard({ actor, title: loc("CANDELA.Advance.CardTitle"), content: `<ul>${lines.map(l => `<li>${l}</li>`).join("")}</ul>`, cls: "advance" });
}

/* -------------------------------------------- */
/*  Creación de círculo                         */
/* -------------------------------------------- */

/** Asistente de creación de círculo (p. 39-41). Si no se pasa un círculo, crea uno nuevo. */
export async function createCircle(circle = null) {
  if (circle && circle.type !== "circle") circle = null;
  if (!circle && !game.user.can("ACTOR_CREATE")) { ui.notifications.warn(loc("CANDELA.Warn.CannotCreate")); return null; }
  const pack = game.packs.get(`${SYSTEM_ID}.habilidades`);
  let abilityOptions = [];
  if (pack) {
    const index = await pack.getIndex({ fields: ["system.category", "system.original"] });
    const owned = new Set(circle?.items.filter(i => i.type === "ability").map(i => i.system.original) ?? []);
    abilityOptions = index.filter(e => e.system?.category === "circle" && !owned.has(e.system?.original))
      .map(e => [e._id, e.name]).sort((a, b) => a[1].localeCompare(b[1], game.i18n.lang));
  }
  const candidates = game.actors.filter(a => a.type === "character" && a.isOwner);
  const current = new Set(circle?.system.members ?? []);
  const memberBoxes = candidates.map(a =>
    `<label class="checkbox"><input type="checkbox" name="member.${a.id}" ${current.has(a.id) || !circle ? "checked" : ""}> ${esc(a.name)}</label>`).join("");
  const questions = [1, 2, 3, 4, 5, 6].map(n => `<li>${esc(loc(`CANDELA.CircleQuestion.${n}`))}</li>`).join("");
  const content = `
    <fieldset><legend>1 · ${loc("CANDELA.CircleCreation.Step1")}</legend>
      <ol class="hint questions">${questions}</ol>
      <textarea name="history" rows="3" placeholder="${loc("CANDELA.CircleCreation.HistoryPlaceholder")}">${esc(circle?.system.history ?? "")}</textarea>
    </fieldset>
    <fieldset><legend>2 · ${loc("CANDELA.CircleCreation.Step2")}</legend>
      ${group(loc("CANDELA.Circle.Name"), `<input type="text" name="name" value="${esc(circle?.name ?? "")}" placeholder="${loc("CANDELA.CircleCreation.NamePlaceholder")}">`)}
    </fieldset>
    <fieldset><legend>3 · ${loc("CANDELA.CircleCreation.Step3")}</legend>
      ${group(loc("CANDELA.Circle.ChapterHouse"), `<input type="text" name="chapterHouse" value="${esc(circle?.system.chapterHouse ?? "")}">`)}
    </fieldset>
    <fieldset><legend>4 · ${loc("CANDELA.CircleCreation.Step4")}</legend>
      ${group(loc("CANDELA.Ability.CircleAbilities"), `<select name="ability"><option value="">—</option>${options(abilityOptions)}</select>`, loc("CANDELA.CircleCreation.AbilityHint"))}
    </fieldset>
    <fieldset><legend>5 · ${loc("CANDELA.CircleCreation.Step5")}</legend>
      <div class="member-boxes">${memberBoxes || `<p class="hint">${loc("CANDELA.CircleCreation.NoCharacters")}</p>`}</div>
      <label class="checkbox"><input type="checkbox" name="resources" checked> ${loc("CANDELA.CircleCreation.Resources")}</label>
    </fieldset>`;
  const data = await formDialog({
    title: loc("CANDELA.CircleCreation.Title"), icon: "fa-solid fa-circle-notch", content, ok: loc("CANDELA.CircleCreation.Apply"), width: 600
  });
  if (!data) return null;

  const members = candidates.filter(a => data.member?.[a.id]).map(a => a.id);
  const kept = (circle?.system.members ?? []).filter(id => !candidates.some(a => a.id === id));
  const allMembers = [...new Set([...kept, ...members])];
  const name = String(data.name ?? "").trim() || loc("CANDELA.CircleCreation.DefaultName");
  const system = { history: data.history ?? "", chapterHouse: data.chapterHouse ?? "", members: allMembers };
  if (data.resources) {
    const n = Math.min(CANDELA.limits.resourceMax, 1 + allMembers.length);
    system.resources = { stitch: { value: n, max: n }, refresh: { value: n, max: n }, train: { value: n, max: n } };
  }
  if (circle) await circle.update({ name, system });
  else circle = await Actor.implementation.create({ name, type: "circle", system });
  if (!circle) return null;
  for (const other of game.actors.filter(a => a.type === "circle" && a.id !== circle.id && a.isOwner)) {
    const rest = other.system.members.filter(m => !allMembers.includes(m));
    if (rest.length !== other.system.members.length) await other.update({ "system.members": rest });
  }
  if (data.ability && pack) {
    const doc = await pack.getDocument(data.ability);
    if (doc) {
      await circle.createEmbeddedDocuments("Item", [doc.toObject()]);
      if (doc.system.original === "Stamina Training") await circle.update({ "system.staminaDice": CANDELA.limits.staminaDice });
      if (doc.system.original === "One Last Run") await circle.update({ "system.lastRun": true });
    }
  }
  circle.sheet.render({ force: true });
  return circle;
}

/* -------------------------------------------- */
/*  Tirada libre                                */
/* -------------------------------------------- */

/** Diálogo de tirada libre de dados (sin ficha). */
export async function quickRoll() {
  const content = `
    ${group(loc("CANDELA.Quick.Standard"), `<input type="number" name="standard" value="1" min="0" max="6" step="1">`)}
    ${group(loc("CANDELA.Quick.Gilded"), `<input type="number" name="gilded" value="0" min="0" max="6" step="1">`)}
    ${group(loc("CANDELA.Quick.Zero"), `<input type="checkbox" name="zeroMode">`, loc("CANDELA.Quick.ZeroHint"))}
    ${group(loc("CANDELA.Roll.Note"), `<input type="text" name="note">`)}`;
  const data = await formDialog({ title: loc("CANDELA.Quick.Title"), icon: "fa-solid fa-dice", content, ok: loc("CANDELA.Roll.Roll") });
  if (!data) return null;
  return game.candela.rollDice({ standard: num(data.standard), gilded: num(data.gilded), zeroMode: !!data.zeroMode, note: data.note ?? "" });
}
