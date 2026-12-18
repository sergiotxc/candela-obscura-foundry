import { CANDELA, SYSTEM_ID } from "../config.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;
const loc = key => game.i18n.localize(key);
const fmt = (key, data) => game.i18n.localize(key, data);

/**
 * Asistente de creación de investigador. Sigue los pasos 1-7 del capítulo «Making a Character» (p. 19-33).
 * El paso 8 (relaciones) se completa en la pestaña de vínculos de la ficha.
 */
export class CharacterCreation extends HandlebarsApplicationMixin(ApplicationV2) {
  constructor(actor, options = {}) {
    super(options);
    this.actor = actor;
    const sys = actor.system;
    this.draft = {
      name: actor.name,
      pronouns: sys.pronouns,
      role: sys.role,
      specialty: sys.specialty,
      zero: "",
      points: {},
      drives: { nerve: 0, cunning: 0, intuition: 0 },
      gild: "",
      roleAbility: "",
      specAbility: "",
      catalyst: sys.catalyst,
      question: sys.question,
      style: sys.style
    };
  }

  static DEFAULT_OPTIONS = {
    tag: "form",
    classes: ["candela-obscura", "candela-dialog", "creation"],
    window: { icon: "fa-solid fa-wand-magic-sparkles", resizable: true },
    position: { width: 720, height: 800 },
    form: { handler: CharacterCreation.onSubmit, submitOnChange: true, closeOnSubmit: false }
  };

  static PARTS = {
    form: { template: `systems/${SYSTEM_ID}/templates/apps/creation.hbs`, scrollable: [".creation-body"] }
  };

  /** @override */
  get title() {
    return fmt("CANDELA.Creation.Title", { name: this.actor.name });
  }

  /** Habilidades del compendio, por origen (rol o especialidad). */
  async abilities() {
    if (this._abilities) return this._abilities;
    const pack = game.packs.get(`${SYSTEM_ID}.habilidades`);
    this._abilities = [];
    if (pack) {
      const index = await pack.getIndex({ fields: ["system.category", "system.source", "system.original", "system.description"] });
      this._abilities = index.map(e => ({
        id: e._id, name: e.name, category: e.system?.category, source: e.system?.source,
        original: e.system?.original, description: e.system?.description ?? ""
      })).sort((a, b) => a.name.localeCompare(b.name, game.i18n.lang));
    }
    return this._abilities;
  }

  /** Calcula puntuaciones finales y errores de validación a partir del estado. */
  compute() {
    const s = this.draft;
    const lim = CANDELA.limits.creation;
    const spec = CANDELA.specialties[s.specialty];
    const errors = [];
    const actions = {};
    for (const id of Object.keys(CANDELA.actions)) {
      const base = spec?.actions[id] ?? 0;
      const zero = s.zero === id ? 1 : 0;
      const extra = Math.max(0, Number(s.points[id]) || 0);
      actions[id] = { base, zero, extra, total: base + zero + extra, baseGilded: spec?.gilded === id };
    }
    const drives = {};
    for (const id of Object.keys(CANDELA.drives)) {
      const base = spec?.drives[id] ?? 0;
      const extra = Math.max(0, Number(s.drives[id]) || 0);
      drives[id] = { base, extra, total: base + extra, resistance: Math.floor((base + extra) / 3) };
    }
    const spentActions = Object.values(actions).reduce((n, a) => n + a.extra, 0);
    const spentDrives = Object.values(drives).reduce((n, d) => n + d.extra, 0);

    if (!CANDELA.roles[s.role]) errors.push(loc("CANDELA.Creation.Error.Role"));
    if (!spec || spec.role !== s.role) errors.push(loc("CANDELA.Creation.Error.Specialty"));
    if (spec) {
      if (!s.zero || actions[s.zero]?.base !== 0) errors.push(fmt("CANDELA.Creation.Error.Zero", { total: lim.freeActionPoints }));
      if (spentActions !== lim.freeActionPoints) errors.push(fmt("CANDELA.Creation.Error.ActionPoints", { spent: spentActions, total: lim.freeActionPoints }));
      if (Object.values(actions).some(a => a.total > lim.actionCap)) errors.push(fmt("CANDELA.Creation.Error.ActionCap", { cap: lim.actionCap }));
      if (spentDrives !== lim.freeDrivePoints) errors.push(fmt("CANDELA.Creation.Error.DrivePoints", { spent: spentDrives, total: lim.freeDrivePoints }));
      if (Object.values(drives).some(d => d.total > lim.driveCap)) errors.push(fmt("CANDELA.Creation.Error.DriveCap", { cap: lim.driveCap }));
      if (!s.gild || s.gild === spec.gilded) errors.push(loc("CANDELA.Creation.Error.Gild"));
    }
    return { actions, drives, spentActions, spentDrives, errors, spec };
  }

