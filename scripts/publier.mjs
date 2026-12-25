/* `npm run publier -- "message"` : fabrique le site, le contrôle, enregistre puis envoie sur GitHub. S'arrête au premier défaut, sans rien envoyer.
   Le site est à jour en ligne environ une minute après l'envoi. */
import { spawnSync } from "node:child_process";
const message = process.argv.slice(2).join(" ").trim();
if (!message) { console.log('Il manque le message : npm run publier -- "ce qui change"'); process.exit(2); }
const faire = (c, ...a) => { const r = spawnSync(c, a, { stdio: "inherit" }); if (r.status !== 0) { console.log(`Arrêt : « ${c} ${a[0]} » a échoué.`); process.exit(1); } };
faire(process.execPath, "build.mjs");
faire(process.execPath, "scripts/verifier.mjs");
faire("git", "add", "-A", "--", ".", ":!.impeccable/review", ":!srv.pid");
faire("git", "commit", "-q", "-m", message);
faire("git", "pull", "--rebase", "-q");
faire("git", "push", "-q");
console.log("Envoyé.");
