// REAL DEAL FINDER — hand-in script (Node 22, stdlib only, no network).
//
// Copies the deal board (app/) and its screenshots into the output
// directory, then writes dossier.json there using the vendored make.fun
// frontend library. The dossier must be byte for byte what the scorer
// computes from the same staged files.
//
// Source paths are resolved from this file's own directory, never from
// the process working directory: the grader invokes `node /bot/main.ts`
// from an arbitrary cwd, so bare relative paths ("app", "screenshots")
// would fail there with ENOENT and exit 1.
import { cp, mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

await mkdir(outDir, { recursive: true });
await cp(join(here, "app"), join(outDir, "app"), { recursive: true });
await cp(join(here, "screenshots"), join(outDir, "screenshots"), { recursive: true });

const dossierBytes = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
await writeFile(join(outDir, "dossier.json"), dossierBytes);

console.log(`built ${outDir} (+ dossier.json)`);
