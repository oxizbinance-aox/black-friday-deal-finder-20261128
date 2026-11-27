// REAL DEAL FINDER — entry build script.
//
// Stages the deliverable into the output directory: the static site
// (app/), screenshots of the running app, and dossier.json — the harness
// dossier computed from those staged files, byte for byte the same as
// the scorer computes from the same files. Node 22, standard library
// only, no network.
import { cp, mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

await mkdir(out, { recursive: true });
await cp("app", join(out, "app"), { recursive: true });
await cp("screenshots", join(out, "screenshots"), { recursive: true });

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
await writeFile(join(out, "dossier.json"), dossier);

console.log(`built ${out} (+ dossier.json)`);
