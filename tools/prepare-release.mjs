/**
 * Prepara system.json para una release y genera release-notes.md.
 * Uso (lo ejecuta el flujo de publicación): node tools/prepare-release.mjs <version> <propietario/repositorio>
 */
import fs from "node:fs";

const [version, repo] = process.argv.slice(2);
if (!/^\d+\.\d+\.\d+$/.test(version ?? "") || !/^[\w.-]+\/[\w.-]+$/.test(repo ?? "")) {
  console.error("Uso: node tools/prepare-release.mjs <X.Y.Z> <propietario/repositorio>");
  process.exit(1);
}

const base = `https://github.com/${repo}`;
const manifest = JSON.parse(fs.readFileSync("system.json", "utf8"));
Object.assign(manifest, {
  version,
  url: base,
  manifest: `${base}/releases/latest/download/system.json`,
  download: `${base}/releases/download/v${version}/${manifest.id}.zip`,
  readme: `${base}#readme`,
  bugs: `${base}/issues`,
  changelog: `${base}/blob/v${version}/CHANGELOG.md`
});
manifest.authors = manifest.authors.map(a => (a.url?.startsWith("https://github.com/") && !a.url.includes("/ceriath")
  ? { ...a, url: `https://github.com/${repo.split("/")[0]}` } : a));
fs.writeFileSync("system.json", `${JSON.stringify(manifest, null, 2)}\n`);

// Notas de la release: la sección de CHANGELOG.md de esta versión.
const changelog = fs.readFileSync("CHANGELOG.md", "utf8");
const match = changelog.match(new RegExp(`^## \\[${version.replaceAll(".", "\\.")}\\][^\\n]*\\n([\\s\\S]*?)(?=^## \\[|$(?![\\s\\S]))`, "m"));
if (!match) {
  console.error(`CHANGELOG.md no tiene una sección «## [${version}]». Añádela antes de publicar.`);
  process.exit(1);
}
fs.writeFileSync("release-notes.md", `${match[1].trim()}\n`);
console.log(`system.json preparado para ${version} (${repo}).`);
