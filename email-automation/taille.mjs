import { readFileSync, readdirSync } from "node:fs";
for (const f of ["src/server.js", "src/db.js", "src/config.js", "src/schema.js", "src/telegram.js"]) {
  try {
    console.log(f + ": " + readFileSync(f, "utf8").split("\n").length + " lignes");
  } catch {
    console.log(f + ": ABSENT");
  }
}
console.log("---scripts---");
for (const f of readdirSync("scripts")) {
  console.log("scripts/" + f + ": " + readFileSync("scripts/" + f, "utf8").split("\n").length + " lignes");
}
