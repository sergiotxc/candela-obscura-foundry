import { CANDELA } from "../config.mjs";
import { postCard, esc } from "../helpers/chat.mjs";

/**
 * Documento Item de Candela Obscura (habilidades y equipo).
 */
export class CandelaItem extends Item {
  /** Texto corto con la procedencia en el libro. */
  get reference() {
    const parts = [];
    if (this.system.original) parts.push(this.system.original);
    if (this.system.page) parts.push(game.i18n.localize("CANDELA.Page", { page: this.system.page }));
    return parts.join(" · ");
  }

  /** ¿Tiene usos limitados? */
  get hasUses() {
    return (this.system.uses?.max ?? 0) > 0;
  }

  /**
   * Usa el objeto: descuenta un uso si los tiene y lo muestra en el chat.
   * En el equipo de un investigador, además lo marca como llevado (p. 14).
   */
  async use() {
    const update = {};
    if (this.hasUses) {
      if (this.system.uses.value < 1) {
        ui.notifications.warn(game.i18n.localize("CANDELA.Warn.NoUses", { name: this.name }));
        return null;
      }
      update["system.uses.value"] = this.system.uses.value - 1;
    }
    if (this.type === "gear" && this.actor?.type === "character" && !this.system.marked) {
      if (!this.system.free && this.actor.gearUsed >= this.actor.system.gearSlots) {
        ui.notifications.warn(game.i18n.localize("CANDELA.Warn.GearFull"));
        return null;
      }
      update["system.marked"] = true;
    }
    if (this.isOwner && !foundry.utils.isEmpty(update)) await this.update(update);
    return this.toChat();
  }

  /** Muestra el objeto en el chat. */
  async toChat() {
    const TextEditor = foundry.applications.ux.TextEditor.implementation;
    const description = await TextEditor.enrichHTML(this.system.description ?? "", { relativeTo: this });
    let content = "";
    if (this.type === "gear" && this.system.effect) content += `<p class="effect"><strong>${esc(this.system.effect)}</strong></p>`;
    content += description;
    if (this.hasUses) {
      const per = this.type === "ability" ? game.i18n.localize(CANDELA.usePeriods[this.system.uses.per] ?? "") : "";
      content += `<p class="uses">${game.i18n.localize("CANDELA.Uses.Left", {
        value: this.system.uses.value, max: this.system.uses.max
      })} ${esc(per)}</p>`;
    }
    if (this.reference) content += `<p class="reference">${esc(this.reference)}</p>`;
    return postCard({ actor: this.actor, title: this.name, content, cls: this.type });
  }
}
