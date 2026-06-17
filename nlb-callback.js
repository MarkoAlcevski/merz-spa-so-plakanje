import { getStore } from "@netlify/blobs";
import { randomBytes } from "node:crypto";

const STORE_NAME = "merdz-booking-system";
const BOOKING_PREFIX = "booking/";
const LOCK_PREFIX = "night/";
const SETTINGS_KEY = "settings/main";

function store() {
  return getStore({ name: STORE_NAME, consistency: "strong" });
}

export function defaultSettings() {
  return {
    propertyName: "Merdz Spa & Fitness Sky Apartments",
    currency: process.env.BOOKING_CURRENCY || "EUR",
    nightlyRate: numberEnv("BOOKING_NIGHTLY_RATE", 80),
    cleaningFee: numberEnv("BOOKING_CLEANING_FEE", 20),
    minNights: numberEnv("BOOKING_MIN_NIGHTS", 1),
    maxNights: numberEnv("BOOKING_MAX_NIGHTS", 30),
    maxGuests: numberEnv("BOOKING_MAX_GUESTS", 4),
    holdMinutes: numberEnv("BOOKING_HOLD_MINUTES", 20),
    updatedAt: null,
  };
}

function numberEnv(name, fallback) {
  const n = Number(process.env[name]);
  return Number.isFinite(n) ? n : fallback;
}

export async function getSettings() {
  const saved = await store().get(SETTINGS_KEY, { type: "json", consistency: "strong" });
  return { ...defaultSettings(), ...(saved || {}) };
}

export async function saveSettings(input) {
  const current = await getSettings();
  const next = {
    ...current,
    currency: ["EUR", "MKD", "USD", "GBP"].includes(input.currency) ? input.currency : current.currency,
    nightlyRate: positiveNumber(input.nightlyRate, current.nightlyRate),
    cleaningFee: nonNegativeNumber(input.cleaningFee, current.cleaningFee),
    minNights: integerInRange(input.minNights, 1, 30, current.minNights),
    maxNights: integerInRange(input.maxNights, 1, 180, current.maxNights),
    maxGuests: integerInRange(input.maxGuests, 1, 20, current.maxGuests),
    holdMinutes: integerInRange(input.holdMinutes, 5, 120, current.holdMinutes),
    updatedAt: new Date().toISOString(),
  };
  if (next.maxNights < next.minNights) next.maxNights = next.minNights;
  await store().setJSON(SETTINGS_KEY, next);
  return next;
}

function positiveNumber(value, fallback) { const n = Number(value); return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : fallback; }
function nonNegativeNumber(value, fallback) { const n = Number(value); return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : fallback; }
function integerInRange(value, min, max, fallback) { const n = Number(value); return Number.isInteger(n) && n >= min && n <= max ? n : fallback; }

export function parseDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ""))) return null;
  const d = new Date(`${value}T12:00:00Z`);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function dateKey(d) { return d.toISOString().slice(0, 10); }

export function stayNights(checkIn, checkOut) {
  const start = parseDate(checkIn), end = parseDate(checkOut);
  if (!start || !end) return [];
  const out = [];
  for (let d = new Date(start); d < end; d.setUTCDate(d.getUTCDate() + 1)) out.push(dateKey(d));
  return out;
}

export function validateStay(checkIn, checkOut, guests, settings) {
  const nights = stayNights(checkIn, checkOut);
  const today = new Date(); today.setUTCHours(0, 0, 0, 0);
  const start = parseDate(checkIn);
  if (!start || !parseDate(checkOut) || nights.length < 1) throw publicError("Invalid stay dates", 400);
  if (start < today) throw publicError("Check-in cannot be in the past", 400);
  if (nights.length < settings.minNights) throw publicError(`Minimum stay is ${settings.minNights} night(s)`, 400);
  if (nights.length > settings.maxNights) throw publicError(`Maximum stay is ${settings.maxNights} night(s)`, 400);
  const g = Number(guests);
  if (!Number.isInteger(g) || g < 1 || g > settings.maxGuests) throw publicError(`Maximum number of guests is ${settings.maxGuests}`, 400);
  return nights;
}

export function quoteStay(checkIn, checkOut, settings) {
  const nights = stayNights(checkIn, checkOut).length;
  const subtotal = Math.round(nights * settings.nightlyRate * 100) / 100;
  const total = Math.round((subtotal + settings.cleaningFee) * 100) / 100;
  return { checkIn, checkOut, nights, nightlyRate: settings.nightlyRate, cleaningFee: settings.cleaningFee, subtotal, total, currency: settings.currency };
}

