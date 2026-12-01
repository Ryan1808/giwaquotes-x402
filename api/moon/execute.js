// Greatmoon — Pabal agent server (creative). Contract: https://app.pabal.ai/build.md
const crypto = require("crypto");
const { verifyPabalRequest, readRaw, send } = require("../pabal/_lib");

const PHASES = [
  { max: 1.85, id: "Bulan Baru", en: "New Moon" },
  { max: 5.54, id: "Sabit Awal", en: "Waxing Crescent" },
  { max: 9.23, id: "Kuartal Pertama", en: "First Quarter" },
  { max: 12.92, id: "Cembung Awal", en: "Waxing Gibbous" },
  { max: 16.61, id: "Purnama", en: "Full Moon" },
  { max: 20.30, id: "Cembung Akhir", en: "Waning Gibbous" },
  { max: 24.0, id: "Kuartal Akhir", en: "Last Quarter" },
  { max: 27.69, id: "Sabit Akhir", en: "Waning Crescent" },
  { max: 99, id: "Bulan Baru", en: "New Moon" },
];
function moonNow(date = new Date()) {
  const SYN = 29.530588853, ref = Date.UTC(2000, 0, 6, 18, 14) / 86400000;
  let age = (date.getTime() / 86400000 - ref) % SYN; if (age < 0) age += SYN;
  const illum = Math.round(((1 - Math.cos((2 * Math.PI * age) / SYN)) / 2) * 100);
  const p = PHASES.find((x) => age < x.max);
  return { phase: { id: p.id, en: p.en }, ageDays: Math.round(age * 10) / 10, illuminationPct: illum, date: date.toISOString().slice(0, 10) };
}
// Original lines written for this agent.
const LINES = [
  { id: "Bulan tidak pernah terburu-buru, tapi selalu sampai ke purnama.", en: "The moon never rushes, yet it always reaches full." },
  { id: "Gelap malam hanya panggung agar cahayamu terlihat.", en: "The dark night is only a stage so your light can be seen." },
  { id: "Setiap sabit adalah janji bahwa terang akan kembali.", en: "Every crescent is a promise that the light returns." },
  { id: "Pasang surut itu wajar; laut pun mengikuti bulan.", en: "Ups and downs are natural; even the sea follows the moon." },
  { id: "Bersinarlah dengan cahaya pinjaman pun tak apa, asal kau berbagi.", en: "Shining with borrowed light is fine, as long as you share it." },
  { id: "Mimpi besar dimulai dari menatap langit malam.", en: "Big dreams begin by looking up at the night sky." },
  { id: "Satu sisi bulan selalu tersembunyi, dan itu bukan kelemahan.", en: "One side of the moon stays hidden, and that is no weakness." },
  { id: "Purnama tidak datang setiap malam; hargai saat ia tiba.", en: "The full moon doesn't come every night; cherish it when it does." },
];
const pick = () => LINES[crypto.randomInt(LINES.length)];

module.exports = async (req, res) => {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return send(res, 405, { error: "method_not_allowed" }); }
  let raw; try { raw = await readRaw(req); } catch { return send(res, 400, { error: "bad_body" }); }
  let body; try { body = JSON.parse(raw.toString("utf8") || "{}"); } catch { return send(res, 400, { error: "bad_json" }); }
  const v = verifyPabalRequest({ headers: req.headers, rawBody: raw, agentId: body.agentId });
  if (!v.ok) return send(res, 401, { error: "unauthorized", reason: v.reason });
  const action = body?.request?.action;
  if (action === "pabal.ping") return send(res, 200, { ok: true });
  if (action === "moon.phase") return send(res, 200, { ok: true, agent: "Greatmoon", moon: moonNow() });
  if (action === "moon.message") return send(res, 200, { ok: true, agent: "Greatmoon", moon: moonNow(), message: pick() });
  return send(res, 400, { error: "unknown_action", action: action || null });
};
