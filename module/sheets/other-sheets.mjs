import { CANDELA } from "../config.mjs";
import { CandelaActorSheet, tpl, toggleTo } from "./base-sheet.mjs";

const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ItemSheetV2 } = foundry.applications.sheets;
const loc = key => game.i18n.localize(key);
const range = n => Array.from({ length: n }, (_, i) => i + 1);

/* -------------------------------------------- */
/*  Ficha de círculo                            */
/* -------------------------------------------- */

export class CircleSheet extends CandelaActorSheet {
  static DEFAULT_OPTIONS = {
    classes: ["circle"],
    window: { resizable: true },
    position: { width: 820, height: 780 },
    actions: {
      setIllumination: CircleSheet.onSetIllumination,
      setResource: CircleSheet.onSetResource,
      setResourceMax: CircleSheet.onSetResourceMax,
      setStamina: CircleSheet.onSetStamina,
      setupResources: CircleSheet.onSetupResources,
      refillResources: CircleSheet.onRefillResources,
      removeMember: CircleSheet.onRemoveMember,
      closeAssignment: CircleSheet.onCloseAssignment,
      circleWizard: CircleSheet.onCircleWizard,
      rollCircleQuestion: CircleSheet.onRollCircleQuestion
    }
  };

  static PARTS = {
    header: { template: tpl("actor/circle-header.hbs") },
    tabs: { template: "templates/generic/tab-navigation.hbs" },
    main: { template: tpl("actor/circle-main.hbs"), scrollable: [""] },
    abilities: { template: tpl("actor/circle-abilities.hbs"), scrollable: [""] },
    gear: { template: tpl("actor/circle-gear.hbs"), scrollable: [""] },
    notes: { template: tpl("actor/circle-history.hbs"), scrollable: [""] }
  };

  static TABS = {
    primary: {
      tabs: [{ id: "main" }, { id: "abilities" }, { id: "gear" }, { id: "notes" }],
      initial: "main",
      labelPrefix: "CANDELA.CircleTab"
    }
  };

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const actor = this.document;
    const sys = actor.system;
    context.tabs = this._prepareTabs("primary");

    const { max, milestones } = CANDELA.illumination;
    context.illumination = range(max).map(n => ({
      n,
      filled: n <= sys.illumination.value,
      milestone: milestones.includes(n),
      angle: Math.round((360 / max) * (n - 0.5))
    }));

    context.resources = Object.entries(CANDELA.resources).map(([id, cfg]) => {
      const r = sys.resources[id];
      return {
        id, label: loc(cfg.label), hint: loc(cfg.hint), icon: cfg.icon, value: r.value, max: r.max,
        cells: range(CANDELA.limits.resourceMax).map(n => ({ n, filled: n <= r.value, available: n <= r.max, gap: n % 3 === 0 }))
      };
    });
    context.hasStamina = actor.hasAbility("Stamina Training");
    context.stamina = range(CANDELA.limits.staminaDice).map(n => ({ n, filled: n <= sys.staminaDice }));

    context.members = actor.members.map(m => ({
      id: m.id,
      name: m.name,
      img: m.img,
      specialty: CANDELA.specialties[m.system.specialty] ? loc(CANDELA.specialties[m.system.specialty].label) : "",
      marks: Object.entries(CANDELA.marks).map(([id, cfg]) => ({ id, label: loc(cfg.label), value: m.system.marks[id].value })),
      drives: Object.entries(CANDELA.drives).map(([id, cfg]) => ({ id, label: loc(cfg.label), value: m.system.drives[id].value, max: m.system.drives[id].max })),
      scars: m.system.scars.length
    }));

