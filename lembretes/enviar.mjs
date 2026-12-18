// Envia os lembretes do app EB Muscle. Roda no GitHub Actions (ver .github/workflows/lembretes.yml).
import webpush from "web-push";
const API = process.env.API_URL, CHAVE = process.env.PUSH_CHAVE, MODO = process.env.MODO || "manha";
webpush.setVapidDetails("mailto:contatoebmuscle@gmail.com", process.env.VAPID_PUBLIC, process.env.VAPID_PRIVATE);
const chamar = async corpo => { const r = await fetch(API, { method: "POST", body: JSON.stringify(corpo), redirect: "follow" }); return r.json(); };
const j = await chamar({ acao: "pushFila", chave: CHAVE, modo: MODO });
if (!j.ok) { console.error("Fila:", j); process.exit(1); }
console.log(`Modo ${MODO}: ${j.fila.length} aviso(s).`);
const mortas = [];
for (const a of j.fila) {
  try { await webpush.sendNotification(a.sub, JSON.stringify({ titulo: a.titulo, corpo: a.corpo, tag: a.tag, url: a.url }), { TTL: 6 * 3600, urgency: "normal" }); console.log("ok", a.linha, a.tag); }
  catch (e) { console.log("falhou", a.linha, e.statusCode); if (e.statusCode === 404 || e.statusCode === 410) mortas.push(a.linha); }
}
if (mortas.length) console.log(await chamar({ acao: "pushRemover", chave: CHAVE, linhas: mortas }));
