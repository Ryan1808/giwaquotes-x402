const { FACILITATOR, offer, cors } = require("./_offer");

const QUOTES = [
  { id: "Guru menyalakan pelita, murid membawanya ke seluruh penjuru.", en: "A teacher lights the lamp; students carry it everywhere." },
  { id: "Belajar hari ini adalah jembatan menuju mimpi esok.", en: "What you learn today is the bridge to tomorrow's dreams." },
  { id: "Ilmu yang dibagikan tidak pernah habis, justru bertambah.", en: "Knowledge that is shared never runs out; it only grows." },
  { id: "Kesabaran seorang guru menanam benih yang tumbuh seumur hidup.", en: "A teacher's patience plants seeds that grow for a lifetime." },
  { id: "Setiap pertanyaan kecil adalah awal dari penemuan besar.", en: "Every small question is the start of a great discovery." },
  { id: "Jangan takut salah; di situlah pelajaran sebenarnya dimulai.", en: "Don't fear mistakes; that is where real learning begins." },
  { id: "Membaca membuka pintu, berlatih membuatmu berani melangkah.", en: "Reading opens the door; practice gives you the courage to walk through." },
  { id: "Terima kasih, Guru, untuk setiap huruf yang kau ajarkan.", en: "Thank you, teacher, for every letter you taught." },
];

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64");

module.exports = async (req, res) => {
  cors(res);
  if (req.method === "OPTIONS") { res.statusCode = 204; return res.end(); }
  if (req.method !== "GET" && req.method !== "POST") {
    res.statusCode = 405; res.setHeader("Allow", "GET, POST, OPTIONS");
    return res.end(JSON.stringify({ error: "Method not allowed" }));
  }
  res.setHeader("Content-Type", "application/json");
  const o = offer(req);
  const encoded = req.headers["payment-signature"] || req.headers["x-payment"];
  if (!encoded) {
    res.statusCode = 402;
    res.setHeader("PAYMENT-REQUIRED", b64(o));
    return res.end(JSON.stringify(o));
  }
  let payment;
  try { payment = JSON.parse(Buffer.from(String(encoded), "base64").toString("utf8")); }
  catch { res.statusCode = 400; return res.end(JSON.stringify({ error: "Invalid payment" })); }

  const body = JSON.stringify({ x402Version: 2, paymentPayload: payment, paymentRequirements: o.accepts[0] });
  const headers = { "content-type": "application/json" };
  try {
    const v = await fetch(`${FACILITATOR}/verify`, { method: "POST", headers, body });
    const verified = await v.json().catch(() => ({}));
    if (!v.ok || !verified.isValid) {
      res.statusCode = 402; res.setHeader("PAYMENT-REQUIRED", b64(o));
      return res.end(JSON.stringify({ ...o, error: "Payment verification failed" }));
    }
    const quote = QUOTES[Math.floor(Math.random() * QUOTES.length)];
    const s = await fetch(`${FACILITATOR}/settle`, { method: "POST", headers, body });
    const settlement = await s.json().catch(() => ({}));
    if (!s.ok || !settlement.success) {
      res.statusCode = 502;
      return res.end(JSON.stringify({ error: "Payment settlement failed" }));
    }
    res.statusCode = 200;
    res.setHeader("PAYMENT-RESPONSE", b64(settlement));
    return res.end(JSON.stringify({ quote, source: "GiwaQuotes" }));
  } catch (e) {
    res.statusCode = 502;
    return res.end(JSON.stringify({ error: "Facilitator unavailable" }));
  }
};
