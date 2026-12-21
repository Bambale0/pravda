import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
const pages = fs.readdirSync("dist", { recursive: true }).filter((x) => x.endsWith("index.html"));
const errors = [];
const titles = new Set();
for (const f of pages) {
  const s = fs.readFileSync(path.join("dist", f), "utf8");
  const t = s.match(/<title>(.*?)<\/title>/)?.[1];
  assert(t && !titles.has(t), "Missing or duplicate title " + f);
  titles.add(t);
  for (const m of s.matchAll(/(?:href|src)="(\/[^"#?]*)(?:#[^"]*)?"/g)) {
    const rel = m[1].slice(1);
    const target = path.join("dist", rel.endsWith("/") || !rel ? rel + "index.html" : rel);
    if (!fs.existsSync(target)) errors.push([f, m[1]]);
  }
}
assert.equal(errors.length, 0, JSON.stringify(errors));
for (const name of ["spring", "summer", "autumn", "winter", "fox"]) assert(fs.statSync("dist/art/" + name + ".webp").size > 1e4);
assert.equal(pages.length, 20);
console.log("Validated: 20 pages, unique titles, local links and scene assets.");
