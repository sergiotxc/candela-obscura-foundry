import { CANDELA } from "../config.mjs";
import { CandelaActorSheet, tpl, toggleTo } from "./base-sheet.mjs";

const loc = key => game.i18n.localize(key);

/**
 * Ficha de investigador.
 */
export class CharacterSheet extends CandelaActorSheet {
  static DEFAULT_OPTIONS = {
    classes: ["character"],
    window: { resizable: true },
    position: { width: 880, height: 800 },
    actions: {
      rollAction: CharacterSheet.onRollAction,
      setDrive: CharacterSheet.onSetDrive,
      setDriveMax: CharacterSheet.onSetDriveMax,
      setResistance: CharacterSheet.onSetResistance,
      setRating: CharacterSheet.onSetRating,
      toggleGilded: CharacterSheet.onToggleGilded,
      setMark: CharacterSheet.onSetMark,
      toggleLock: CharacterSheet.onToggleLock,
      toggleIncapacitated: CharacterSheet.onToggleIncapacitated,
      toggleMarked: CharacterSheet.onToggleMarked,
      releaseCircleGear: CharacterSheet.onReleaseCircleGear,
      healScar: CharacterSheet.onHealScar,
      rollRelationship: CharacterSheet.onRollRelationship,
      setTrain: CharacterSheet.onSetTrain,
      wizard: CharacterSheet.onWizard,
      takeMarks: CharacterSheet.onTakeMarks,
      addScar: CharacterSheet.onAddScar,
      downtime: CharacterSheet.onDowntime,
      advance: CharacterSheet.onAdvance,
      assist: CharacterSheet.onAssist,
      resetKeys: CharacterSheet.onResetKeys
    }
  };

  static PARTS = {
    header: { template: tpl("actor/character-header.hbs") },
    tabs: { template: "templates/generic/tab-navigation.hbs" },
    main: { template: tpl("actor/character-main.hbs"), scrollable: [""] },
    abilities: { template: tpl("actor/character-abilities.hbs"), scrollable: [""] },
    gear: { template: tpl("actor/character-gear.hbs"), scrollable: [""] },
    bonds: { template: tpl("actor/character-bonds.hbs"), scrollable: [""] },
    notes: { template: tpl("actor/notes.hbs"), scrollable: [""] }
  };

  static TABS = {
    primary: {
      tabs: [{ id: "main" }, { id: "abilities" }, { id: "gear" }, { id: "bonds" }, { id: "notes" }],
      initial: "main",
      labelPrefix: "CANDELA.Tab"
    }
  };

  /** Bloqueo de edición de puntuaciones, máximos y dorados. Se desbloquea con el candado. */
  _locked = null;

  get locked() {
    if (this._locked === null) this._locked = this.document.system.created;
    return this._locked;
  }

  /** Refresca la ficha cuando cambia un círculo (habilidades y equipo compartidos). */
  isRelated(actor) {
    return actor.type === "circle";
  }

  /* -------------------------------------------- */

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const actor = this.document;
    const sys = actor.system;
    context.tabs = this._prepareTabs("primary");
    context.locked = this.locked;
    context.circle = actor.circle;

    const role = CANDELA.roles[sys.role];
    const spec = CANDELA.specialties[sys.specialty];
    context.roleLabel = role ? loc(role.label) : "";
    context.roleOriginal = role?.original ?? "";
    context.specialtyLabel = spec ? loc(spec.label) : "";
    context.specialtyOriginal = spec?.original ?? "";
    context.roles = Object.entries(CANDELA.roles).map(([id, r]) => ({ id, label: loc(r.label), selected: id === sys.role }));
    context.specialties = Object.entries(CANDELA.specialties)
      .filter(([, s]) => !sys.role || s.role === sys.role)
      .map(([id, s]) => ({ id, label: loc(s.label), selected: id === sys.specialty }));

    const range = n => Array.from({ length: n }, (_, i) => i + 1);

    // Impulsos, resistencias y acciones.
    context.drives = Object.entries(CANDELA.drives).map(([id, cfg]) => {
      const d = sys.drives[id];
      return {
        id,
        label: loc(cfg.label),
        value: d.value,
        max: d.max,
        cells: range(CANDELA.limits.driveMax).map(n => ({ n, filled: n <= d.value, available: n <= d.max, gap: n % 3 === 0 })),
        resistance: range(3).map(n => ({ n, available: n <= d.resistanceMax, filled: n <= d.resistance })),
        resistanceValue: d.resistance,
        resistanceMax: d.resistanceMax,
        actions: cfg.actions.map(aid => {
          const a = sys.actions[aid];
          return {
            id: aid,
            label: loc(CANDELA.actions[aid].label),
            hint: loc(CANDELA.actions[aid].hint),
            value: a.value,
            gilded: a.gilded,
            dots: range(CANDELA.limits.actionMax).map(n => ({ n, filled: n <= a.value }))
          };
        })
      };
    });

