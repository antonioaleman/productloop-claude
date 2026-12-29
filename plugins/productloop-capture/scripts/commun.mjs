/**
 * Outils communs du plugin Productloop : lecture d'une session Claude Code, extraction locale
 * des candidats par Claude Code lui-même (`claude -p`), envoi au serveur MCP de Productloop.
 * Rien ne part sans jeton PRODUCTLOOP_TOKEN ; seuls les candidats courts quittent le poste.
 */
import { spawn } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

import { extraitSur, retirerSecrets } from "./secrets.mjs";

export const DOSSIER_ETAT = join(homedir(), ".productloop");
const JOURNAL = join(DOSSIER_ETAT, "capture.log");
const ENVOYES = join(DOSSIER_ETAT, "sessions-envoyees.json");

/** Garde-fou : la session `claude -p` lancée pour extraire ne doit pas se capturer elle-même. */
export const VARIABLE_GARDE = "PRODUCTLOOP_CAPTURE_EN_COURS";

/** Texte de session lu au plus (la fin de session compte le plus). */
const MAX_TRANSCRIPT = 60_000;

export function journal(message) {
  try {
    mkdirSync(DOSSIER_ETAT, { recursive: true });
    appendFileSync(JOURNAL, `${new Date().toISOString()} ${message}\n`);
  } catch {
    /* le journal est facultatif */
  }
}

export function sessionsEnvoyees() {
  try {
    return new Set(JSON.parse(readFileSync(ENVOYES, "utf8")));
  } catch {
    return new Set();
  }
}

export function marquerEnvoyee(id) {
  const s = sessionsEnvoyees();
  s.add(id);
  mkdirSync(DOSSIER_ETAT, { recursive: true });
  writeFileSync(ENVOYES, JSON.stringify([...s].slice(-5000)));
}

/** Messages humains et réponses de l'agent, sans sorties d'outils ni code collé en masse. */
export function lireSession(chemin) {
  const lignes = readFileSync(chemin, "utf8").split("\n");
  const morceaux = [];
  let debut = null;
  let fin = null;
  for (const ligne of lignes) {
    if (!ligne.trim()) continue;
    let e;
    try {
      e = JSON.parse(ligne);
    } catch {
      continue;
    }
    if (e.type !== "user" && e.type !== "assistant") continue;
    const contenu = e.message?.content;
    const textes =
      typeof contenu === "string"
        ? [contenu]
        : Array.isArray(contenu)
          ? contenu.filter((c) => c?.type === "text" && typeof c.text === "string").map((c) => c.text)
          : [];
    const texte = textes.join("\n").trim();
    if (!texte || texte.startsWith("<command-") || texte.startsWith("<local-command")) continue;
    debut ??= e.timestamp ?? null;
    fin = e.timestamp ?? fin;
    morceaux.push(`${e.type === "user" ? "HUMAIN" : "AGENT"} : ${texte}`);
  }
  const brut = retirerSecrets(morceaux.join("\n\n"));
  return {
    texte: brut.length > MAX_TRANSCRIPT ? brut.slice(-MAX_TRANSCRIPT) : brut,
    debut,
    fin,
    messages: morceaux.length,
  };
}

const CONSIGNE = `Tu relis une session de travail entre un humain et un agent de code. Repère ce qui compte pour le produit, pas le détail du code :
- decision : un choix tranché pendant la session (et sa raison) ;
- question : une question restée ouverte, à trancher par un humain ;
- idee : une idée reportée ou écartée pour plus tard ;
- livrable : ce qui a été livré, dit en mots simples ;
- base : une règle durable du produit énoncée pendant la session.
Pour chaque élément, "citation" reprend MOT POUR MOT un passage court de la session (1 à 3 phrases). Sans passage qui le prouve, ne le propose pas.
Écris "titre" et "contenu" dans la langue de la session. "confiance" va de 0 à 1. 15 éléments au plus. N'inclus jamais de secret, de mot de passe, de clé ni de donnée personnelle.
Réponds UNIQUEMENT avec du JSON : {"candidats":[{"type":"decision","titre":"…","contenu":"…","citation":"…","confiance":0.8}]}. Si rien ne compte, réponds {"candidats":[]}.`;

