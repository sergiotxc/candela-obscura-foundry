import { SOCKET } from "../config.mjs";

/** Rutas que un jugador puede pedir al GM que modifique en un círculo. */
const ALLOWED = [/^system\.resources\.(stitch|refresh|train)\.value$/, /^system\.staminaDice$/];

/**
 * Actualiza un documento; si el usuario no es propietario, se lo pide al GM activo por socket.
 * Solo se usa para gastar recursos compartidos del círculo.
 */
export async function requestUpdate(doc, changes) {
  if (doc.isOwner) return doc.update(changes);
  if (!game.users.activeGM) {
    ui.notifications.warn(game.i18n.localize("CANDELA.Warn.NoGM"));
    return null;
  }
  game.socket.emit(SOCKET, { type: "update", uuid: doc.uuid, changes });
  return doc;
}

export function registerSocket() {
  game.socket.on(SOCKET, async data => {
    if (game.user !== game.users.activeGM) return;
    if (data?.type !== "update") return;
    const doc = await fromUuid(data.uuid);
    if (!doc || doc.documentName !== "Actor" || doc.type !== "circle") return;
    const changes = {};
    for (const [k, v] of Object.entries(data.changes ?? {})) {
      if (ALLOWED.some(r => r.test(k)) && Number.isInteger(v) && v >= 0) changes[k] = v;
    }
    if (!foundry.utils.isEmpty(changes)) await doc.update(changes);
  });
}
