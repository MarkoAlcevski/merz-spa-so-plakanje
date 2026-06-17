import { createHmac, timingSafeEqual } from "node:crypto";

function secret() { return process.env.ADMIN_JWT_SECRET || process.env.ADMIN_PASSWORD || "merdz-demo-secret-change-me"; }
function b64(value) { return Buffer.from(value).toString("base64url"); }
function sign(value) { return createHmac("sha256", secret()).update(value).digest("base64url"); }

export function demoAllowed() { return process.env.BOOKING_DEMO_MODE !== "false"; }
export function adminPassword() { return process.env.ADMIN_PASSWORD || (demoAllowed() ? "merdz-demo-admin" : ""); }

export function createAdminToken() {
  const payload = b64(JSON.stringify({ role: "admin", exp: Date.now() + 8 * 60 * 60 * 1000 }));
  return `${payload}.${sign(payload)}`;
}

export function verifyAdmin(req) {
  const auth = req.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  const expected = sign(payload);
  try {
    if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return false;
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return data.role === "admin" && Number(data.exp) > Date.now();
  } catch { return false; }
}
