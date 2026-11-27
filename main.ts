// REAL DEAL FINDER — build script.
// Copies the static site (app/) and its screenshots into the output
// directory, then writes dossier.json with the harness helper.
// Runs on Node 22, standard library only, no network.
import { cp, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

await mkdir(out, { recursive: true });
await cp("app", join(out, "app"), { recursive: true });
await cp("screenshots", join(out, "screenshots"), { recursive: true });

await buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});

console.log(`built ${out}`);
