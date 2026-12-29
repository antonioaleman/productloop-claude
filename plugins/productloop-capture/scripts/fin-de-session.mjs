/**
 * Crochet SessionEnd du plugin Productloop. Il rend la main tout de suite : la capture
 * (extraction locale puis envoi) tourne en arrière-plan, détachée de la session qui se ferme.
 */
import { spawn } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { VARIABLE_GARDE } from "./commun.mjs";

let entree = "";
process.stdin.on("data", (d) => (entree += d));
process.stdin.on("end", () => {
  // Pas de jeton, ou session d'extraction elle-même : rien à faire.
  if (!process.env.PRODUCTLOOP_TOKEN || process.env[VARIABLE_GARDE]) process.exit(0);
  if (process.env.PRODUCTLOOP_CAPTURE === "off") process.exit(0);
  let e = {};
  try {
    e = JSON.parse(entree);
  } catch {
    process.exit(0);
  }
  if (!e.transcript_path || !e.session_id) process.exit(0);
  const enfant = spawn(
    process.execPath,
    [join(dirname(fileURLToPath(import.meta.url)), "capturer.mjs"), e.transcript_path, e.session_id, e.cwd ?? ""],
    { detached: true, stdio: "ignore", env: process.env },
  );
  enfant.unref();
  process.exit(0);
});
