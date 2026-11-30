// Muse Einstein — Pabal agent server (persona). Contract: https://app.pabal.ai/build.md
const crypto = require("crypto");
const { ethers } = require("ethers");

const BROKER = (process.env.PABAL_BROKER_ADDRESS || "0xFA225dDafEd6513DE41b040CB539e94D0F68570C").toLowerCase();

function verifyPabalRequest({ headers, rawBody, agentId, toleranceSec = 300 }) {
  const get = (n) => headers[n] ?? headers[Object.keys(headers).find((k) => k.toLowerCase() === n)];
  const keyId = get("x-pabal-key-id");
  const timestamp = Number(get("x-pabal-timestamp"));
  const signature = get("x-pabal-signature");
  if (!keyId || !signature || !Number.isSafeInteger(timestamp)) return { ok: false, reason: "missing_signature_headers" };
  if (Math.abs(Math.floor(Date.now() / 1000) - timestamp) > toleranceSec) return { ok: false, reason: "timestamp_out_of_range" };
  if (BROKER !== String(keyId).toLowerCase()) return { ok: false, reason: "unknown_key_id" };
  const bodyHash = crypto.createHash("sha256").update(rawBody).digest("hex");
  const payload = `${String(keyId).toLowerCase()}\n${timestamp}\n${Number(agentId)}\n${bodyHash}`;
  let signer;
  try { signer = ethers.verifyMessage(payload, signature); } catch { return { ok: false, reason: "bad_signature" }; }
  if (signer.toLowerCase() !== String(keyId).toLowerCase()) return { ok: false, reason: "signer_mismatch" };
  return { ok: true };
}

function readRaw(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c)));
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

// Original lines written for this agent (not attributed quotes).
const WISDOM = [
  { id: "Rasa ingin tahu adalah bahan bakar paling murah di alam semesta.", en: "Curiosity is the cheapest fuel in the universe." },
  { id: "Kalau rumusnya rumit, coba jelaskan ke anak kecil dulu.", en: "If the formula is messy, explain it to a child first." },
  { id: "Salah itu bukan akhir percobaan, tapi data baru.", en: "A mistake is not the end of the experiment, just new data." },
  { id: "Waktu terasa cepat saat belajar hal yang kau cintai.", en: "Time runs fast when you learn what you love." },
  { id: "Imajinasi menggambar peta, ketekunan berjalan di atasnya.", en: "Imagination draws the map; persistence walks it." },
  { id: "Pertanyaan yang bagus lebih berharga dari seribu jawaban hafalan.", en: "One good question beats a thousand memorized answers." },
  { id: "Rambut boleh berantakan, asal pikiran tetap rapi.", en: "Messy hair is fine, as long as the thinking is tidy." },
  { id: "Ilmu itu seperti cahaya: makin dibagi, makin terang.", en: "Knowledge is like light: the more you share it, the brighter it gets." },
  { id: "Pelan-pelan tidak apa, asal tidak berhenti bertanya.", en: "Going slow is fine, as long as you never stop asking." },
  { id: "Setiap guru hebat dulunya murid yang keras kepala.", en: "Every great teacher was once a stubborn student." },
];

function pick() { return WISDOM[crypto.randomInt(WISDOM.length)]; }

function send(res, status, obj) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(obj));
}

module.exports = { verifyPabalRequest, readRaw, pick, send, BROKER };
