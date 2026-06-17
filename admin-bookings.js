export function paypalMode() {
  if (!process.env.PAYPAL_CLIENT_ID || !process.env.PAYPAL_CLIENT_SECRET) return "demo";
  return process.env.PAYPAL_ENV === "live" ? "live" : "sandbox";
}
function base() { return paypalMode() === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com"; }
export async function paypalToken() {
  const auth = Buffer.from(`${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`).toString("base64");
  const res = await fetch(`${base()}/v1/oauth2/token`, { method: "POST", headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/x-www-form-urlencoded" }, body: "grant_type=client_credentials" });
  if (!res.ok) throw new Error(`PayPal authentication failed: ${await res.text()}`);
  return (await res.json()).access_token;
}
export async function paypalRequest(path, options = {}) {
  const token = await paypalToken();
  const res = await fetch(`${base()}${path}`, { ...options, headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "PayPal-Request-Id": options.requestId || crypto.randomUUID(), ...(options.headers || {}) } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { const e = new Error(data.message || "PayPal request failed"); e.details = data; throw e; }
  return data;
}
