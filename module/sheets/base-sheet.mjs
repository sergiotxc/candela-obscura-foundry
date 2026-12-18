import { SYSTEM_ID } from "../config.mjs";

const { HandlebarsApplicationMixin, DialogV2 } = foundry.applications.api;
const { ActorSheetV2 } = foundry.applications.sheets;

export const tpl = path => `systems/${SYSTEM_ID}/templates/${path}`;

/** Activa o desactiva un valor de casilla: pulsar la casilla ya rellena la vacía. */
export const toggleTo = (current, n) => (current === n ? n - 1 : n);

/**
 * Comportamiento común de las fichas de actor de Candela Obscura.
 */
export class CandelaActorSheet extends HandlebarsApplicationMixin(ActorSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["candela-obscura", "sheet", "actor"],
    window: { resizable: true },
    form: { submitOnChange: true, closeOnSubmit: false },
    actions: {
      pickImage: CandelaActorSheet.onPickImage,
      itemCreate: CandelaActorSheet.onItemCreate,
      itemEdit: CandelaActorSheet.onItemEdit,
      itemDelete: CandelaActorSheet.onItemDelete,
      itemUse: CandelaActorSheet.onItemUse,
      itemChat: CandelaActorSheet.onItemChat,
      itemUses: CandelaActorSheet.onItemUses,
      openPack: CandelaActorSheet.onOpenPack,
      openActor: CandelaActorSheet.onOpenActor,
      arrayAdd: CandelaActorSheet.onArrayAdd,
      arrayDelete: CandelaActorSheet.onArrayDelete
    }
  };

  /* -------------------------------------------- */
  /*  Contexto                                    */
  /* -------------------------------------------- */

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const actor = this.document;
    return Object.assign(context, {
      actor,
      system: actor.system,
      owner: actor.isOwner,
      editable: this.isEditable,
      isGM: game.user.isGM,
      config: CONFIG.CANDELA
    });
  }

  /** @override */
  async _preparePartContext(partId, context, options) {
    context = await super._preparePartContext(partId, context, options);
    if (context.tabs && partId in context.tabs) context.tab = context.tabs[partId];
    return context;
  }

  /** Texto enriquecido para un campo HTML. */
  async enrich(html) {
    const TextEditor = foundry.applications.ux.TextEditor.implementation;
    return TextEditor.enrichHTML(html ?? "", { relativeTo: this.document, secrets: this.document.isOwner });
  }

  /** Datos de un objeto para las listas de la ficha. */
  async itemContext(item) {
    return {
      id: item.id,
      uuid: item.uuid,
      name: item.name,
      img: item.img,
      system: item.system,
      reference: item.reference,
      hasUses: item.hasUses,
      description: await this.enrich(item.system.description)
    };
  }

  /* -------------------------------------------- */
  /*  Refresco por cambios en actores relacionados */
  /* -------------------------------------------- */

  /** ¿Debe refrescarse esta ficha cuando cambia ese otro actor? */
  isRelated(actor) { return false; }

  /** @override */
  async _onFirstRender(context, options) {
    await super._onFirstRender(context, options);
    const refresh = foundry.utils.debounce(() => { if (this.rendered) this.render(); }, 100);
    const check = doc => {
      const actor = doc.documentName === "Item" ? doc.parent : doc;
      if (actor?.documentName === "Actor" && actor.id !== this.document.id && this.isRelated(actor)) refresh();
    };
    this._relatedHooks = ["updateActor", "createItem", "updateItem", "deleteItem"].map(h => [h, Hooks.on(h, check)]);
  }

  /** @override */
  _onClose(options) {
    super._onClose(options);
    for (const [hook, id] of this._relatedHooks ?? []) Hooks.off(hook, id);
    this._relatedHooks = null;
  }

  /* -------------------------------------------- */
  /*  Eventos                                     */
  /* -------------------------------------------- */

  /** @override */
  async _onRender(context, options) {
    await super._onRender(context, options);
    const root = this.element;

    // Campos de listas (cicatrices, relaciones, claves...): se guardan a mano porque son arrays.
    for (const input of root.querySelectorAll("[data-array]")) {
      input.addEventListener("change", event => {
        event.stopPropagation();
        this.#onArrayChange(event.currentTarget);
      });
    }
    // Campos de objetos incrustados editables en línea.
    for (const input of root.querySelectorAll("[data-item-field]")) {
      input.addEventListener("change", event => {
        event.stopPropagation();
        const el = event.currentTarget;
        const item = this.document.items.get(el.closest("[data-item-id]")?.dataset.itemId);
        if (!item) return;
        const value = el.type === "checkbox" ? el.checked : (el.type === "number" ? Number(el.value) || 0 : el.value);
        item.update({ [el.dataset.itemField]: value });
      });
    }
    if (!this.isEditable) return;

    // Arrastre de objetos y de acciones a la barra de macros.
    for (const el of root.querySelectorAll("[data-item-id].draggable, [data-drag-action]")) {
      el.setAttribute("draggable", "true");
      el.addEventListener("dragstart", event => {
        let data = null;
        if (el.dataset.dragAction) {
          data = { type: "CandelaAction", action: el.dataset.dragAction, actorId: this.document.id };
        } else {
          const item = this.document.items.get(el.dataset.itemId);
          if (item) data = item.toDragData();
        }
        if (data) event.dataTransfer.setData("text/plain", JSON.stringify(data));
      });
    }
  }

  /** Guarda el cambio de un campo perteneciente a un elemento de un array del sistema. */
  async #onArrayChange(el) {
    const key = el.dataset.array;
    const index = Number(el.closest("[data-index]")?.dataset.index);
    const field = el.dataset.field;
    const list = this.document.system.toObject()[key];
    if (!Array.isArray(list) || !list[index]) return;
    let value = el.type === "checkbox" ? el.checked : el.value;
    if (el.type === "number") value = Number(value) || 0;
    list[index][field] = value;
    await this.document.update({ [`system.${key}`]: list });
  }

  static async onArrayAdd(event, target) {
    const key = target.dataset.array;
    const list = this.document.system.toObject()[key] ?? [];
    list.push({});
    await this.document.update({ [`system.${key}`]: list });
  }

  static async onArrayDelete(event, target) {
    const key = target.dataset.array;
    const index = Number(target.closest("[data-index]")?.dataset.index);
    const list = this.document.system.toObject()[key] ?? [];
    list.splice(index, 1);
    await this.document.update({ [`system.${key}`]: list });
  }

  static async onPickImage(event, target) {
    if (!this.isEditable) return;
    const FilePicker = foundry.applications.apps.FilePicker.implementation;
    const picker = new FilePicker({
      type: "image",
      current: this.document.img,
      callback: path => this.document.update({ img: path })
    });
    return picker.browse();
  }

  /** Objeto incrustado al que se refiere un elemento de la ficha. */
  getItem(target) {
    const id = target.closest("[data-item-id]")?.dataset.itemId;
    return this.document.items.get(id) ?? null;
  }

  static async onItemCreate(event, target) {
    const type = target.dataset.type;
    const system = {};
    if (target.dataset.category) system.category = target.dataset.category;
    const name = game.i18n.localize(type === "ability" ? "CANDELA.Ability.New" : "CANDELA.Gear.New");
    const [item] = await this.document.createEmbeddedDocuments("Item", [{ name, type, system }]);
    item?.sheet.render({ force: true });
  }

  static async onItemEdit(event, target) {
    this.getItem(target)?.sheet.render({ force: true });
  }

  static async onItemDelete(event, target) {
    const item = this.getItem(target);
    if (!item) return;
    const ok = await DialogV2.confirm({
      window: { title: game.i18n.localize("CANDELA.Delete") },
      content: `<p>${game.i18n.localize("CANDELA.DeleteConfirm", { name: Handlebars.escapeExpression(item.name) })}</p>`,
      rejectClose: false
    });
    if (ok) await item.delete();
  }

  static async onItemUse(event, target) {
    return this.getItem(target)?.use();
  }

  static async onItemChat(event, target) {
    return this.getItem(target)?.toChat();
  }

  /** Suma o resta un uso con los botones +/-. */
  static async onItemUses(event, target) {
    const item = this.getItem(target);
    if (!item) return;
    const delta = Number(target.dataset.delta) || 0;
    const value = Math.clamp(item.system.uses.value + delta, 0, item.system.uses.max);
    await item.update({ "system.uses.value": value });
  }

  static async onOpenPack(event, target) {
    const pack = game.packs.get(`${SYSTEM_ID}.${target.dataset.pack}`);
    if (pack) pack.render(true);
  }

  static async onOpenActor(event, target) {
    const actor = game.actors.get(target.dataset.actorId);
    actor?.sheet.render({ force: true });
  }

  /* -------------------------------------------- */
  /*  Soltar documentos                           */
  /* -------------------------------------------- */

  /** Tipos de objeto admitidos por esta ficha. */
  get acceptedItemTypes() { return ["ability", "gear"]; }

  /** @override */
  async _onDropItem(event, item) {
    if (!this.document.isOwner) return null;
    if (!this.acceptedItemTypes.includes(item.type)) return null;
    return super._onDropItem(event, item);
  }
}
