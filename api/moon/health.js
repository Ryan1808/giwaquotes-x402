const { send } = require("../pabal/_lib");
module.exports = (req, res) => send(res, 200, { ok: true, agent: "Greatmoon", ticker: "MOON", actions: ["moon.phase", "moon.message"] });
