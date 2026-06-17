import { json, methodNotAllowed } from "./lib/http.js";
import { getSettings } from "./lib/data.js";
import { paypalMode } from "./lib/paypal.js";

export default async (req) => {
  if (req.method !== "GET") return methodNotAllowed();
  const settings = await getSettings();
  const ppMode = paypalMode();
  const nlbLive = Boolean(process.env.NLB_GATEWAY_URL && process.env.NLB_MERCHANT_ID && process.env.NLB_SECRET && process.env.NLB_MODE === "live");
  return json({
    propertyName: settings.propertyName,
    currency: settings.currency,
    nightlyRate: settings.nightlyRate,
    cleaningFee: settings.cleaningFee,
    minNights: settings.minNights,
    maxNights: settings.maxNights,
    maxGuests: settings.maxGuests,
    paypal: { mode: ppMode, clientId: ppMode === "demo" ? null : process.env.PAYPAL_CLIENT_ID },
    nlb: { mode: nlbLive ? "live" : "demo" },
  });
};
