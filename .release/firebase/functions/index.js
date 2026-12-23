/* Fonctions Firebase de Rat d'Or. Mise en ligne : voir ../deployer.sh */
const { onSchedule } = require("firebase-functions/v2/scheduler");
const { onDocumentWritten } = require("firebase-functions/v2/firestore");
const webpush = require("web-push");
const { passage, partage, store } = require("./envoi.js");

// Région écrite par deployer.sh d'après celle de la base de données
let region = "europe-west1"; try { region = require("./region.json").region; } catch (e) {}
const db = () => store(process.env.GCLOUD_PROJECT);

exports.notifications = onSchedule({ schedule: "every 5 minutes", region, memory: "256MiB", maxInstances: 1, timeoutSeconds: 240 },
  () => passage({ db: db(), webpush, now: Date.now(), log: console.log }));

exports.partagemodifie = onDocumentWritten({ document: "shares/{sid}/sync/meta", region, memory: "256MiB", maxInstances: 5 }, async e => {
  const d = e.data && e.data.after; if (!d || !d.exists) return;                 // partage supprimé
  await partage({ db: db(), sid: e.params.sid, by: d.get("by"), version: d.updateTime.toDate().getTime(), now: Date.now() });
});
