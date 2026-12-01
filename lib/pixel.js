"use client";

// Browser side of the Meta Pixel. The server sends the same events through the
// Conversions API with the same event IDs, so Meta counts each one only once.

export const LEAD_EVENT = "Lead";
export const SCHEDULE_EVENT = "Schedule";

export function metaEventId(eventName, bookingId) {
  return `${eventName.toLowerCase()}-${bookingId}`;
}

export function track(eventName, params = {}, eventId) {
  if (typeof window === "undefined" || typeof window.fbq !== "function") return;
  try {
    if (eventId) window.fbq("track", eventName, params, { eventID: eventId });
    else window.fbq("track", eventName, params);
  } catch {
    /* Tracking must never stop a booking. */
  }
}

// Fires an event at most once per browser tab, so a reload or a repeated
// Calendly message can't count the same booking twice.
export function trackOnce(eventName, bookingId, params = {}) {
  const eventId = metaEventId(eventName, bookingId);
  const key = `senyara-px:${eventId}`;
  try {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
  } catch {
    /* Private mode: still send it once from this page. */
  }
  track(eventName, params, eventId);
}
