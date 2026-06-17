export function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...extraHeaders,
    },
  });
}

export function methodNotAllowed() {
  return json({ error: "Method not allowed" }, 405, { Allow: "GET, POST, PUT, OPTIONS" });
}

export async function readBody(req) {
  const type = req.headers.get("content-type") || "";
  if (type.includes("application/json")) return req.json();
  if (type.includes("application/x-www-form-urlencoded") || type.includes("multipart/form-data")) {
    const fd = await req.formData();
    return Object.fromEntries(fd.entries());
  }
  const text = await req.text();
  if (!text) return {};
  try { return JSON.parse(text); } catch { return Object.fromEntries(new URLSearchParams(text)); }
}

export function cleanString(value, max = 500) {
  return String(value ?? "").trim().replace(/[\u0000-\u001F\u007F]/g, " ").slice(0, max);
}

export function safeError(error) {
  console.error(error);
  return json({ error: error?.publicMessage || "Unexpected server error" }, error?.status || 500);
}
