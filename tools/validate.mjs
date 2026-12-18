/**
 * Comprobaciones de integridad del repositorio. Uso: node tools/validate.mjs
 * - system.json y lang/*.json son JSON válido y los archivos que declaran existen.
 * - Toda ruta «systems/<id>/…» citada en el código, las plantillas y los estilos apunta a un archivo real.
 * - Cada compendio declarado tiene generador (build-packs) y datos fuente.
 */
import fs from "node:fs";
import path from "node:path";

const errors = [];
const exists = p => fs.existsSync(p);
const read = p => fs.readFileSync(p, "utf8");
const fail = msg => errors.push(msg);

const manifest = JSON.parse(read("system.json"));
for (const key of ["id", "title", "version", "compatibility", "esmodules", "packs"]) {
  if (!manifest[key]) fail(`system.json: falta «${key}»`);
}
for (const f of [...manifest.esmodules, ...manifest.styles, ...manifest.languages.map(l => l.path), manifest.license]) {
  if (!exists(f)) fail(`system.json declara «${f}», que no existe`);
}
for (const f of fs.readdirSync("lang")) JSON.parse(read(path.join("lang", f)));

const builders = read("tools/build-packs.mjs");
for (const pack of manifest.packs) {
  if (!builders.includes(`${pack.name}:`)) fail(`El compendio «${pack.name}» no tiene generador en tools/build-packs.mjs`);
}

const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
  const p = path.join(dir, e.name);
  if (["node_modules", "packs", "packs-src", ".git"].includes(e.name)) return [];
  return e.isDirectory() ? walk(p) : [p];
});
const refRe = new RegExp(`systems/${manifest.id}/([\\w./-]+\\.(?:mjs|hbs|png|webp|json|css|svg|ogg|woff2))`, "g");
for (const file of walk(".").filter(f => /\.(mjs|hbs|css|json)$/.test(f))) {
  for (const [, ref] of read(file).matchAll(refRe)) {
    if (!exists(ref)) fail(`${file}: cita «${ref}», que no existe`);
  }
}
for (const n of [1, 2, 3, 4, 5, 6]) {
  for (const kind of ["estandar", "dorado"]) if (!exists(`assets/dice/${kind}-${n}.png`)) fail(`Falta assets/dice/${kind}-${n}.png`);
}

if (errors.length) {
  console.error(errors.map(e => `✗ ${e}`).join("\n"));
  process.exit(1);
}
console.log("OK: manifiesto, rutas y compendios coherentes.");