  /** @override */
  async _prepareContext(options) {
    const s = this.draft;
    const lim = CANDELA.limits.creation;
    const { actions, drives, spentActions, spentDrives, errors, spec } = this.compute();
    const all = await this.abilities();
    const abilityList = (source, selected) => all.filter(a => a.source === source && a.category !== "circle")
      .map(a => ({ ...a, selected: a.id === selected }));
    const roleAbilities = abilityList(s.role, s.roleAbility);
    const specAbilities = abilityList(s.specialty, s.specAbility);
    if (spec && all.length) {
      if (!s.roleAbility) errors.push(loc("CANDELA.Creation.Error.RoleAbility"));
      if (!s.specAbility) errors.push(loc("CANDELA.Creation.Error.SpecAbility"));
    }
    return {
      draft: s,
      roles: Object.entries(CANDELA.roles).map(([id, r]) => ({
        id, label: loc(r.label), original: r.original, hint: loc(`CANDELA.RoleHint.${id}`), selected: id === s.role
      })),
      specialties: Object.entries(CANDELA.specialties).filter(([, sp]) => sp.role === s.role).map(([id, sp]) => ({
        id, label: loc(sp.label), original: sp.original, hint: loc(`CANDELA.SpecialtyHint.${id}`), selected: id === s.specialty
      })),
      hasSpecialty: !!spec,
      driveGroups: Object.entries(CANDELA.drives).map(([did, cfg]) => ({
        id: did,
        label: loc(cfg.label),
        ...drives[did],
        over: drives[did].total > lim.driveCap,
        actions: cfg.actions.map(aid => ({
          id: aid,
          label: loc(CANDELA.actions[aid].label),
          hint: loc(CANDELA.actions[aid].hint),
          ...actions[aid],
          canZero: actions[aid].base === 0,
          isZero: s.zero === aid,
          isGild: s.gild === aid,
          over: actions[aid].total > lim.actionCap
        }))
      })),
      zeroPick: actions[s.zero]?.base === 0 ? loc(CANDELA.actions[s.zero].label) : "",
      actionPoints: { spent: spentActions, total: lim.freeActionPoints, ok: spentActions === lim.freeActionPoints },
      drivePoints: { spent: spentDrives, total: lim.freeDrivePoints, ok: spentDrives === lim.freeDrivePoints },
      limits: lim,
      roleAbilities,
      specAbilities,
      noPack: !all.length,
      keys: spec ? loc(`CANDELA.Keys.${s.specialty}`).split("|") : [],
      errors,
      valid: !errors.length
    };
  }

  /** Cambios del formulario: actualiza el estado y vuelve a pintar; con «Crear», aplica el resultado. */
  static async onSubmit(event, form, formData) {
    // Los campos van con el prefijo «draft.»: la ventana es un <form> y un campo llamado «style», «name» o «role»
    // taparía esas propiedades del elemento (element.style es donde Foundry fija la posición y el tamaño).
    const data = foundry.utils.expandObject(formData.object).draft ?? {};
    const s = this.draft;
    const roleChanged = data.role !== undefined && data.role !== s.role;
    const specChanged = data.specialty !== undefined && data.specialty !== s.specialty;
    for (const key of ["name", "pronouns", "role", "specialty", "zero", "gild", "roleAbility", "specAbility", "catalyst", "question", "style"]) {
      if (data[key] !== undefined && data[key] !== null) s[key] = data[key];
    }
    if (data.points) s.points = data.points;
    if (data.drives) Object.assign(s.drives, data.drives);
    if (roleChanged) { s.specialty = ""; s.roleAbility = ""; }
    if (roleChanged || specChanged) {
      Object.assign(s, { zero: "", points: {}, gild: "", specAbility: "" });
      s.drives = { nerve: 0, cunning: 0, intuition: 0 };
    }
    if (event?.type !== "submit") return this.render();
    return this.finish();
  }

  /** Vuelca el resultado en la ficha. */
  async finish() {
    const s = this.draft;
    const { actions, drives, errors, spec } = this.compute();
    if (errors.length) {
      ui.notifications.warn(errors[0]);
      return this.render();
    }
    const actor = this.actor;
    const system = {
      pronouns: s.pronouns ?? "",
      role: s.role,
      specialty: s.specialty,
      catalyst: s.catalyst ?? "",
      question: s.question ?? "",
      style: s.style ?? "",
      created: true,
      actions: {},
      drives: {},
      keys: loc(`CANDELA.Keys.${s.specialty}`).split("|").map(text => ({ text, done: false }))
    };
    for (const [id, a] of Object.entries(actions)) system.actions[id] = { value: a.total, gilded: id === spec.gilded || id === s.gild };
    for (const [id, d] of Object.entries(drives)) system.drives[id] = { value: d.total, max: d.total, resistance: d.resistance };
    await actor.update({ name: String(s.name ?? "").trim() || actor.name, system });

    const pack = game.packs.get(`${SYSTEM_ID}.habilidades`);
    const items = [];
    for (const id of [s.roleAbility, s.specAbility]) {
      if (!id || !pack) continue;
      const doc = await pack.getDocument(id);
      if (doc && !actor.hasAbility(doc.system.original)) items.push(doc.toObject());
    }
    if (items.length) await actor.createEmbeddedDocuments("Item", items);
    ui.notifications.info(fmt("CANDELA.Creation.Done", { name: actor.name }));
    await this.close();
    actor.sheet.render({ force: true });
  }
}

/** Abre el asistente para un investigador; si no se indica ninguno, crea uno nuevo. */
export async function createCharacter(actor = null) {
  if (actor && actor.type !== "character") actor = null;
  if (!actor) {
    if (!game.user.can("ACTOR_CREATE")) { ui.notifications.warn(loc("CANDELA.Warn.CannotCreate")); return null; }
    actor = await Actor.implementation.create({ name: loc("CANDELA.Creation.NewName"), type: "character" });
    if (!actor) return null;
  }
  if (!actor.isOwner) { ui.notifications.warn(loc("CANDELA.Warn.NotOwner")); return null; }
  if (actor.system.created) {
    const ok = await foundry.applications.api.DialogV2.confirm({
      window: { title: loc("CANDELA.Creation.Open") },
      content: `<p>${loc("CANDELA.Creation.Overwrite")}</p>`,
      rejectClose: false
    });
    if (!ok) return null;
  }
  const app = new CharacterCreation(actor);
  app.render({ force: true });
  return app;
}
