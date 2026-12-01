"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AGES, AREAS, PATHS, QUESTIONS, buildInsight } from "../lib/content.js";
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
  const [area, setArea] = useState("");
  const [path, setPath] = useState("");
  const [step, setStep] = useState(0);
  const [picks, setPicks] = useState([]);
  const [error, setError] = useState({ field: "", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const savingRef = useRef(false);
  const optRef = useRef(null);
  const moveFocus = useRef(false);
  const router = useRouter();

  const finished = picks.length >= QUESTIONS.length;
  const question = path && !finished ? QUESTIONS[step] : null;
  const insight = finished ? buildInsight(picks) : null;
  const progress = Math.round(((step + 1) / QUESTIONS.length) * 100);
  const live = finished
    ? `Thanks. ${insight.result.name}.`
    : question
      ? `Question ${step + 1} of ${QUESTIONS.length}. ${question.text}`
      : "";

  // After a choice the buttons are replaced, so keep keyboard focus inside the box.
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    optRef.current?.querySelector("button")?.focus({ preventScroll: true });
  }, [path, step, finished]);

  function edit(field, setter) {
    return (value) => {
      setter(value);
      if (error.field === field) setError({ field: "", message: "" });
    };
  }
  const changeName = edit("name", setName);
  const changePhone = edit("phone", setPhone);
  const changeAge = edit("age", setAge);
  const changeArea = edit("area", setArea);

  function choosePath(id) {
    moveFocus.current = true;
    setPath(id);
    setStep(0);
    setPicks([]);
  }

  function chooseOption(option) {
    moveFocus.current = true;
    setPicks(picks.slice(0, step).concat({ ...option, question: question.text }));
    if (step + 1 < QUESTIONS.length) setStep(step + 1);
  }

  function back() {
    moveFocus.current = true;
    if (finished) {
      setPicks(picks.slice(0, -1));
      setStep(QUESTIONS.length - 1);
      return;
    }
    if (step === 0) {
      setPath("");
      setPicks([]);
      return;
    }
    setStep(step - 1);
    setPicks(picks.slice(0, step - 1));
  }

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
    if (!AREAS.includes(area)) return fail("area", "Please choose where you live.");
    if (savingRef.current) return;
    savingRef.current = true;
    setSubmitting(true);
    setError({ field: "", message: "" });
    const answers = picks.length ? buildInsight(picks) : null;
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone: number.phone,
          age,
          area,
          path: path || null,
          skipped: picks.length === 0,
          picks: picks.map((pick) => ({ question: pick.question, answer: pick.label })),
          summary: answers?.summaryLine || "",
          mirror: answers?.mirror || [],
          resultKey: answers?.result.key || "",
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

        <div className="field-pair">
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

          <label className="field" htmlFor="b-area">
            Where do you live?
            <select
              id="b-area"
              name="area"
              required
              className={area ? "" : "is-empty"}
              aria-invalid={invalid("area")}
              value={area}
              onChange={(event) => changeArea(event.target.value)}
            >
              <option value="">Select area</option>
              {AREAS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <p className="opt-label" aria-hidden="true">
        ○ Optional
      </p>
      <fieldset className="opt-box" ref={optRef}>
        {!path && (
          <>
            <legend>
              Which sounds more like your child?<span className="sr-only"> (optional)</span>
            </legend>
            <div className="pill-row">
              {PATHS.map((item) => (
                <button key={item.id} type="button" className="pill-opt" onClick={() => choosePath(item.id)}>
                  {item.title}
                </button>
              ))}
            </div>
          </>
        )}

        {question && (
          <>
            <legend>
              <span className="opt-step">
                Question {step + 1} of {QUESTIONS.length}
              </span>
              <span className="opt-bar" aria-hidden="true">
                <span style={{ width: `${progress}%` }} />
              </span>
              {question.text}
              <span className="sr-only"> (optional)</span>
            </legend>
            <div className="pill-row">
              {question.options.map((option) => (
                <button key={option.label} type="button" className="pill-opt" onClick={() => chooseOption(option)}>
                  {option.label}
                </button>
              ))}
            </div>
            <button type="button" className="opt-back" onClick={back}>
              ← Back
            </button>
          </>
        )}

        {finished && (
          <>
            <legend>About your child</legend>
            <div className="opt-result">
              <p className="opt-kicker">A starting picture, not a label</p>
              <p className="opt-name">{insight.result.name}</p>
              <ul className="opt-mirror">
                {insight.mirror.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              <p className="opt-text">{insight.result.text}</p>
            </div>
            <button type="button" className="opt-back" onClick={back}>
              ← Change my answers
            </button>
          </>
        )}
        <p className="sr-only" aria-live="polite">
          {live}
        </p>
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
        <span>✓ No diagnosis or report needed</span>
        <span>✓ Deira, Dubai</span>
      </p>
    </form>
  );
}
