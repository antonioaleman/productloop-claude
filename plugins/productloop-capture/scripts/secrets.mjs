/** Retire les secrets connus d'un texte avant tout envoi (sans dépendance). */

export const MASQUE = "[secret retiré]";

/** Motifs reconnus : clés d'API connues, jetons, clés privées, URL avec identifiants, affectations. */
const MOTIFS = [
  // Clés privées PEM complètes.
  /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g,
  // Jetons à préfixe connu (Productloop, OpenAI/Anthropic, GitHub, Slack, Stripe, Google, Resend, npm).
  /\bpl[mor]_[A-Za-z0-9_-]{8,}/g,
  /\bsk-(?:ant-|proj-)?[A-Za-z0-9_-]{16,}/g,
  /\b(?:ghp|gho|ghu|ghs|ghr|github_pat)_[A-Za-z0-9_]{20,}/g,
  /\bxox[abposr]-[A-Za-z0-9-]{10,}/g,
  /\b(?:sk|rk|pk)_(?:live|test)_[A-Za-z0-9]{10,}/g,
  /\bwhsec_[A-Za-z0-9]{10,}/g,
  /\bAIza[0-9A-Za-z_-]{30,}/g,
  /\bre_[A-Za-z0-9]{20,}/g,
  /\bnpm_[A-Za-z0-9]{30,}/g,
  // Clés AWS.
  /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g,
  // JWT (trois segments base64url, en-tête eyJ).
  /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g,
];

/** « Bearer xxx » et identifiants dans une URL : on garde le contexte, on masque la valeur. */
const BEARER = /\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]{12,}/gi;
const URL_IDENTIFIANTS = /\b([a-z][a-z0-9+.-]*:\/\/)[^\s:/@]+:[^\s@/]+@/gi;
/** password=…, api_key: "…", SECRET_TOKEN=… (valeur seule masquée). */
const AFFECTATION =
  /\b([A-Za-z0-9_.-]*(?:pass(?:word|wd)?|secret|token|api[_-]?key|apikey|access[_-]?key|private[_-]?key|client[_-]?secret|mot[_-]?de[_-]?passe)[A-Za-z0-9_.-]*)(\s*[:=]\s*)(["']?)([^\s"',;]{6,})\3/gi;

export function retirerSecrets(texte) {
  let t = texte;
  for (const m of MOTIFS) t = t.replace(m, MASQUE);
  t = t.replace(BEARER, (_x, type) => `${type} ${MASQUE}`);
  t = t.replace(URL_IDENTIFIANTS, (_x, schema) => `${schema}${MASQUE}@`);
  t = t.replace(AFFECTATION, (x, cle, sep, q, valeur) =>
    valeur === MASQUE || valeur.startsWith("[") ? x : `${cle}${sep}${q}${MASQUE}${q}`,
  );
  return t;
}

/** Vrai si le texte contenait au moins un secret reconnu. */
export const contientSecret = (texte) => retirerSecrets(texte) !== texte;

/** Borne un extrait : secrets retirés, espaces normalisés, coupé proprement à la limite. */
export function extraitSur(texte, max) {
  const propre = retirerSecrets(texte)
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+/g, " ")
    .trim();
  if (propre.length <= max) return propre;
  const coupe = propre.slice(0, max - 1);
  const espace = coupe.lastIndexOf(" ");
  return `${espace > max * 0.8 ? coupe.slice(0, espace) : coupe}…`;
}
