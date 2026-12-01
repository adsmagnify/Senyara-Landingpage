import crypto from "crypto";

// Meta Conversions API. It sends the same Lead and Schedule events as the
// browser pixel, with the same event IDs, so Meta still counts each booking
// once but no longer loses the ones an ad blocker or iOS privacy setting hides.
// It stays off until META_CAPI_TOKEN is set.

const PIXEL_ID = process.env.META_PIXEL_ID || "1124515266835520";
const API_VERSION = process.env.META_API_VERSION || "v23.0";

function sha256(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

// Meta matches phone numbers as digits with the country code. Parents in the
// UAE often type the local form (050 123 4567), so that is turned into 97150….
export function normalizePhone(raw) {
  let digits = String(raw || "").replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  else if (digits.startsWith("0")) digits = `971${digits.slice(1)}`;
  else if (digits.length === 9 && digits.startsWith("5")) digits = `971${digits}`;
  return digits;
}

function readCookie(header, name) {
  const match = String(header || "").match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return match ? decodeURIComponent(match[1]) : "";
}

// Collects what Meta needs to match the visitor, from the browser's request.
export function metaContext(request) {
  const headers = request.headers;
  const cookie = headers.get("cookie");
  const sourceUrl = headers.get("referer") || "";
  let fbc = readCookie(cookie, "_fbc");
  if (!fbc && sourceUrl) {
    try {
      const fbclid = new URL(sourceUrl).searchParams.get("fbclid");
      if (fbclid) fbc = `fb.1.${Date.now()}.${fbclid}`;
    } catch {
      /* Not a full URL. */
    }
  }
  const forwarded = headers.get("x-forwarded-for") || "";
  return {
    ip: forwarded.split(",")[0].trim() || headers.get("x-real-ip") || "",
    userAgent: headers.get("user-agent") || "",
    fbp: readCookie(cookie, "_fbp"),
    fbc,
    sourceUrl,
  };
}

export async function sendMetaEvent(eventName, booking, context = {}) {
  const token = process.env.META_CAPI_TOKEN;
  if (!token || !booking?.id) return { ok: false, code: "not_configured" };

  const userData = { external_id: [sha256(booking.id)], country: [sha256("ae")] };
  const phone = normalizePhone(booking.phone);
  if (phone) userData.ph = [sha256(phone)];
  const firstName = String(booking.name || "").trim().split(/\s+/)[0].toLowerCase();
  if (firstName) userData.fn = [sha256(firstName)];
  if (context.ip) userData.client_ip_address = context.ip;
  if (context.userAgent) userData.client_user_agent = context.userAgent;
  if (context.fbp) userData.fbp = context.fbp;
  if (context.fbc) userData.fbc = context.fbc;

  const event = {
    event_name: eventName,
    event_time: Math.floor(Date.now() / 1000),
    // Must match the eventID the browser pixel sends (lib/pixel.js) so Meta drops the duplicate.
    event_id: `${eventName.toLowerCase()}-${booking.id}`,
    action_source: "website",
    user_data: userData,
    custom_data: { content_name: "Free Online Clarity Session" },
  };
  if (context.sourceUrl) event.event_source_url = context.sourceUrl;

  const body = { data: [event] };
  if (process.env.META_TEST_EVENT_CODE) body.test_event_code = process.env.META_TEST_EVENT_CODE;

  try {
    const response = await fetch(
      `https://graph.facebook.com/${API_VERSION}/${PIXEL_ID}/events?access_token=${encodeURIComponent(token)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      },
    );
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error(`Meta ${eventName} for ${booking.id} was rejected: ${data?.error?.message || response.status}`);
      return { ok: false, code: "rejected" };
    }
    return { ok: true };
  } catch (error) {
    console.error(`Meta ${eventName} for ${booking.id} failed: ${error.message}`);
    return { ok: false, code: "network" };
  }
}
