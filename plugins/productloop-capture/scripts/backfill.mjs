/**
 * Import d'historique (/productloop-capture:backfill) : relit les sessions Claude Code passées d'un
 * dossier (~/.claude/projects/<dossier encodé>/*.jsonl), sur le poste, et envoie leurs
 * candidats en un seul lot à passer en revue dans Productloop. Options :
 *   --dossier <chemin>  dossier du produit (défaut : dossier courant)
 *   --max <n>           sessions lues au plus (défaut : 30, les plus récentes)
 *   --tout              relire aussi les sessions déjà envoyées
 */
import { randomUUID } from "node:crypto";
import { existsSync, readdirSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { basename, join } from "node:path";

import { capturerSession, journal, marquerEnvoyee, sessionsEnvoyees } from "./commun.mjs";

const args = process.argv.slice(2);
const option = (nom) => {
  const i = args.indexOf(nom);
  return i >= 0 ? args[i + 1] : undefined;
};
const dossier = option("--dossier") ?? process.cwd();
const max = Math.max(1, Math.min(200, Number(option("--max") ?? 30) || 30));
const tout = args.includes("--tout");

if (!process.env.PRODUCTLOOP_TOKEN) {
  console.log("PRODUCTLOOP_TOKEN manquant : créez un jeton dans Productloop › Paramètres › MCP (outil session_report_candidates), puis exportez-le.");
  process.exit(0);
}

// Claude Code range les sessions d'un dossier sous son chemin, « / » et « . » remplacés par « - ».
const encode = dossier.replace(/[\\/.:]/g, "-");
const racine = join(homedir(), ".claude", "projects", encode);
if (!existsSync(racine)) {
  console.log(`Aucune session Claude Code trouvée pour ${dossier}.`);
  process.exit(0);
}
const deja = sessionsEnvoyees();
const sessions = readdirSync(racine)
  .filter((f) => f.endsWith(".jsonl"))
  .map((f) => ({ id: f.replace(/\.jsonl$/, ""), chemin: join(racine, f), date: statSync(join(racine, f)).mtimeMs }))
  .filter((s) => tout || !deja.has(s.id))
  .sort((a, b) => b.date - a.date)
  .slice(0, max);

const lot = { id: randomUUID(), libelle: `Sessions Claude Code · ${basename(dossier)}` };
let lues = 0;
let envoyes = 0;
for (const s of sessions) {
  try {
    const r = await capturerSession({ chemin: s.chemin, sessionId: s.id, dossier, lot });
    lues++;
    envoyes += r.envoyes;
    marquerEnvoyee(s.id);
    journal(`backfill ${s.id} : ${r.envoyes} candidat(s) · ${r.message}`);
  } catch (e) {
    console.log(`Session ${s.id} : ${e instanceof Error ? e.message : e}`);
    if (e instanceof Error && /Jeton|jeton|Pro/.test(e.message)) break;
  }
}
console.log(
  `${lues} session(s) relue(s), ${envoyes} candidat(s) envoyé(s) à Productloop dans le lot « ${lot.libelle} ». Ils attendent votre validation dans Connaissance › À valider.`,
);
