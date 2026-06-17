function esc(value) { return String(value ?? "").replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }

export async function sendConfirmation(booking) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.BOOKING_FROM_EMAIL;
  if (!key || !from || !booking.email) return { sent: false, reason: "not-configured" };
  const owner = process.env.BOOKING_OWNER_EMAIL;
  const recipients = owner ? [booking.email, owner] : [booking.email];
  const q = booking.quote;
  const html = `<div style="font-family:Arial,sans-serif;max-width:620px;margin:auto;color:#2c2925">
    <h1>Reservation confirmed</h1><p>Thank you, ${esc(booking.fullName)}. Your stay at Merdz Spa &amp; Fitness Sky Apartments is confirmed.</p>
    <table style="width:100%;border-collapse:collapse"><tr><td style="padding:8px;border-bottom:1px solid #ddd">Reference</td><td style="padding:8px;border-bottom:1px solid #ddd"><b>${esc(booking.id)}</b></td></tr>
    <tr><td style="padding:8px;border-bottom:1px solid #ddd">Dates</td><td style="padding:8px;border-bottom:1px solid #ddd">${esc(booking.checkIn)} — ${esc(booking.checkOut)}</td></tr>
    <tr><td style="padding:8px;border-bottom:1px solid #ddd">Guests</td><td style="padding:8px;border-bottom:1px solid #ddd">${esc(booking.guests)}</td></tr>
    <tr><td style="padding:8px;border-bottom:1px solid #ddd">Paid</td><td style="padding:8px;border-bottom:1px solid #ddd"><b>${esc(q.total)} ${esc(q.currency)}</b></td></tr></table>
    <p>Your stay includes complimentary Sky Wellness access and 10% off massage treatments.</p></div>`;
  const res = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify({ from, to: recipients, subject: `Booking confirmed — ${booking.id}`, html }) });
  if (!res.ok) { console.error("Resend failed", await res.text()); return { sent: false, reason: "provider-error" }; }
  return { sent: true };
}
