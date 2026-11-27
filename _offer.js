// Shared x402 v2 offer for the GiwaQuotes API.
const PAY_TO = "0x29431B4FAeE63881B4eaB6663D35585dEa20C8C6"; // ryn's payout wallet
const USDC_BASE = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
const FACILITATOR = "https://x402.org/facilitator";

function origin(req) {
  const proto = (req.headers["x-forwarded-proto"] || "https").split(",")[0];
  return `${proto}://${req.headers["x-forwarded-host"] || req.headers.host}`;
}

function paymentOption() {
  return {
    scheme: "exact",
    network: "eip155:8453",
    amount: "1000", // 0.001 USDC (6 decimals)
    asset: USDC_BASE,
    payTo: PAY_TO,
    maxTimeoutSeconds: 120,
    extra: { name: "USD Coin", version: "2" },
  };
}

function offer(req) {
  return {
    x402Version: 2,
    error: "Payment required",
    resource: {
      url: `${origin(req)}/api/quote`,
      description: "Returns one random inspirational quote about learning and teachers, in Indonesian and English.",
      mimeType: "application/json",
      serviceName: "GiwaQuotes",
    },
    accepts: [paymentOption()],
  };
}

function cors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, PAYMENT-SIGNATURE, X-PAYMENT");
  res.setHeader("Access-Control-Expose-Headers", "PAYMENT-REQUIRED, PAYMENT-RESPONSE");
}

module.exports = { PAY_TO, FACILITATOR, origin, offer, paymentOption, cors };