    // Marcas y cicatrices.
    context.marks = Object.entries(CANDELA.marks).map(([id, cfg]) => ({
      id,
      label: loc(cfg.label),
      hint: loc(cfg.hint),
      value: sys.marks[id].value,
      pips: range(CANDELA.limits.marksMax).map(n => ({ n, filled: n <= sys.marks[id].value }))
    }));
    const healMax = game.settings.get("candela-obscura", "scarHealTrack");
    const actionOptions = selected => Object.entries(CANDELA.actions)
      .map(([id, a]) => ({ id, label: loc(a.label), selected: id === selected }));
    context.scars = sys.scars.map((s, index) => ({
      ...s,
      index,
      types: Object.entries(CANDELA.marks).map(([id, m]) => ({ id, label: loc(m.label), selected: id === s.type })),
      fromOptions: actionOptions(s.from),
      toOptions: actionOptions(s.to),
      healMax,
      healPips: healMax ? range(healMax).map(n => ({ n, filled: n <= s.healing })) : null
    }));
    context.scarCount = sys.scars.length;
    context.fatal = sys.fatal;

    // Habilidades y equipo.
    const abilities = [];
    for (const item of actor.items.filter(i => i.type === "ability")) abilities.push(await this.itemContext(item));
    const byName = (a, b) => a.name.localeCompare(b.name, game.i18n.lang);
    context.abilityGroups = [
      { category: "role", label: loc("CANDELA.Ability.RoleAbilities"), items: abilities.filter(a => a.system.category === "role").sort(byName) },
      { category: "specialty", label: loc("CANDELA.Ability.SpecialtyAbilities"), items: abilities.filter(a => a.system.category !== "role").sort(byName) }
    ];
    context.circleAbilities = [];
    for (const item of context.circle?.items.filter(i => i.type === "ability") ?? []) {
      context.circleAbilities.push(await this.itemContext(item));
    }

    context.gear = [];
    for (const item of actor.items.filter(i => i.type === "gear").sort(byName)) context.gear.push(await this.itemContext(item));
    context.circleGear = [];
    for (const item of context.circle?.items.filter(i => i.type === "gear" && i.system.holder === actor.id) ?? []) {
      context.circleGear.push(await this.itemContext(item));
    }
    context.gearUsed = actor.gearUsed;
    context.gearSlots = sys.gearSlots;
    context.gearPips = range(Math.max(sys.gearSlots, actor.gearUsed)).map(n => ({ n, filled: n <= actor.gearUsed }));
    context.gearOver = actor.gearUsed > sys.gearSlots;

