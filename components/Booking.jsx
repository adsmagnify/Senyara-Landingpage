"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AGES, PATHS } from "../lib/content.js";
import { LEAD_EVENT, track, trackOnce } from "../lib/pixel.js";

export function WhatsAppIcon({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

export function trackWhatsApp() {
  track("Contact", { content_name: "WhatsApp chat" });
}

// The field shows a fixed +971. Parents can still type a full international number.
function fullPhone(raw) {
  const value = raw.trim();
  const digits = value.replace(/\D/g, "");
  if (value.startsWith("+")) return { phone: `+${digits}`, digits };
  if (digits.startsWith("00")) return { phone: `+${digits.slice(2)}`, digits: digits.slice(2) };
  if (digits.startsWith("971") && digits.length >= 11) return { phone: `+${digits}`, digits };
  const local = digits.replace(/^0+/, "");
  return { phone: local ? `+971 ${local}` : "", digits: local, local: true };
}

export function BookingForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [age, setAge] = useState("");
  const [path, setPath] = useState("");
  const [error, setError] = useState({ field: "", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const savingRef = useRef(false);
  const router = useRouter();

  function edit(field, setter) {
    return (value) => {
      setter(value);
      if (error.field === field) setError({ field: "", message: "" });
    };
  }
  const changeName = edit("name", setName);
  const changePhone = edit("phone", setPhone);
  const changeAge = edit("age", setAge);

  function fail(field, message) {
    setError({ field, message });
    document.getElementById(`b-${field}`)?.focus();
  }

  async function onSubmit(event) {
    event.preventDefault();
    const number = fullPhone(phone);
    const validPhone = number.local
      ? number.digits.length >= 7 && number.digits.length <= 12
      : number.digits.length >= 7 && number.digits.length <= 15;
    if (name.trim().length < 2) return fail("name", "Please add your name.");
    if (!validPhone) return fail("phone", "Please add a valid WhatsApp number.");
    if (!AGES.includes(age)) return fail("age", "Please choose your child’s age.");
    if (savingRef.current) return;
    savingRef.current = true;
    setSubmitting(true);
    setError({ field: "", message: "" });
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone: number.phone,
          age,
          path: path || null,
          skipped: !path,
          consent: true,
          slotId: "pending",
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.booking) throw new Error(data.error || "We couldn’t save that booking. Please try again.");
      const booking = data.booking;
      try {
        sessionStorage.setItem(`senyara-lead:${booking.id}`, JSON.stringify(booking));
      } catch {
        /* The thank-you page can still load the booking from the server. */
      }
      trackOnce(LEAD_EVENT, booking.id, {
        content_name: "Free Online Clarity Session",
        content_category: path || "not_chosen",
      });
      router.push(`/thank-you/${booking.id}`);
    } catch (err) {
      savingRef.current = false;
      setSubmitting(false);
      setError({ field: "", message: err.message });
    }
  }

  const invalid = (field) => (error.field === field ? true : undefined);

  return (
    <form id="book" className="hero-form" onSubmit={onSubmit} noValidate aria-labelledby="book-title">
      <div className="form-card">
        <div className="form-head">
          <h2 id="book-title" className="form-title">
            Book your free session
          </h2>
          <p className="form-sub">Free, online, 30 min. Pick a time next.</p>
        </div>

        <label className="field" htmlFor="b-name">
          Your name
          <input
            id="b-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="e.g. Sara"
            required
            aria-invalid={invalid("name")}
            value={name}
            onChange={(event) => changeName(event.target.value)}
          />
        </label>

        <label className="field" htmlFor="b-phone">
          WhatsApp number
          <span className="phone-row">
            <span className="phone-prefix">+971</span>
            <input
              id="b-phone"
              name="tel"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              placeholder="50 123 4567"
              required
              aria-invalid={invalid("phone")}
              value={phone}
              onChange={(event) => changePhone(event.target.value)}
            />
          </span>
        </label>

        <label className="field" htmlFor="b-age">
          Child’s age
          <select
            id="b-age"
            name="age"
            required
            className={age ? "" : "is-empty"}
            aria-invalid={invalid("age")}
            value={age}
            onChange={(event) => changeAge(event.target.value)}
          >
            <option value="">Select age</option>
            {AGES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className="opt-label" aria-hidden="true">
        ○ Optional
      </p>
      <fieldset className="opt-box">
        <legend>
          Which sounds more like your child?<span className="sr-only"> (optional)</span>
        </legend>
        <div className="pill-row">
          {PATHS.map((item) => (
            <label key={item.id} className="pill-opt">
              <input
                type="radio"
                name="path"
                value={item.id}
                checked={path === item.id}
                onChange={() => setPath(item.id)}
              />
              <span>{item.title}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {error.message && (
        <p className="form-error" role="alert">
          {error.message}
        </p>
      )}

      <button type="submit" className="form-submit" disabled={submitting}>
        {submitting ? "Saving…" : "Book my free session →"}
      </button>
      <p className="form-note">
        Free, with no obligation. By booking, you agree we can contact you on WhatsApp about this session.
      </p>
      <p className="form-trust">
        <span>✓ Free</span>
        <span>✓ Not medical</span>
        <span>✓ Deira, Dubai</span>
      </p>
    </form>
  );
}
