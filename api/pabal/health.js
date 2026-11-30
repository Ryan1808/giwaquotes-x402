const { send } = require("./_lib");
module.exports = (req, res) => send(res, 200, { ok: true, agent: "Muse Einstein", ticker: "MUSEE", actions: ["einstein.wisdom", "einstein.ask"] });
