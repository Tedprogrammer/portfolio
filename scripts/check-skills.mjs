// Run after editing src/lib/skills.ts: node scripts/check-skills.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import { allSkills, disciplines, sources } from "../src/lib/skills.ts";

const names = allSkills.map((skill) => skill.name);
assert.deepEqual(
  names.filter((name, index) => names.indexOf(name) !== index),
  [],
  "skill names must be unique",
);

for (const [id, source] of Object.entries(sources)) {
  assert(
    allSkills.some((skill) => skill.used.includes(id)),
    `no skill uses "${id}"`,
  );
  assert(
    !source.slug || fs.existsSync(`content/projects/${source.slug}/index.md`),
    `"${id}" links to a missing project page`,
  );
}

for (const discipline of disciplines) {
  const count = allSkills.filter((skill) => skill.discipline === discipline);
  console.log(`${discipline.name.en}: ${count.length}`);
}
console.log(`${names.length} skills OK`);
