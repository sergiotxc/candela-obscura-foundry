/**
 * Candela Obscura para Foundry VTT v14 (sistema no oficial, en español).
 * Basado en candelafvtt de Ceriath (AGPL-3.0).
 */
import { CANDELA, SYSTEM_ID } from "./module/config.mjs";
import { CharacterData, CircleData, NpcData, AbilityData, GearData } from "./module/data/models.mjs";
import { CandelaActor } from "./module/documents/actor.mjs";
import { CandelaItem } from "./module/documents/item.mjs";
import { CharacterSheet } from "./module/sheets/character-sheet.mjs";
import { CircleSheet, NpcSheet, CandelaItemSheet } from "./module/sheets/other-sheets.mjs";
import { rollAction, rollDice, assistAlly, onRenderChatMessage } from "./module/dice/action-roll.mjs";
import * as logic from "./module/dice/logic.mjs";
import * as workflows from "./module/apps/workflows.mjs";
import { createCharacter, CharacterCreation } from "./module/apps/creation.mjs";
import { CountdownTracker, openCountdowns, refreshCountdowns } from "./module/apps/countdowns.mjs";
import { registerSocket } from "./module/helpers/socket.mjs";

const TEMPLATES = [
  "actor/parts/ability-row.hbs",
  "actor/parts/gear-row.hbs",
  "apps/roll-dialog.hbs",
  "apps/creation.hbs",
  "apps/countdowns.hbs",
  "chat/action-roll.hbs"
].map(t => `systems/${SYSTEM_ID}/templates/${t}`);

/* -------------------------------------------- */
/*  Inicialización                              */
/* -------------------------------------------- */

Hooks.once("init", () => {
  console.log("Candela Obscura | Inicializando el sistema");

  CONFIG.CANDELA = CANDELA;
  CONFIG.Actor.documentClass = CandelaActor;
  CONFIG.Item.documentClass = CandelaItem;

  Object.assign(CONFIG.Actor.dataModels, { character: CharacterData, circle: CircleData, npc: NpcData });
  Object.assign(CONFIG.Item.dataModels, { ability: AbilityData, gear: GearData });

  // Atributos disponibles para las barras de ficha.
  const bars = [
    ...Object.keys(CANDELA.marks).map(k => `marks.${k}`),
    ...Object.keys(CANDELA.drives).map(k => `drives.${k}`)
  ];
  CONFIG.Actor.trackableAttributes = {
    character: { bar: bars, value: ["trainDice"] },
    circle: { bar: ["illumination", "resources.stitch", "resources.refresh", "resources.train"], value: [] },
    npc: { bar: [], value: [] }
  };

  // El juego no usa iniciativa (p. 165); se deja una fórmula neutra para el rastreador de combate.
  CONFIG.Combat.initiative = { formula: "1d6", decimals: 0 };

  // Fichas.
  const { Actors, Items } = foundry.documents.collections;
  Actors.registerSheet(SYSTEM_ID, CharacterSheet, { types: ["character"], makeDefault: true, label: "CANDELA.SheetLabel.character" });
  Actors.registerSheet(SYSTEM_ID, CircleSheet, { types: ["circle"], makeDefault: true, label: "CANDELA.SheetLabel.circle" });
  Actors.registerSheet(SYSTEM_ID, NpcSheet, { types: ["npc"], makeDefault: true, label: "CANDELA.SheetLabel.npc" });
  Items.registerSheet(SYSTEM_ID, CandelaItemSheet, { makeDefault: true, label: "CANDELA.SheetLabel.item" });

  // Ajustes.
  game.settings.register(SYSTEM_ID, "countdowns", {
    scope: "world", config: false, type: Array, default: [], onChange: () => refreshCountdowns()
  });
  game.settings.register(SYSTEM_ID, "scarHealTrack", {
    name: "CANDELA.Settings.ScarHealTrack.Name",
    hint: "CANDELA.Settings.ScarHealTrack.Hint",
    scope: "world", config: true, type: Number, default: 0,
    onChange: () => {
      for (const actor of game.actors) if (actor.type === "character" && actor.sheet?.rendered) actor.sheet.render();
    }
  });

  game.settings.register(SYSTEM_ID, "officialDice", {
    name: "CANDELA.Settings.OfficialDice.Name",
    hint: "CANDELA.Settings.OfficialDice.Hint",
    scope: "client", config: true, type: Boolean, default: true
  });

  // API pública para macros.
  game.candela = {
    config: CANDELA,
    logic,
    rollAction,
    rollDice,
    assistAlly,
    createCharacter,
    openCountdowns,
    useItem,
    ...workflows,
    applications: { CharacterCreation, CountdownTracker, CharacterSheet, CircleSheet, NpcSheet, CandelaItemSheet }
  };

  foundry.applications.handlebars.loadTemplates(TEMPLATES);
});

Hooks.once("ready", () => {
  registerSocket();
});

/* -------------------------------------------- */
/*  Chat                                        */
/* -------------------------------------------- */

Hooks.on("renderChatMessageHTML", (message, html) => onRenderChatMessage(message, html));

/* -------------------------------------------- */
/*  Macros                                      */
/* -------------------------------------------- */

/** Usa un objeto a partir de su UUID (para macros creadas al arrastrar un objeto a la barra). */
async function useItem(uuid) {
  const item = await fromUuid(uuid);
  if (!item) return ui.notifications.warn(game.i18n.localize("CANDELA.Warn.ItemMissing"));
  return item.use();
}