const normaliser = (t) => t.toLowerCase().replace(/[\s«»"“”'’]+/g, " ").trim();

/** Extraction locale par Claude Code (mode non interactif), sans outils. */
export function extraireLocalement(texte) {
  return new Promise((resoudre) => {
    const enfant = spawn("claude", ["-p", "--output-format", "json", "--max-turns", "1"], {
      env: { ...process.env, [VARIABLE_GARDE]: "1" },
      stdio: ["pipe", "pipe", "pipe"],
    });
    let sortie = "";
    enfant.stdout.on("data", (d) => (sortie += d));
    enfant.on("error", (e) => {
      journal(`extraction impossible : ${e.message}`);
      resoudre([]);
    });
    enfant.on("close", () => {
      try {
        const enveloppe = JSON.parse(sortie);
        const resultat = typeof enveloppe.result === "string" ? enveloppe.result : sortie;
        const json = resultat.slice(resultat.indexOf("{"), resultat.lastIndexOf("}") + 1);
        const candidats = JSON.parse(json).candidats ?? [];
        resoudre(Array.isArray(candidats) ? candidats : []);
      } catch {
        journal("réponse d'extraction illisible");
        resoudre([]);
      }
    });
    enfant.stdin.end(`${CONSIGNE}\n\n=== SESSION ===\n${texte}`);
  });
}

/** Ne garde que des candidats prouvés par la session, secrets retirés, bornés. */
export function candidatsSurs(candidats, texteSession) {
  const types = new Set(["decision", "question", "idee", "livrable", "base"]);
  const source = normaliser(texteSession);
  return candidats
    .filter((c) => c && types.has(c.type) && typeof c.titre === "string" && typeof c.contenu === "string")
    .map((c) => {
      const citation = typeof c.citation === "string" ? extraitSur(c.citation, 2000) : "";
      return {
        type: c.type,
        titre: extraitSur(c.titre, 300),
        contenu: extraitSur(c.contenu, 4000),
        ...(citation && source.includes(normaliser(citation)) ? { citation } : {}),
        ...(typeof c.confiance === "number" ? { confiance: Math.min(1, Math.max(0, c.confiance)) } : {}),
      };
    })
    .filter((c) => c.citation && c.titre.length >= 3 && c.contenu.length >= 3)
    .slice(0, 50);
}

/** Appel de l'outil MCP session_report_candidates. */
export async function envoyer({ session, candidats, lot }) {
  const jeton = process.env.PRODUCTLOOP_TOKEN;
  if (!jeton) throw new Error("PRODUCTLOOP_TOKEN manquant.");
  const base = (process.env.PRODUCTLOOP_URL || "https://app.productloop.ai").replace(/\/$/, "");
  const reponse = await fetch(`${base}/api/public/mcp`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      Authorization: `Bearer ${jeton}`,
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "tools/call",
      params: {
        name: "session_report_candidates",
        arguments: { session, candidats, ...(lot ? { lot } : {}) },
      },
    }),
  });
  const corps = await reponse.json().catch(() => null);
  const texte = corps?.result?.content?.[0]?.text ?? corps?.error?.message ?? `HTTP ${reponse.status}`;
  if (!reponse.ok || corps?.error || corps?.result?.isError) throw new Error(texte);
  return texte;
}

/** Capture complète d'une session : lecture, extraction locale, envoi. */
export async function capturerSession({ chemin, sessionId, dossier, lot }) {
  if (!existsSync(chemin)) return { envoyes: 0, message: "session introuvable" };
  const s = lireSession(chemin);
  if (s.messages < 4 || s.texte.length < 400) return { envoyes: 0, message: "session trop courte" };
  const bruts = await extraireLocalement(s.texte);
  const candidats = candidatsSurs(bruts, s.texte);
  if (!candidats.length) return { envoyes: 0, message: "rien à proposer" };
  const message = await envoyer({
    session: {
      id: sessionId,
      outil: "claude_code",
      titre: dossier ? dossier.split(/[\\/]/).filter(Boolean).pop() : undefined,
      ...(s.fin ? { date: s.fin } : {}),
      ...(process.env.PRODUCTLOOP_AUTEUR ? { auteur: process.env.PRODUCTLOOP_AUTEUR } : {}),
    },
    candidats,
    lot,
  });
  return { envoyes: candidats.length, message };
}
