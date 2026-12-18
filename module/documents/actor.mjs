import { CANDELA, SYSTEM_ID } from "../config.mjs";
import { applyMarks } from "../dice/logic.mjs";
import { requestUpdate } from "../helpers/socket.mjs";
import { postCard, esc } from "../helpers/chat.mjs";

/**
 * Documento Actor de Candela Obscura.
 */
export class CandelaActor extends Actor {
  /** @override */
  async _preCreate(data, options, user) {
    const allowed = await super._preCreate(data, options, user);
    if (allowed === false) return false;
    const proto = {};
    if (this.type === "character") Object.assign(proto, { actorLink: true, disposition: 1 });
    if (this.type === "circle") Object.assign(proto, { actorLink: true, disposition: 1 });
    this.updateSource({ prototypeToken: proto });
  }

  /* -------------------------------------------- */
  /*  Relación investigador <-> círculo           */
  /* -------------------------------------------- */

  /** Círculo al que pertenece este investigador (o null). */
  get circle() {
    if (this.type !== "character") return null;
    return game.actors.find(a => a.type === "circle" && a.system.members.includes(this.id)) ?? null;
  }

  /** Investigadores miembros de este círculo. */
  get members() {
    if (this.type !== "circle") return [];
    return this.system.members.map(id => game.actors.get(id)).filter(a => a?.type === "character");
  }

  /** Huecos de equipo ocupados: equipo propio marcado más equipo de círculo que lleva (p. 14 y 53). */
  get gearUsed() {
    if (this.type !== "character") return 0;
    const own = this.items.filter(i => i.type === "gear" && i.system.marked && !i.system.free).length;
    const shared = this.circle?.items.filter(i => i.type === "gear" && i.system.holder === this.id && !i.system.free).length ?? 0;
    return own + shared;
  }

  /** ¿Tiene una habilidad cuyo nombre original (en inglés) es el indicado? */
  hasAbility(original) {
    return this.items.some(i => i.type === "ability" && i.system.original === original);
  }

  /* -------------------------------------------- */
  /*  Impulsos y resistencias                     */
  /* -------------------------------------------- */

  /** Gasta puntos de impulso. Devuelve false si no hay suficientes. */
  async spendDrive(drive, amount = 1) {
    const d = this.system.drives[drive];
    if (!d || amount <= 0) return true;
    if (d.value < amount) return false;
    await this.update({ [`system.drives.${drive}.value`]: d.value - amount });
    return true;
  }

  /** Recupera puntos de impulso sin superar el máximo. Devuelve los puntos realmente recuperados. */
  async recoverDrive(drive, amount = 1) {
    const d = this.system.drives[drive];
    if (!d) return 0;
    const value = Math.min(d.max, d.value + amount);
    const gained = value - d.value;
    if (gained > 0) await this.update({ [`system.drives.${drive}.value`]: value });
    return gained;
  }

  /** Quema un punto de resistencia. Devuelve false si no queda ninguno. */
  async burnResistance(drive) {
    const d = this.system.drives[drive];
    if (!d || d.resistance < 1) return false;
    await this.update({ [`system.drives.${drive}.resistance`]: d.resistance - 1 });
    return true;
  }

  /** Respiro (Refresh): recupera todos los impulsos y resistencias (p. 41). */
  async refreshDrives() {
    const update = {};
    for (const [k, d] of Object.entries(this.system.drives)) {
      update[`system.drives.${k}.value`] = d.max;
      update[`system.drives.${k}.resistance`] = d.resistanceMax;
    }
    return this.update(update);
  }

  /** Sutura (Stitch): borra todas las marcas (p. 41). */
  async clearMarks() {
    const update = { "system.incapacitated": false };
    for (const k of Object.keys(this.system.marks)) update[`system.marks.${k}.value`] = 0;
    return this.update(update);
  }

  /* -------------------------------------------- */
  /*  Marcas y cicatrices                         */
  /* -------------------------------------------- */

