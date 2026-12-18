/**
 * Genera los compendios del sistema.
 *
 *   1. Escribe los documentos fuente en packs-src/<pack>/*.json (formato de @foundryvtt/foundryvtt-cli).
 *   2. Los compila a LevelDB en packs/<pack>.
 *
 * Requisitos: Node 18+ y `npm install` en la raíz del repositorio (instala @foundryvtt/foundryvtt-cli).
 *
 *   npm run build:packs     (equivale a: node tools/build-packs.mjs)
 *
 * Con --src-only solo se escriben los JSON fuente (no hace falta la CLI).
 * Cierra Foundry antes de compilar: LevelDB no admite dos procesos a la vez.
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { ROLE_ABILITIES, SPECIALTY_ABILITIES, CIRCLE_ABILITIES } from "./data-abilities.mjs";
import { GEAR } from "./data-gear.mjs";
import { MANUAL_TITLE, MANUAL_PAGES } from "./data-manual.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "system.json"), "utf8"));
const lang = JSON.parse(fs.readFileSync(path.join(ROOT, "lang/es.json"), "utf8")).CANDELA;
const SRC_ONLY = process.argv.includes("--src-only");

// V14 exige createdTime y modifiedTime en las estadísticas de los documentos (#13058): fecha fija para que el
// resultado no cambie entre compilaciones.
const BUILD_TIME = Date.UTC(2026, 11, 18);
const STATS = {
  coreVersion: "14.371", systemId: manifest.id, systemVersion: manifest.version,
  createdTime: BUILD_TIME, modifiedTime: BUILD_TIME, lastModifiedBy: null
};
const ALNUM = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

/** _id estable de 16 caracteres derivado de un texto. */
function stableId(seed) {
  const bytes = createHash("sha256").update(seed).digest();
  let id = "";
  for (let i = 0; i < 16; i++) id += ALNUM[bytes[i] % ALNUM.length];
  return id;
}

/** Autor ficticio de las macros del compendio (id con formato válido; al importarlas, Foundry asigna el usuario). */
const MACRO_AUTHOR = stableId("candela-obscura/macro-author");

const html = text => text ? `<p>${text}</p>` : "";

function folder(pack, name, type, sort, color = null) {
  const _id = stableId(`${pack}/folder/${name}`);
  return { _id, _key: `!folders!${_id}`, name, type, folder: null, sorting: "a", sort, color, description: "", flags: {}, _stats: STATS };
}

function item({ pack, name, type, img, system, folderId, sort }) {
  const _id = stableId(`${pack}/${type}/${system.category}/${system.source ?? ""}/${system.original}`);
  return {
    _id, _key: `!items!${_id}`, name, type, img, system, effects: [], folder: folderId, sort,
    ownership: { default: 0 }, flags: {}, _stats: STATS
  };
}

/* -------------------------------------------- */
/*  Habilidades                                 */
/* -------------------------------------------- */

function buildAbilities() {
  const pack = "habilidades";
  const docs = [];
  let folderSort = 0;

  const addGroup = (category, source, group, folderName, img) => {
    const f = folder(pack, folderName, "Item", (folderSort += 100000));
    docs.push(f);
    group.list.forEach(([name, original, description, uses], i) => {
      const max = uses?.max ?? 0;
      docs.push(item({
        pack, name, type: "ability", img, folderId: f._id, sort: (i + 1) * 100000,
        system: {
          category, source, original, page: group.page, description: html(description),
          uses: { value: max, max, per: uses?.per ?? "" }
        }
      }));
    });
  };

  for (const [role, group] of Object.entries(ROLE_ABILITIES)) {
    addGroup("role", role, group, `Rol: ${lang.Role[role]}`, "icons/svg/statue.svg");
  }
  for (const [spec, group] of Object.entries(SPECIALTY_ABILITIES)) {
    addGroup("specialty", spec, group, `Especialidad: ${lang.Specialty[spec]}`, "icons/svg/book.svg");
  }
  addGroup("circle", "", CIRCLE_ABILITIES, lang.Ability.CircleAbilities, "icons/svg/village.svg");
  return docs;
}

/* -------------------------------------------- */
/*  Equipo                                      */
/* -------------------------------------------- */

const GEAR_IMG = { artifact: "icons/svg/chest.svg", special: "icons/svg/tankard.svg" };

function buildGear() {
  const pack = "equipo";
  const docs = [];
  let folderSort = 0;
  for (const [category, group] of Object.entries(GEAR)) {
    const f = folder(pack, lang.Gear.Category[category] ?? category, "Item", (folderSort += 100000));
    docs.push(f);
    group.list.forEach(([name, original, effect = "", description = "", uses = 0], i) => {
      docs.push(item({
        pack, name, type: "gear", img: GEAR_IMG[category] ?? "icons/svg/item-bag.svg", folderId: f._id,
        sort: (i + 1) * 100000,
        system: {
          category, original, page: group.page, effect, description: html(description),
          marked: false, free: false, holder: "", uses: { value: uses, max: uses }
        }
      }));
    });
  }
  return docs;
}

/* -------------------------------------------- */
/*  Macros                                      */
/* -------------------------------------------- */

