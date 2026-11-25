"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AGES, AREAS, PATHS, QUESTIONS, STARTS, buildInsight } from "../lib/content.js";

const emptyForm = {
  name: "",
  phone: "",
  age: AGES[0],
  area: AREAS[0],
  start: STARTS[0],
  consent: false,
};

export function Booking() {
  const [path, setPath] = useState(null);
  const [step, setStep] = useState(0);
  const [picks, setPicks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const detailsRef = useRef(form);
  const savingRef = useRef(false);
  const leadRef = useRef(null);
  const router = useRouter();
  detailsRef.current = { form, path, picks };

  const insight = buildInsight(picks);
  const question = QUESTIONS[step];
  const finished = picks.length >= QUESTIONS.length;
  const progress = Math.round((Math.min(picks.length, QUESTIONS.length) / QUESTIONS.length) * 100);

  const live = path
    ? `Optional question ${Math.min(step + 1, QUESTIONS.length)} of ${QUESTIONS.length}. ${question?.text || ""}`
    : "Your details are required. The questions about your child are optional.";

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function choosePath(id) {
    setPath(id);
    setStep(0);
    setPicks([]);
    setFormError("");
  }

  function chooseOption(option) {
    const nextPicks = picks.slice(0, step).concat({
      ...option,
      question: question.text,
    });
    setPicks(nextPicks);
    setFormError("");
    if (step + 1 < QUESTIONS.length) setStep(step + 1);
  }

  function backQuestion() {
    if (step === 0) {
      setPath(null);
      setPicks([]);
      return;
    }
    setStep(step - 1);
    setPicks(picks.slice(0, -1));
  }

  function changeAnswers() {
    setFormError("");
    if (picks.length === 0) {
      setPath(null);
      setStep(0);
      return;
    }
    setPicks(picks.slice(0, -1));
    setStep(Math.max(0, picks.length - 1));
  }

  function leadBody(extra) {
    const current = detailsRef.current;
    const answers = buildInsight(current.picks);
    return {
      name: current.form.name,
      phone: current.form.phone,
      age: current.form.age,
      area: current.form.area,
      start: current.form.start,
      consent: current.form.consent,
      path: current.path,
      skipped: current.picks.length === 0,
      picks: current.picks.map((pick) => ({ question: pick.question, answer: pick.label })),
      summary: answers.summaryLine,
      mirror: answers.mirror,
      resultKey: answers.result.key,
      createdAt: leadRef.current?.createdAt,
      ...extra,
    };
  }

  async function persistLead(extra) {
    const id = leadRef.current?.id;
    const response = await fetch(id ? `/api/bookings/${id}` : "/api/bookings", {
      method: id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(leadBody(extra)),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "We couldn’t save that booking.");
    leadRef.current = data.booking;
    try {
      sessionStorage.setItem(`senyara-lead:${data.booking.id}`, JSON.stringify(data.booking));
    } catch {
      /* The thank-you page can still load the booking from the server. */
    }
    return data;
  }

  async function onDetails(event) {
    event.preventDefault();
    const digits = form.phone.replace(/\D/g, "");
    if (form.name.trim().length < 2 || digits.length < 7) {
      setFormError("Please add your name and a valid WhatsApp number.");
      return;
    }
    if (!form.consent) {
      setFormError("Please agree to be contacted about your free session.");
      return;
    }
    if (savingRef.current) return;
    savingRef.current = true;
    setSubmitting(true);
    setFormError("");
    try {
      const data = await persistLead({ slotId: "pending" });
      router.push(`/thank-you/${data.booking.id}`);
    } catch (error) {
      setFormError(error.message);
    } finally {
      savingRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <section id="book" className="band band-mint">
      <div className="wrap book">
        <div className="center stack-tight">
          <p className="eyebrow">Book your free online clarity session</p>
          <h2 className="display">
            Take the first step towards <em>understanding your child’s learning</em>
          </h2>
          <p className="lede-sm">
            Add your details to book. The questions about your child are optional, so answer them only if you want your specialist to prepare.
          </p>
        </div>

        <div className="book-card">
          <p className="sr-only" aria-live="polite">
            {live}
          </p>

          <form className="stack" onSubmit={onDetails} noValidate>
            <h3 className="serif">Your details</h3>
            <p className="quiet">These are required before you can book.</p>

            <label className="field" htmlFor="g-name">
              Your name
              <input
                id="g-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                value={form.name}
                onChange={(event) => update("name", event.target.value)}
              />
            </label>
            <label className="field" htmlFor="g-wa">
              WhatsApp number
              <input
                id="g-wa"
                name="tel"
                type="tel"
                autoComplete="tel"
                placeholder="+971"
                required
                value={form.phone}
                onChange={(event) => update("phone", event.target.value)}
              />
            </label>
            <div className="split">
              <label className="field" htmlFor="g-age">
                Child’s age
                <select id="g-age" required value={form.age} onChange={(event) => update("age", event.target.value)}>
                  {AGES.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
              <label className="field" htmlFor="g-area">
                Where do you live?
                <select id="g-area" required value={form.area} onChange={(event) => update("area", event.target.value)}>
                  {AREAS.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
            </div>
            <label className="field" htmlFor="g-start">
              When would you like support to start?
              <select id="g-start" required value={form.start} onChange={(event) => update("start", event.target.value)}>
                {STARTS.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="check-row" htmlFor="g-consent">
              <input
                id="g-consent"
                type="checkbox"
                required
                checked={form.consent}
                onChange={(event) => update("consent", event.target.checked)}
              />
              <span>I agree to be contacted about my free session. My answers are only used to prepare it.</span>
            </label>

            <div className="quiz-optional">
              <p className="optional-tag">Optional</p>
              <h3>About your child</h3>
              <p className="quiet">Answer only if you want to. You can submit without these.</p>

              {!path && (
                <>
                  <h3>Which sounds more like your child?</h3>
                  <div className="choice-grid one">
                    {PATHS.map((item) => (
                      <button key={item.id} type="button" className="choice" onClick={() => choosePath(item.id)}>
                        <strong>{item.title}</strong>
                        <span>{item.sub}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}

              {path && !finished && question && (
                <>
                  <div className="quiz-meta">
                    <span>About your child</span>
                    <span>
                      Question {step + 1} of {QUESTIONS.length}
                    </span>
                  </div>
                  <div
                    className="bar"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progress}
                    aria-label="Quiz progress"
                  >
                    <div className="bar-fill" style={{ width: `${progress}%` }} />
                  </div>
                  <h3>{question.text}</h3>
                  <div className="choice-grid">
                    {question.options.map((option) => (
                      <button key={option.label} type="button" className="choice flat" onClick={() => chooseOption(option)}>
                        {option.label}
                      </button>
                    ))}
                  </div>
                  <button type="button" className="text-btn back" onClick={backQuestion}>
                    ← Back
                  </button>
                </>
              )}

              {finished && (
                <>
                  <div className="summary-dark">
                    <strong>A starting picture, not a label.</strong> {insight.result.name}. {insight.summaryLine}
                  </div>
                  <div className="mirror">
                    {insight.mirror.map((line) => (
                      <span key={line}>• {line}</span>
                    ))}
                  </div>
                  <p className="quiet">{insight.result.text}</p>
                  <button type="button" className="text-btn back" onClick={changeAnswers}>
                    ← Change my answers
                  </button>
                </>
              )}
            </div>

            {formError && (
              <p className="form-error" role="alert">
                {formError}
              </p>
            )}
            <button type="submit" className="btn btn-green btn-cta" disabled={submitting}>
              {submitting ? "Submitting…" : "Submit"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
