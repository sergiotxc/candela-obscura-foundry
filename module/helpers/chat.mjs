import { SYSTEM_ID } from "../config.mjs";

/** Escapa texto para insertarlo en HTML. */
export function esc(text) {
  return Handlebars.escapeExpression(String(text ?? ""));
}

/** Publica una tarjeta sencilla en el chat. */
export async function postCard({ actor = null, title = "", content = "", cls = "", flags = {} } = {}) {
  const html = `<div class="candela-card ${cls}"><header class="card-header"><h3>${esc(title)}</h3></header>`
    + `<div class="card-body">${content}</div></div>`;
  return ChatMessage.implementation.create({
    speaker: ChatMessage.implementation.getSpeaker({ actor }),
    content: html,
    flags: { [SYSTEM_ID]: flags }
  });
}

/** Renderiza una plantilla Handlebars del sistema. */
export function render(path, data) {
  return foundry.applications.handlebars.renderTemplate(`systems/${SYSTEM_ID}/templates/${path}`, data);
}

/** Lee un formulario de diálogo como objeto. */
export function formData(form) {
  const fd = new foundry.applications.ux.FormDataExtended(form);
  return foundry.utils.expandObject(fd.object);
}

/** Investigador sobre el que actúa una macro: ficha indicada, ficha seleccionada o personaje asignado. */
export function resolveCharacter(actor = null) {
  if (actor?.type === "character") return actor;
  const controlled = canvas?.tokens?.controlled?.map(t => t.actor).find(a => a?.type === "character");
  if (controlled) return controlled;
  if (game.user.character?.type === "character") return game.user.character;
  const owned = game.actors.filter(a => a.type === "character" && a.isOwner);
  if (owned.length === 1) return owned[0];
  ui.notifications.warn(game.i18n.localize("CANDELA.Warn.NoCharacter"));
  return null;
}

/** Círculo sobre el que actúa una macro. */
export function resolveCircle(actor = null) {
  if (actor?.type === "circle") return actor;
  if (actor?.type === "character" && actor.circle) return actor.circle;
  const circles = game.actors.filter(a => a.type === "circle");
  if (circles.length === 1) return circles[0];
  const mine = game.user.character?.circle;
  if (mine) return mine;
  ui.notifications.warn(game.i18n.localize("CANDELA.Warn.NoCircle"));
  return null;
}