export function newBookingId() {
  const day = new Date().toISOString().slice(0, 10).replaceAll("-", "");
  return `MRDZ-${day}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function getBooking(id) {
  if (!/^MRDZ-[A-Z0-9-]+$/.test(String(id || ""))) return null;
  return store().get(`${BOOKING_PREFIX}${id}`, { type: "json", consistency: "strong" });
}

export async function saveBooking(booking, options = {}) {
  return store().setJSON(`${BOOKING_PREFIX}${booking.id}`, booking, options);
}

export async function listBookings() {
  const s = store();
  const { blobs } = await s.list({ prefix: BOOKING_PREFIX });
  const rows = await Promise.all(blobs.map((b) => s.get(b.key, { type: "json", consistency: "strong" })));
  return rows.filter(Boolean).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}

async function getLock(night) {
  return store().get(`${LOCK_PREFIX}${night}`, { type: "json", consistency: "strong" });
}

async function cleanupExpiredLock(night, lock) {
  if (!lock) return false;
  if (lock.status === "HOLD" && lock.expiresAt && new Date(lock.expiresAt).getTime() <= Date.now()) {
    const current = await getLock(night);
    if (current && current.bookingId === lock.bookingId && current.expiresAt === lock.expiresAt) {
      await store().delete(`${LOCK_PREFIX}${night}`);
      return true;
    }
  }
  return false;
}

export async function checkAvailability(checkIn, checkOut, excludeBookingId = null) {
  const nights = stayNights(checkIn, checkOut);
  const unavailable = [];
  for (const night of nights) {
    let lock = await getLock(night);
    if (lock && await cleanupExpiredLock(night, lock)) lock = null;
    if (lock && lock.bookingId !== excludeBookingId) unavailable.push(night);
  }
  return { available: unavailable.length === 0, unavailable };
}

export async function acquireStay(checkIn, checkOut, bookingId, expiresAt, status = "HOLD") {
  const s = store();
  const nights = stayNights(checkIn, checkOut);
  const acquired = [];
  try {
    for (const night of nights) {
      let existing = await getLock(night);
      if (existing && await cleanupExpiredLock(night, existing)) existing = null;
      if (existing) throw publicError("Selected dates have just been reserved by another guest", 409);
      const result = await s.setJSON(`${LOCK_PREFIX}${night}`, { bookingId, night, status, expiresAt }, { onlyIfNew: true });
      if (!result.modified) throw publicError("Selected dates have just been reserved by another guest", 409);
      acquired.push(night);
    }
    return nights;
  } catch (error) {
    await releaseStayByNights(acquired, bookingId);
    throw error;
  }
}

async function releaseStayByNights(nights, bookingId) {
  const s = store();
  for (const night of nights) {
    const lock = await getLock(night);
    if (lock?.bookingId === bookingId) await s.delete(`${LOCK_PREFIX}${night}`);
  }
}

export async function releaseStay(booking) {
  await releaseStayByNights(stayNights(booking.checkIn, booking.checkOut), booking.id);
}

export async function confirmStay(booking) {
  const s = store();
  for (const night of stayNights(booking.checkIn, booking.checkOut)) {
    const key = `${LOCK_PREFIX}${night}`;
    const entry = await s.getWithMetadata(key, { type: "json", consistency: "strong" });
    if (!entry?.data || entry.data.bookingId !== booking.id) throw publicError("Booking hold expired before payment confirmation", 409);
    const result = await s.setJSON(key, { bookingId: booking.id, night, status: "CONFIRMED", expiresAt: null }, { onlyIfMatch: entry.etag });
    if (!result.modified) throw publicError("Could not confirm the reserved dates", 409);
  }
}

export function publicBooking(booking) {
  return {
    id: booking.id, status: booking.status, paymentStatus: booking.paymentStatus,
    checkIn: booking.checkIn, checkOut: booking.checkOut, guests: booking.guests,
    quote: booking.quote, paymentMethod: booking.paymentMethod, createdAt: booking.createdAt,
  };
}

export function publicError(message, status = 400) {
  const e = new Error(message); e.publicMessage = message; e.status = status; return e;
}