    // Vínculos.
    context.relationships = sys.relationships.map((r, index) => ({
      ...r,
      index,
      types: Object.entries(CANDELA.relationships).map(([id, page]) => ({
        id, label: loc(`CANDELA.Relationship.${id}`), selected: id === r.type, page
      })),
      page: CANDELA.relationships[r.type] ?? null
    }));
    context.keys = sys.keys.map((k, index) => ({ ...k, index }));
    context.enrichedNotes = await this.enrich(sys.notes);
    return context;
  }

  /* -------------------------------------------- */
  /*  Acciones de la ficha                        */
  /* -------------------------------------------- */

  static async onRollAction(event, target) {
    const actionId = target.closest("[data-action-id]")?.dataset.actionId ?? target.dataset.dragAction;
    return game.candela.rollAction(actionId, { actor: this.document });
  }

  static async onSetDrive(event, target) {
    const { drive } = target.dataset;
    const n = Number(target.dataset.n);
    const d = this.document.system.drives[drive];
    const value = Math.min(d.max, toggleTo(d.value, n));
    return this.document.update({ [`system.drives.${drive}.value`]: value });
  }

  static async onSetDriveMax(event, target) {
    if (this.locked) return ui.notifications.info(loc("CANDELA.Sheet.LockedInfo"));
    const { drive } = target.dataset;
    const n = Number(target.dataset.n);
    const d = this.document.system.drives[drive];
    const max = toggleTo(d.max, n);
    return this.document.update({
      [`system.drives.${drive}.max`]: max,
      [`system.drives.${drive}.value`]: Math.min(d.value, max),
      [`system.drives.${drive}.resistance`]: Math.min(d.resistance, Math.floor(max / 3))
    });
  }

  static async onSetResistance(event, target) {
    const { drive } = target.dataset;
    const n = Number(target.dataset.n);
    const d = this.document.system.drives[drive];
    if (n > d.resistanceMax) return;
    return this.document.update({ [`system.drives.${drive}.resistance`]: toggleTo(d.resistance, n) });
  }

  static async onSetRating(event, target) {
    if (this.locked) return ui.notifications.info(loc("CANDELA.Sheet.LockedInfo"));
    const id = target.closest("[data-action-id]").dataset.actionId;
    const n = Number(target.dataset.n);
    return this.document.update({ [`system.actions.${id}.value`]: toggleTo(this.document.system.actions[id].value, n) });
  }

  static async onToggleGilded(event, target) {
    if (this.locked) return ui.notifications.info(loc("CANDELA.Sheet.LockedInfo"));
    const id = target.closest("[data-action-id]").dataset.actionId;
    return this.document.update({ [`system.actions.${id}.gilded`]: !this.document.system.actions[id].gilded });
  }

  static async onSetMark(event, target) {
    const { mark } = target.dataset;
    const n = Number(target.dataset.n);
    return this.document.update({ [`system.marks.${mark}.value`]: toggleTo(this.document.system.marks[mark].value, n) });
  }

  static async onToggleLock() {
    this._locked = !this.locked;
    return this.render();
  }

  static async onToggleIncapacitated() {
    return this.document.update({ "system.incapacitated": !this.document.system.incapacitated });
  }

  /** Marca o libera una pieza de equipo respetando el límite de huecos (p. 14). */
  static async onToggleMarked(event, target) {
    const item = this.getItem(target);
    if (!item) return;
    const actor = this.document;
    if (!item.system.marked && !item.system.free && actor.gearUsed >= actor.system.gearSlots) {
      return ui.notifications.warn(loc("CANDELA.Warn.GearFull"));
    }
    return item.update({ "system.marked": !item.system.marked });
  }

  static async onReleaseCircleGear(event, target) {
    const item = this.document.circle?.items.get(target.closest("[data-circle-item-id]")?.dataset.circleItemId);
    if (!item) return;
    if (!item.isOwner) return ui.notifications.warn(loc("CANDELA.Warn.CircleOwner"));
    return item.update({ "system.holder": "" });
  }

  static async onHealScar(event, target) {
    const index = Number(target.closest("[data-index]").dataset.index);
    const n = Number(target.dataset.n);
    const scars = this.document.system.toObject().scars;
    scars[index].healing = toggleTo(scars[index].healing, n);
    return this.document.update({ "system.scars": scars });
  }

  /** Tira 1d6 para elegir la pregunta de una relación (p. 33). */
  static async onRollRelationship(event, target) {
    const index = Number(target.closest("[data-index]").dataset.index);
    const rel = this.document.system.relationships[index];
    if (!rel?.type) return ui.notifications.warn(loc("CANDELA.Relationship.PickType"));
    const roll = await new Roll("1d6").evaluate();
    return roll.toMessage({
      speaker: ChatMessage.implementation.getSpeaker({ actor: this.document }),
      flavor: game.i18n.localize("CANDELA.Relationship.RollFlavor", {
        type: loc(`CANDELA.Relationship.${rel.type}`),
        name: Handlebars.escapeExpression(rel.name || "…"),
        n: roll.total,
        page: CANDELA.relationships[rel.type]
      })
    });
  }

  static async onSetTrain(event, target) {
    const delta = Number(target.dataset.delta) || 0;
    return this.document.update({ "system.trainDice": Math.max(0, this.document.system.trainDice + delta) });
  }

  static async onResetKeys() {
    const keys = this.document.system.toObject().keys.map(k => ({ ...k, done: false }));
    return this.document.update({ "system.keys": keys });
  }

  static async onWizard() { return game.candela.createCharacter(this.document); }
  static async onTakeMarks() { return game.candela.takeMarks({ actor: this.document }); }
  static async onAddScar() { return game.candela.scarDialog(this.document, { type: "body", manual: true }); }
  static async onDowntime() { return game.candela.downtime({ actor: this.document }); }
  static async onAdvance() { return game.candela.advance({ actor: this.document }); }
  static async onAssist() { return game.candela.assistAlly({ actor: this.document }); }

  /* -------------------------------------------- */
  /*  Soltar documentos                           */
  /* -------------------------------------------- */

  /** Soltar un círculo sobre la ficha une al investigador a ese círculo. */
  /** @override */
  async _onDropActor(event, actor) {
    if (actor?.type !== "circle") return null;
    if (!actor.isOwner) { ui.notifications.warn(loc("CANDELA.Warn.CircleOwner")); return null; }
    return game.candela.joinCircle(this.document, actor);
  }

  /** @override */
  async _onDropItem(event, item) {
    if (item.type === "ability" && item.system.category === "circle") {
      ui.notifications.warn(loc("CANDELA.Warn.CircleAbility"));
      return null;
    }
    return super._onDropItem(event, item);
  }
}
