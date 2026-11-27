const { origin, paymentOption, cors } = require("./_offer");
module.exports = (req, res) => {
  cors(res);
  res.setHeader("Content-Type", "application/json");
  const op = (summary) => ({
    summary,
    operationId: summary === "Get a quote" ? "getQuote" : "postQuote",
    "x-payment-info": paymentOption(),
    responses: {
      "200": { description: "One random quote", content: { "application/json": { schema: { type: "object", properties: { quote: { type: "object", properties: { id: { type: "string" }, en: { type: "string" } } }, source: { type: "string" } } } } } },
      "402": { description: "Payment required" },
    },
  });
  res.end(JSON.stringify({
    openapi: "3.0.3",
    info: { title: "GiwaQuotes", version: "1.0.0", description: "Inspirational quotes about learning and teachers (Indonesian + English), $0.001 per call over x402." },
    servers: [{ url: origin(req) }],
    paths: { "/api/quote": { get: op("Get a quote"), post: op("Post for a quote") } },
  }));
};