const ACTION_ORDER = ["move", "strike", "control", "sway", "read", "hide", "survey", "focus", "sense"];

function buildMacros() {
  const pack = "macros";
  const folders = {
    rolls: folder(pack, "Tiradas", "Macro", 100000),
    actions: folder(pack, "Acciones", "Macro", 200000),
    play: folder(pack, "Partida", "Macro", 300000),
    setup: folder(pack, "Creación", "Macro", 400000)
  };
  const list = [
    ["rolls", "Tirada de acción", "game.candela.rollAction();", "icons/svg/d6-grey.svg"],
    ["rolls", "Tirada libre", "game.candela.quickRoll();", "icons/svg/dice-target.svg"],
    ["rolls", "Ayudar a un aliado", "game.candela.assistAlly();", "icons/svg/mage-shield.svg"],
    ...ACTION_ORDER.map(a => ["actions", `Tirada: ${lang.Action[a]}`, `game.candela.rollAction("${a}");`, "icons/svg/d6-grey.svg"]),
    ["play", "Recibir marcas", "game.candela.takeMarks();", "icons/svg/blood.svg"],
    ["play", "Entre encargos", "game.candela.downtime();", "icons/svg/regen.svg"],
    ["play", "Cerrar encargo", "game.candela.closeAssignment();", "icons/svg/tower.svg"],
    ["play", "Avance", "game.candela.advance();", "icons/svg/upgrade.svg"],
    ["play", "Cuentas atrás", "game.candela.openCountdowns();", "icons/svg/terror.svg"],
    ["setup", "Nuevo investigador", "game.candela.createCharacter();", "icons/svg/mystery-man.svg"],
    ["setup", "Nuevo círculo", "game.candela.createCircle();", "icons/svg/village.svg"],
    ["setup", "Pregunta de círculo", "game.candela.rollCircleQuestion();", "icons/svg/hanging-sign.svg"]
  ];
  const docs = Object.values(folders);
  list.forEach(([f, name, command, img], i) => {
    const _id = stableId(`${pack}/${command}`);
    docs.push({
      // En v13 y v14 conviene dar «author» en las macros; sin él, Foundry descarta el documento al cargar el compendio.
      _id, _key: `!macros!${_id}`, name, type: "script", author: MACRO_AUTHOR, command, img, scope: "global",
      folder: folders[f]._id, sort: (i + 1) * 100000, ownership: { default: 0 }, flags: {}, _stats: STATS
    });
  });
  return docs;
}

/* -------------------------------------------- */
/*  Manual                                      */
/* -------------------------------------------- */

function buildManual() {
  const entryId = stableId(`manual/${MANUAL_TITLE}`);
  const pages = MANUAL_PAGES.map(([name, content], i) => {
    const _id = stableId(`manual/page/${name}`);
    return {
      _id, _key: `!journal.pages!${entryId}.${_id}`, name, type: "text",
      title: { show: true, level: 1 }, text: { format: 1, content: content.trim() },
      sort: (i + 1) * 100000, ownership: { default: -1 }, flags: {}, _stats: STATS
    };
  });
  return [{
    _id: entryId, _key: `!journal!${entryId}`, name: MANUAL_TITLE, pages, folder: null, sort: 0,
    ownership: { default: 0 }, flags: {}, _stats: STATS
  }];
}

/* -------------------------------------------- */
/*  Escritura y compilación                     */
/* -------------------------------------------- */

const slug = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function writeSource(pack, docs) {
  const dir = path.join(ROOT, "packs-src", pack);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const seen = new Set();
  for (const doc of docs) {
    if (seen.has(doc._id)) throw new Error(`_id duplicado en ${pack}: ${doc._id} (${doc.name})`);
    seen.add(doc._id);
    const prefix = doc._key.startsWith("!folders") ? "_carpeta_" : "";
    fs.writeFileSync(path.join(dir, `${prefix}${slug(doc.name)}_${doc._id}.json`), `${JSON.stringify(doc, null, 2)}\n`);
  }
  return dir;
}

const BUILDERS = { habilidades: buildAbilities, equipo: buildGear, macros: buildMacros, manual: buildManual };

let compilePack = null;
if (!SRC_ONLY) {
  try {
    ({ compilePack } = await import("@foundryvtt/foundryvtt-cli"));
  } catch {
    console.error("No se encuentra @foundryvtt/foundryvtt-cli. Instálalo en una carpeta superior a la del sistema "
      + "(npm install @foundryvtt/foundryvtt-cli) o usa --src-only.");
    process.exit(1);
  }
}

for (const pack of manifest.packs) {
  const build = BUILDERS[pack.name];
  if (!build) throw new Error(`No hay generador para el compendio «${pack.name}» declarado en system.json`);
  const docs = build();
  const src = writeSource(pack.name, docs);
  const count = docs.filter(d => !d._key.startsWith("!folders")).length;
  console.log(`${pack.name}: ${count} documentos`);
  if (compilePack) {
    const dest = path.join(ROOT, pack.path);
    fs.rmSync(dest, { recursive: true, force: true });
    await compilePack(src, dest, { log: false });
  }
}
console.log(compilePack ? "Compendios compilados en packs/." : "Fuentes escritas en packs-src/.");