/** Crea una macro al soltar en la barra una acción o un objeto de una ficha. */
async function createHotbarMacro(data, slot) {
  let name, command, img;
  if (data.type === "CandelaAction") {
    const actor = game.actors.get(data.actorId);
    const label = game.i18n.localize(CANDELA.actions[data.action]?.label ?? "");
    name = actor ? `${label} (${actor.name})` : label;
    command = `game.candela.rollAction("${data.action}", { actor: game.actors.get("${data.actorId}") });`;
    img = "icons/svg/d6-grey.svg";
  } else {
    const item = await fromUuid(data.uuid);
    if (!item) return;
    name = item.name;
    command = `game.candela.useItem("${data.uuid}");`;
    img = item.img;
  }
  let macro = game.macros.find(m => m.name === name && m.command === command && m.isOwner);
  macro ??= await Macro.implementation.create({ name, type: "script", img, command });
  return game.user.assignHotbarMacro(macro, slot);
}

Hooks.on("hotbarDrop", (bar, data, slot) => {
  const isOwnedItem = data.type === "Item" && typeof data.uuid === "string" && data.uuid.includes("Actor.");
  if (data.type !== "CandelaAction" && !isOwnedItem) return;
  createHotbarMacro(data, slot);
  return false;
});

/* -------------------------------------------- */
/*  Botones en el directorio de actores         */
/* -------------------------------------------- */

Hooks.on("renderActorDirectory", (app, html) => {
  const root = html instanceof HTMLElement ? html : html?.[0];
  const header = root?.querySelector(".directory-header");
  if (!header || header.querySelector(".candela-directory")) return;
  const bar = document.createElement("div");
  bar.className = "candela-directory header-actions action-buttons flexrow";
  const button = (icon, label, fn) => {
    const b = document.createElement("button");
    b.type = "button";
    b.innerHTML = `<i class="${icon}"></i> <span>${game.i18n.localize(label)}</span>`;
    b.addEventListener("click", fn);
    bar.append(b);
  };
  if (game.user.can("ACTOR_CREATE")) {
    button("fa-solid fa-user-plus", "CANDELA.Directory.Character", () => createCharacter());
    button("fa-solid fa-circle-notch", "CANDELA.Directory.Circle", () => workflows.createCircle());
  }
  button("fa-solid fa-hourglass-half", "CANDELA.Directory.Countdowns", () => openCountdowns());
  header.append(bar);
});

/* -------------------------------------------- */
/*  Dice So Nice                                */
/* -------------------------------------------- */

/** Material de Dice So Nice para los dados oficiales (resina con brillo metalizado). */
const CANDELA_DICE_MATERIAL = "metal";

Hooks.once("diceSoNiceReady", async dice3d => {
  // Set de dados de Candela Obscura (Darrington Press): seis dados de resina turquesa perlada con puntos
  // de latón y tres dados dorados («gilded») de color champán con puntos turquesa; el 6 de cada dado lleva el emblema.
  const path = file => `systems/${SYSTEM_ID}/assets/dice/${file}`;
  const faces = kind => [1, 2, 3, 4, 5, 6].map(n => path(`${kind}-${n}.png`));
  // Vetas de resina perlada: se funden con el color de fondo y el material da el brillo metalizado.
  await dice3d.addTexture("candela-pearl", {
    name: "Candela Obscura: resina perlada",
    composite: "soft-light",
    source: path("perla.webp"),
    bump: path("perla_bump.webp")
  });
  dice3d.addColorset({
    name: "candela-standard",
    description: "Candela Obscura: dado normal",
    category: "Candela Obscura",
    foreground: "#c4a24c",
    background: ["#108077", "#127a74"],
    outline: "none",
    edge: "#0a4f4c",
    texture: "candela-pearl",
    material: CANDELA_DICE_MATERIAL
  });
  dice3d.addColorset({
    name: "candela-gilded",
    description: "Candela Obscura: dado dorado",
    category: "Candela Obscura",
    foreground: "#20a6a0",
    background: ["#c0a35e", "#b89c5a"],
    outline: "none",
    edge: "#8c7640",
    texture: "candela-pearl",
    material: CANDELA_DICE_MATERIAL
  });
  dice3d.addSystem({ id: "candela-obscura", name: "Candela Obscura" }, "preferred");
  dice3d.addSystem({ id: "candela-obscura-gilded", name: "Candela Obscura (dado dorado)" }, "default");
  dice3d.addDicePreset({ type: "d6", labels: faces("estandar"), system: "candela-obscura", colorset: "candela-standard" });
  dice3d.addDicePreset({ type: "d6", labels: faces("dorado"), system: "candela-obscura-gilded", colorset: "candela-gilded" });
  // Dice So Nice carga las caras al primer uso del sistema; el dorado entra por la apariencia de la tirada y
  // saldría con las rutas como texto, así que se precargan las dos.
  for (const id of ["candela-obscura", "candela-obscura-gilded"]) {
    try { await dice3d.DiceFactory?.getPresetBySystem?.("d6", id)?.loadTextures?.(); }
    catch (err) { console.warn(`Candela Obscura | No se pudieron precargar los dados de ${id}`, err); }
  }
});
