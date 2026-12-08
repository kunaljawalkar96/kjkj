// Prepares the static export for root-less hosting (Claude artifact):
// moves out/_next -> out/nx (leading "_" names are reserved there) and rewrites references.
import { readFileSync, writeFileSync, renameSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
renameSync("out/_next", "out/nx");
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
for (const f of walk("out").filter((f) => /\.(html|js|css|txt)$/.test(f))) {
  let s = readFileSync(f, "utf8");
  const t = s.replaceAll("/_next/", "/nx/").replaceAll('"_next/', '"nx/');
  let u = t;
  if (f.endsWith(".html")) u = u.replaceAll('"/nx/', '"./nx/').replaceAll("'/nx/", "'./nx/");
  if (u !== s) writeFileSync(f, u);
}
console.log("prepared out/ for artifact hosting");