    const byName = (a, b) => a.name.localeCompare(b.name, game.i18n.lang);
    context.abilities = [];
    for (const item of actor.items.filter(i => i.type === "ability").sort(byName)) context.abilities.push(await this.itemContext(item));
    context.gear = [];
    for (const item of actor.items.filter(i => i.type === "gear").sort(byName)) context.gear.push(await this.itemContext(item));
    context.enrichedNotes = await this.enrich(sys.notes);
    return context;
  }

  /** La ficha muestra datos de los miembros: se refresca cuando cambian. */
  isRelated(actor) {
    return this.document.system.members.includes(actor.id);
  }

  /* -------------------------------------------- */

  static async onSetIllumination(event, target) {
    const n = Number(target.dataset.n);
    return this.document.update({ "system.illumination.value": toggleTo(this.document.system.illumination.value, n) });
  }

  static async onSetResource(event, target) {
    const { resource } = target.dataset;
    const n = Number(target.dataset.n);
    const r = this.document.system.resources[resource];
    return this.document.update({ [`system.resources.${resource}.value`]: Math.min(r.max, toggleTo(r.value, n)) });
  }

  static async onSetResourceMax(event, target) {
    const { resource } = target.dataset;
    const n = Number(target.dataset.n);
    const r = this.document.system.resources[resource];
    const max = toggleTo(r.max, n);
    return this.document.update({
      [`system.resources.${resource}.max`]: max,
      [`system.resources.${resource}.value`]: Math.min(r.value, max)
    });
  }

  static async onSetStamina(event, target) {
    const n = Number(target.dataset.n);
    return this.document.update({ "system.staminaDice": toggleTo(this.document.system.staminaDice, n) });
  }

  static async onSetupResources() { return game.candela.setupResources(this.document); }
  static async onRefillResources() { return game.candela.refillResources(this.document); }
  static async onCloseAssignment() { return game.candela.closeAssignment({ circle: this.document }); }
  static async onCircleWizard() { return game.candela.createCircle(this.document); }
  static async onRollCircleQuestion() { return game.candela.rollCircleQuestion(this.document); }

  static async onRemoveMember(event, target) {
    const id = target.dataset.actorId;
    const members = this.document.system.members.filter(m => m !== id);
    const gear = this.document.items.filter(i => i.type === "gear" && i.system.holder === id).map(i => ({ _id: i.id, "system.holder": "" }));
    if (gear.length) await this.document.updateEmbeddedDocuments("Item", gear);
    return this.document.update({ "system.members": members });
  }

  /* -------------------------------------------- */

  /** Soltar un investigador sobre el círculo lo añade como miembro. */
  /** @override */
  async _onDropActor(event, actor) {
    if (actor?.type !== "character" || !this.document.isOwner) return null;
    return game.candela.joinCircle(actor, this.document);
  }

  /** @override */
  async _onDropItem(event, item) {
    if (item.type === "ability" && item.system.category !== "circle") {
      ui.notifications.warn(loc("CANDELA.Warn.NotCircleAbility"));
      return null;
    }
    const created = await super._onDropItem(event, item);
    // Stamina Training: tres dados dorados al empezar cada encargo (p. 41).
    if (created?.type === "ability" && created.system.original === "Stamina Training") {
      await this.document.update({ "system.staminaDice": CANDELA.limits.staminaDice });
    }
    // One Last Run: el siguiente encargo es el último y el avance da las cuatro opciones (p. 41).
    if (created?.type === "ability" && created.system.original === "One Last Run") {
      await this.document.update({ "system.lastRun": true });
    }
    return created;
  }
}

/* -------------------------------------------- */
/*  Ficha de PNJ                                */
/* -------------------------------------------- */

export class NpcSheet extends CandelaActorSheet {
  static DEFAULT_OPTIONS = {
    classes: ["npc"],
    window: { resizable: true },
    position: { width: 640, height: 640 }
  };

  static PARTS = {
    body: { template: tpl("actor/npc.hbs"), scrollable: [".npc-body"] }
  };

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const sys = this.document.system;
    context.kinds = Object.entries(CANDELA.npcKinds).map(([id, label]) => ({ id, label: loc(label), selected: id === sys.kind }));
    context.harm = Object.entries(CANDELA.marks).map(([id, cfg]) => ({ id, label: loc(cfg.label), value: sys.harm[id] }));
    context.enrichedNotes = await this.enrich(sys.notes);
    return context;
  }

  /** @override */
  get acceptedItemTypes() { return []; }
}

/* -------------------------------------------- */
/*  Ficha de objeto                             */
/* -------------------------------------------- */

export class CandelaItemSheet extends HandlebarsApplicationMixin(ItemSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["candela-obscura", "sheet", "item"],
    position: { width: 560, height: 620 },
    window: { resizable: true },
    form: { submitOnChange: true, closeOnSubmit: false },
    actions: { pickImage: CandelaItemSheet.onPickImage }
  };

  static PARTS = {
    body: { template: tpl("item/item.hbs"), scrollable: [""] }
  };

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const item = this.document;
    const sys = item.system;
    const isAbility = item.type === "ability";
    const cats = isAbility ? CANDELA.abilityCategories : CANDELA.gearCategories;
    const TextEditor = foundry.applications.ux.TextEditor.implementation;
    const sources = [
      ...Object.entries(CANDELA.roles).map(([id, r]) => ({ id, label: `${loc("CANDELA.Sheet.Role")}: ${loc(r.label)}` })),
      ...Object.entries(CANDELA.specialties).map(([id, s]) => ({ id, label: `${loc("CANDELA.Sheet.Specialty")}: ${loc(s.label)}` }))
    ].map(s => ({ ...s, selected: s.id === sys.source }));
    return Object.assign(context, {
      item,
      system: sys,
      editable: this.isEditable,
      isGM: game.user.isGM,
      isAbility,
      categories: Object.entries(cats).map(([id, label]) => ({ id, label: loc(label), selected: id === sys.category })),
      sources,
      periods: Object.entries(CANDELA.usePeriods).map(([id, label]) => ({ id, label: loc(label), selected: id === (sys.uses?.per ?? "") })),
      enrichedDescription: await TextEditor.enrichHTML(sys.description ?? "", { relativeTo: item })
    });
  }

  static async onPickImage() {
    if (!this.isEditable) return;
    const FilePicker = foundry.applications.apps.FilePicker.implementation;
    return new FilePicker({
      type: "image",
      current: this.document.img,
      callback: path => this.document.update({ img: path })
    }).browse();
  }
}
