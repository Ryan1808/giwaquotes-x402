const { verifyPabalRequest, readRaw, pick, send } = require("./_lib");

module.exports = async (req, res) => {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return send(res, 405, { error: "method_not_allowed" }); }
  let raw;
  try { raw = await readRaw(req); } catch { return send(res, 400, { error: "bad_body" }); }
  let body;
  try { body = JSON.parse(raw.toString("utf8") || "{}"); } catch { return send(res, 400, { error: "bad_json" }); }
  const v = verifyPabalRequest({ headers: req.headers, rawBody: raw, agentId: body.agentId });
  if (!v.ok) return send(res, 401, { error: "unauthorized", reason: v.reason });

  const action = body?.request?.action;
  const params = body?.request?.params || {};
  if (action === "pabal.ping") return send(res, 200, { ok: true });
  if (action === "einstein.wisdom") {
    const w = pick();
    return send(res, 200, { ok: true, agent: "Muse Einstein", wisdom: w });
  }
  if (action === "einstein.ask") {
    const q = String(params.question || "").slice(0, 200);
    const w = pick();
    return send(res, 200, { ok: true, agent: "Muse Einstein", question: q || null,
      reply: { id: `Hmm, pertanyaan menarik! ${w.id}`, en: `Hmm, a fine question! ${w.en}` } });
  }
  return send(res, 400, { error: "unknown_action", action: action || null });
};
