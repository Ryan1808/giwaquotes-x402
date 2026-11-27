const { cors } = require("./_offer");
module.exports = (req, res) => {
  cors(res);
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify({ name: "GiwaQuotes", paid_endpoint: "/api/quote", openapi: "/openapi.json", price: "0.001 USDC on Base via x402" }));
};
