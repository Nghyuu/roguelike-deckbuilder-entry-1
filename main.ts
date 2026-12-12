// TIDEFALL SPIRE — entrypoint.
// Copies game/ and screenshots/ from this repository into the output
// directory and writes dossier.json there via the kit's buildDossier.
import { cpSync, mkdirSync, writeFileSync, chmodSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoDir = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR;
if (!outDir) {
  throw new Error("MAKEFUN_OUTPUT_DIR is not set; refusing to guess an output directory");
}

mkdirSync(outDir, { recursive: true });
try { chmodSync(outDir, 0o755); } catch { /* grader may own it */ }

for (const name of ["game", "screenshots"]) {
  const dest = join(outDir, name);
  mkdirSync(dest, { recursive: true });
  try { chmodSync(dest, 0o755); } catch { /* best effort */ }
  cpSync(join(repoDir, name), dest, { recursive: true });
}

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
});
writeFileSync(join(outDir, "dossier.json"), dossier);
console.log(`dossier.json: ${dossier.length} bytes`);

// Make every output file world-readable and every folder traversable,
// in a sorted (deterministic) walk.
function polish(dir: string): void {
  for (const entry of readdirSync(dir).sort()) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) {
      try { chmodSync(p, 0o755); } catch { /* best effort */ }
      polish(p);
    } else {
      chmodSync(p, 0o644);
    }
  }
}
polish(outDir);
console.log("TIDEFALL SPIRE handed in: game/, screenshots/, dossier.json -> " + outDir);