  /**
   * Aplica marcas ya descontado lo absorbido.
   * @param {{body?:number, brain?:number, bleed?:number}} marks
   * @returns {Promise<string[]>} Categorías en las que se ha producido una cicatriz (una entrada por cicatriz).
   */
  async takeMarks(marks = {}) {
    if (this.type !== "character") return [];
    const update = {};
    const scars = [];
    const lines = [];
    for (const key of Object.keys(CANDELA.marks)) {
      const incoming = Math.max(0, Number(marks[key]) || 0);
      if (!incoming) continue;
      const res = applyMarks(this.system.marks[key].value, incoming, CANDELA.limits.marksMax);
      update[`system.marks.${key}.value`] = res.value;
      for (let i = 0; i < res.scars; i++) scars.push(key);
      lines.push(game.i18n.localize("CANDELA.Marks.TakenLine", {
        n: incoming, type: game.i18n.localize(CANDELA.marks[key].label), value: res.value
      }));
    }
    if (!lines.length) return [];
    if (scars.length) update["system.incapacitated"] = true;
    await this.update(update);

    let content = `<ul>${lines.map(l => `<li>${l}</li>`).join("")}</ul>`;
    if (scars.length) {
      const types = scars.map(s => game.i18n.localize(CANDELA.marks[s].label)).join(", ");
      content += `<p class="warn"><i class="fa-solid fa-skull"></i> ${game.i18n.localize("CANDELA.Marks.ScarNotice", { types })}</p>`;
    }
    await postCard({ actor: this, title: game.i18n.localize("CANDELA.Marks.CardTitle"), content, cls: "marks" });
    return scars;
  }

  /** Añade una cicatriz y, si procede, desplaza un punto de acción (p. 14). */
  async addScar({ name = "", type = "body", description = "", from = "", to = "" } = {}) {
    const scars = this.system.toObject().scars;
    scars.push({ name, type, description, from, to, healing: 0 });
    const update = { "system.scars": scars };
    if (from && to && from !== to) {
      const a = this.system.actions[from];
      const b = this.system.actions[to];
      if (a.value > 0 && b.value < CANDELA.limits.actionMax) {
        update[`system.actions.${from}.value`] = a.value - 1;
        update[`system.actions.${to}.value`] = b.value + 1;
      }
    }
    await this.update(update);
    const fatal = scars.length >= CANDELA.limits.fatalScar;
    const shift = (from && to && from !== to)
      ? game.i18n.localize("CANDELA.Scar.ShiftLine", {
        from: game.i18n.localize(CANDELA.actions[from].label), to: game.i18n.localize(CANDELA.actions[to].label)
      })
      : game.i18n.localize("CANDELA.Scar.NoShift");
    let content = `<p><strong>${esc(name || game.i18n.localize("CANDELA.Scar.Unnamed"))}</strong>`
      + ` (${game.i18n.localize(CANDELA.marks[type].label)})</p>`;
    if (description) content += `<p>${esc(description)}</p>`;
    content += `<p>${shift}</p>`;
    if (fatal) content += `<p class="warn"><i class="fa-solid fa-skull"></i> ${game.i18n.localize("CANDELA.Scar.Fatal")}</p>`;
    await postCard({ actor: this, title: game.i18n.localize("CANDELA.Scar.CardTitle"), content, cls: "scar" });
  }

  /* -------------------------------------------- */
  /*  Encargos                                    */
  /* -------------------------------------------- */

  /**
   * Fin de encargo para un investigador: libera el equipo marcado, repone los usos «por encargo»
   * y descarta los dados de entrenamiento sin usar (p. 45 y 52).
   */
  async endAssignment() {
    if (this.type !== "character") return;
    const items = [];
    for (const item of this.items) {
      const u = {};
      if (item.type === "gear" && item.system.marked) u["system.marked"] = false;
      if (item.type === "ability" && item.system.uses.per === "assignment") u["system.uses.value"] = item.system.uses.max;
      if (!foundry.utils.isEmpty(u)) items.push({ _id: item.id, ...u });
    }
    if (items.length) await this.updateEmbeddedDocuments("Item", items);
    const keys = this.system.toObject().keys.map(k => ({ ...k, done: false }));
    await this.update({ "system.trainDice": 0, "system.incapacitated": false, "system.keys": keys });
  }

  /** Gasta un recurso del círculo (pasa por el GM si el jugador no es propietario del círculo). */
  async spendCircleResource(resource) {
    const circle = this.type === "circle" ? this : this.circle;
    if (!circle) return false;
    const r = circle.system.resources[resource];
    if (!r || r.value < 1) return false;
    await requestUpdate(circle, { [`system.resources.${resource}.value`]: r.value - 1 });
    return true;
  }

  /** @override */
  getRollData() {
    const data = { ...super.getRollData() };
    if (this.type === "character") {
      for (const [k, a] of Object.entries(this.system.actions)) data[k] = a.value;
    }
    return data;
  }

  /** Atajo: abre el diálogo de tirada de acción. */
  async rollAction(actionId, options = {}) {
    return game.candela.rollAction(actionId, { actor: this, ...options });
  }

  static get systemId() { return SYSTEM_ID; }
}
