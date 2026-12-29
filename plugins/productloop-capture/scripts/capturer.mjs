/** Capture d'une session terminée (lancé en arrière-plan par fin-de-session.mjs). */
import { capturerSession, journal, marquerEnvoyee, sessionsEnvoyees } from "./commun.mjs";

const [chemin, sessionId, dossier] = process.argv.slice(2);
if (chemin && sessionId && !sessionsEnvoyees().has(sessionId)) {
  try {
    const r = await capturerSession({ chemin, sessionId, dossier });
    marquerEnvoyee(sessionId);
    journal(`${sessionId} : ${r.envoyes} candidat(s) · ${r.message}`);
  } catch (e) {
    journal(`${sessionId} : échec · ${e instanceof Error ? e.message : e}`);
  }
}
