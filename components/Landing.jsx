"use client";

import { useEffect, useRef, useState } from "react";
import { BookingForm, WhatsAppIcon, trackWhatsApp } from "./Booking.jsx";
import {
  FAQS,
  GROWTH,
  PAINS,
  PROFILE,
  ROUTINE,
  STACK,
  STANDARDS,
  STEPS,
  STRATEGIES,
  WA_GENERAL,
} from "../lib/content.js";

function Check() {
  return (
    <svg className="tick" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12.5 9.2 17 19 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 5v14l11-7z" fill="#113B24" />
    </svg>
  );
}

function Header({ formInView }) {
  return (
    <>
      <div className="topbar">
        <strong>Free Online Clarity Session</strong> · Book in 30 seconds<span className="hide-sm">, then pick a time</span>
      </div>
      <header className="site-header">
        <div className="header-row">
          <a href="#top" className="brand-lockup">
            <img src="/logo-stack.jpg" alt="" />
            <span>
              Senyara<br className="brand-break" /> Learning
            </span>
          </a>
          <div className="header-actions">
            <span className="header-place">
              <span className="hide-sm">Centre in </span>Deira, Dubai
            </span>
            <a
              className={`btn btn-green header-book hide-sm${formInView ? "" : " is-on"}`}
              href="#book"
              tabIndex={formInView ? -1 : undefined}
              aria-hidden={formInView ? "true" : undefined}
            >
              Book free session
            </a>
            <a className="header-wa hide-sm" href={WA_GENERAL} target="_blank" rel="noreferrer" onClick={trackWhatsApp}>
              <WhatsAppIcon size={18} />
              WhatsApp us
            </a>
          </div>
        </div>
      </header>
    </>
  );
}

function SoundIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" />
      <path d="M16.5 9.5l5 5m0-5l-5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

const VSL_SRC = "/Senyara-VSL-16x9-preview-720p....mp4";
const STORY_SRC = "/senyara%20testimonial.mp4";

function Hero() {
  const videoRef = useRef(null);
  // "idle": poster and play button. "muted": playing on its own without sound. "sound": the parent turned sound on.
  const [mode, setMode] = useState("idle");
  const modeRef = useRef(mode);
  modeRef.current = mode;

  // Browsers only allow autoplay without sound. Start once the page has loaded so the form comes first.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || navigator.connection?.saveData) return undefined;
    let cancelled = false;
    const start = () => {
      if (cancelled || modeRef.current !== "idle") return;
      video.muted = true;
      video.loop = true;
      if (!video.getAttribute("src")) video.src = VSL_SRC;
      video
        .play()
        .then(() => {
          if (!cancelled) setMode((current) => (current === "idle" ? "muted" : current));
        })
        .catch(() => {
          /* Autoplay was blocked, so the play button stays. */
        });
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", start);
    };
  }, []);

  // Play from the start with sound.
  const playWithSound = () => {
    const video = videoRef.current;
    if (!video) return;
    if (!video.getAttribute("src")) video.src = VSL_SRC;
    video.muted = false;
    video.loop = false;
    video.currentTime = 0;
    setMode("sound");
    video.play().catch(() => setMode("idle"));
  };

  return (
    <section className="hero">
      <div className="hero-inner hero-grid">
        <div className="hero-left">
          <div className="hero-head">
            <p className="pill">Free Online Clarity Session · For parents across the UAE</p>
            <h1>
              <span className="line">Your child is putting in the effort.</span>{" "}
              <span className="line">So what’s still getting in the way?</span>
            </h1>
            <p className="hero-copy">
              Homework battles, effort that isn’t showing, confidence slipping. Watch this 2-minute message, then book a free online session to find out what’s really going on.
            </p>
          </div>
          <div className="hero-media">
            <div className="chips">
              {STACK.map((item) => (
                <span key={item.t} className="chip">
                  <Check /> {item.t}
                </span>
              ))}
            </div>
            <p className="video-label" aria-hidden="true">
              Watch · 2 min
            </p>
            <div className="video-shell">
              <div className={`video${mode === "idle" ? "" : " is-playing"}`}>
                <video
                  ref={videoRef}
                  className="vsl"
                  poster="/hero.jpg"
                  controls={mode === "sound"}
                  playsInline
                  preload="none"
                />
                {mode === "idle" && (
                  <>
                    <span className="video-badge">Watch · 2 min</span>
                    <button type="button" className="play" aria-label="Play the message" onClick={playWithSound}>
                      <PlayIcon />
                    </button>
                  </>
                )}
                {mode === "muted" && (
                  <button type="button" className="vsl-sound" onClick={playWithSound} aria-label="Turn on sound">
                    <span>
                      <SoundIcon />
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="hero-form-slot">
          <BookingForm />
        </div>
      </div>
    </section>
  );
}

const STORY_GAINS = [
  "Looks forward to his lessons",
  "Feels less overwhelmed before assessments",
  "Math tests? “It’s easy.”",
];

function ParentStory() {
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  const play = () => {
    const video = videoRef.current;
    if (!video) return;
    if (!video.getAttribute("src")) video.src = STORY_SRC;
    video.muted = false;
    setPlaying(true);
    video.play().catch(() => setPlaying(false));
  };

  return (
    <section className="band band-plain" aria-labelledby="parent-story">
      <div className="wrap story">
        <div className={`story-frame${playing ? " is-playing" : ""}`}>
          <video
            ref={videoRef}
            poster="/katrina-story.jpg"
            playsInline
            preload="none"
            controls={playing}
            onEnded={() => setPlaying(false)}
          />
          {!playing && (
            <button type="button" className="story-play" onClick={play}>
              <span>
                <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M8 5v14l11-7z" fill="currentColor" />
                </svg>
                Katrina’s video
              </span>
            </button>
          )}
        </div>
        <div className="story-copy">
          <p className="eyebrow">A parent’s story</p>
          <h2 id="parent-story" className="story-quote">
            <span>“He was trying so hard.</span>
            <span>I just couldn’t help him with it.”</span>
          </h2>
          <p>
            Katrina’s son Kian loves to learn. He’d stay up until midnight studying during exams, but algebra still left him stuck. Here’s what changed in 4 weeks.
          </p>
          <p className="story-changed">What changed for Kian:</p>
          <ul className="story-gains">
            {STORY_GAINS.map((line) => (
              <li key={line}>
                <Check /> {line}
              </li>
            ))}
          </ul>
          <blockquote className="story-note">
            <p>
              “Seeking additional support doesn’t mean I’m giving up my responsibilities as a mum. It’s finding the right people to complement them.”
            </p>
            <footer>— Katrina, Kian’s mum · Senyara parent</footer>
          </blockquote>
          <div className="cta-block story-cta">
            <a className="btn btn-green btn-cta" href="#book">
              Book my free Clarity Session →
            </a>
            <span>Free · Online · 30 min · No obligation</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="band">
      <div className="wrap faq">
        <p className="eyebrow center">Quick answers</p>
        <h2 className="display center">Before you book</h2>
        <div className="faq-list">
          {FAQS.map(([question, answer], index) => {
            const isOpen = open === index;
            return (
              <div key={question} className="faq-item">
                <button
                  type="button"
                  className="faq-q"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? -1 : index)}
                >
                  <span>{question}</span>
                  <span aria-hidden="true">{isOpen ? "−" : "+"}</span>
                </button>
                {isOpen && <p className="faq-a">{answer}</p>}
              </div>
            );
          })}
        </div>
        <div className="cta-block faq-cta">
          <a className="btn btn-green btn-cta" href="#book">
            Book my Free Online Clarity Session →
          </a>
          <span>Takes 30 seconds to book</span>
        </div>
      </div>
    </section>
  );
}

function useFormInView() {
  const [inView, setInView] = useState(true);
  useEffect(() => {
    const form = document.getElementById("book");
    if (!form || typeof IntersectionObserver === "undefined") return undefined;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0 });
    observer.observe(form);
    return () => observer.disconnect();
  }, []);
  return inView;
}

function useBookLinks() {
  useEffect(() => {
    function onClick(event) {
      const link = event.target.closest?.('a[href="#book"]');
      if (!link) return;
      const form = document.getElementById("book");
      if (!form) return;
      event.preventDefault();
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      form.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      if (window.location.hash !== "#book") history.replaceState(null, "", "#book");
      window.setTimeout(() => document.getElementById("b-name")?.focus({ preventScroll: true }), reduce ? 0 : 450);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
}

// Phone-only bottom bar, always on screen (desktop keeps these in the sticky header).
function Dock() {
  return (
    <div className="dock">
      <a
        className="dock-wa"
        href={WA_GENERAL}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with us on WhatsApp"
        onClick={trackWhatsApp}
      >
        <WhatsAppIcon size={22} />
      </a>
      <a className="btn btn-green dock-book" href="#book">
        Book free session
      </a>
    </div>
  );
}

export default function App() {
  useBookLinks();
  const formInView = useFormInView();
  return (
    <div className="page" id="top">
      <a className="skip" href="#book">
        Skip to booking
      </a>
      <Header formInView={formInView} />
      <main>
        <Hero />

        <section className="trust" aria-label="Where Senyara works">
          <div className="wrap trust-row">
            <span><Check /> Senyara Learning Specialists</span>
            <span><Check /> Online, anywhere in the UAE</span>
            <span><Check /> Centre in Deira, Dubai</span>
          </div>
        </section>

        <section className="band band-plain">
          <div className="wrap section">
            <p className="eyebrow center">Does this sound familiar?</p>
            <h2 className="display center">
              You’ve tried everything you can. <em>The struggles continue.</em>
            </h2>
            <div className="cards four">
              {PAINS.map((item) => (
                <article key={item.t} className="card pain">
                  <h3>{item.t}</h3>
                  <p>{item.d}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="band band-plain tight">
          <div className="wrap">
            <div className="reframe">
              <p className="eyebrow gold">Why it keeps happening</p>
              <p className="reframe-title">
                Without understanding how your child learns, you may simply be <em>repeating the same approach and getting the same results.</em>
              </p>
              <p>At Senyara Learning, we believe every child deserves to be understood. That’s where real progress starts.</p>
              <a className="btn btn-gold" href="#book">
                Understand my child’s learning
              </a>
            </div>
          </div>
        </section>

        <ParentStory />

        <section id="offer" className="band">
          <div className="wrap section">
            <p className="eyebrow center">Your free online clarity session</p>
            <h2 className="display center">
              What you’ll <em>leave with</em>
            </h2>
            <p className="lede-sm center">A clearer picture of your child’s learning, and practical next steps. Free, and yours to keep.</p>
            <div className="cards three">
              {STACK.map((item) => (
                <article key={item.n} className="card offer">
                  <span className="num">{item.n}</span>
                  <h3>{item.t}</h3>
                  <p>{item.d}</p>
                </article>
              ))}
            </div>
            <div className="cta-block">
              <a className="btn btn-green btn-cta" href="#book">
                Book my Free Online Clarity Session →
              </a>
              <span>Takes 2 minutes to book</span>
            </div>
          </div>
        </section>

        <section className="band band-green">
          <div className="wrap section">
            <p className="eyebrow center">A look inside</p>
            <h2 className="display center">
              Not a homework plan.
              <br />
              <em>A picture of how your child learns.</em>
            </h2>
            <p className="lede-sm center">
              Tutoring looks at the next topic. A Senyara Learning Specialist looks at the whole learner: how they approach learning, understand and retain information, work through tasks, and build confidence and independence.
            </p>
            <div className="samples">
              <article className="sample">
                <span className="ribbon">Sample</span>
                <header>
                  <h3>Personal Learning Profile</h3>
                  <p>Learner: A.M. · Age 9</p>
                </header>
                <div className="profile">
                  {PROFILE.map((row) => (
                    <div key={row.a} className="profile-row">
                      <span>{row.a}</span>
                      <span className={`badge ${row.tone}`}>{row.s}</span>
                    </div>
                  ))}
                </div>
                <div className="pair">
                  <div className="pair-good">
                    <strong>Learns best when</strong>
                    Steps are shown visually · Tasks are short · Ideas are talked through first
                  </div>
                  <div className="pair-hard">
                    <strong>What gets in the way</strong>
                    Long spoken instructions · Getting started · Worry about mistakes
                  </div>
                </div>
                <p className="priorities">
                  <strong>Support priorities</strong>
                  <br />
                  1. Start tasks with more independence
                  <br />
                  2. Understand and remember new learning more securely
                  <br />
                  3. Build on their strength in sharing ideas
                </p>
              </article>

              <article className="sample">
                <span className="ribbon">Sample</span>
                <header>
                  <h3>Learning Routine Checklist</h3>
                  <p>A calm weekly routine to keep learning steady at home</p>
                </header>
                <div className="routine">
                  {ROUTINE.map((item) => (
                    <div key={item.t} className="routine-item">
                      <span className="box">
                        <Check />
                      </span>
                      <p>
                        <strong>{item.t}</strong> {item.d}
                      </p>
                    </div>
                  ))}
                </div>
              </article>
            </div>

            <div className="cards three strategy-row">
              {STRATEGIES.map((item) => (
                <article key={item.t} className="card strategy">
                  <p className="eyebrow">Study-habit strategy</p>
                  <h3>{item.t}</h3>
                  <p className="gets">{item.w}</p>
                  <p>{item.h}</p>
                </article>
              ))}
            </div>
            <p className="fine">Illustrative samples. Every profile and routine is written for the individual learner.</p>
          </div>
        </section>

        <section id="how" className="band">
          <div className="wrap section">
            <p className="eyebrow center">How it works</p>
            <h2 className="display center">
              3 simple steps, <em>all online</em>
            </h2>
            <div className="cards three">
              {STEPS.map((item) => (
                <article key={item.k} className="card step">
                  <p className="eyebrow">{item.k}</p>
                  <h3>{item.t}</h3>
                  <p>{item.d}</p>
                </article>
              ))}
            </div>
            <div className="cta-block">
              <a className="btn btn-green btn-cta" href="#book">
                Book my Free Online Clarity Session →
              </a>
            </div>
          </div>
        </section>

        <section className="band band-plain">
          <div className="wrap section">
            <p className="eyebrow center">Beyond the first session</p>
            <h2 className="display center">
              Support that grows <em>with your child</em>
            </h2>
            <p className="lede-sm center">If you choose ongoing support, it follows your child’s development, not just the school calendar.</p>
            <div className="cards four">
              {GROWTH.map((item) => (
                <article key={item.k} className="card">
                  <span className="kicker">{item.k}</span>
                  <h3>{item.t}</h3>
                  <p>{item.d}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="band band-plain tight" id="specialist">
          <div className="wrap who">
            <div className="who-copy">
              <p className="eyebrow">Who you’ll meet</p>
              <h2 className="display">
                A Senyara <em>Learning Specialist</em>
              </h2>
              <p>A trained specialist who looks at how your child learns, not just what they’re studying.</p>
              <p className="founder">Senyara was founded by a parent who experienced first-hand what it means to search for the right learning support for her own child.</p>
              <div className="photo-row">
                <figure className="photo">
                  <img src="/hero.jpg" alt="A parent and child working together at a table" />
                  <figcaption>Learning that starts with being understood</figcaption>
                </figure>
                <div className="centre">
                  <p className="eyebrow gold">The centre</p>
                  <p>Block A, Business Village, Deira, Dubai</p>
                  <p>Monday to Saturday, 9am to 6pm GST</p>
                  <a href="https://www.google.com/maps/search/?api=1&query=Block+A+Business+Village+Deira+Dubai" target="_blank" rel="noreferrer">
                    Open in Maps
                  </a>
                </div>
              </div>
            </div>
            <div className="who-side">
              <div className="cards two">
                {STANDARDS.map((item) => (
                  <article key={item.t} className="card compact">
                    <h3><Check /> {item.t}</h3>
                    <p>{item.d}</p>
                  </article>
                ))}
              </div>
              <div className="cards two">
                <article className="card compact proof">
                  <h3>Started by a parent</h3>
                  <p>The centre exists because one family needed support that looked at the child, not only the class they were missing.</p>
                </article>
                <article className="card compact proof">
                  <h3>Free, and yours to keep</h3>
                  <p>The session and the profile, strategies, and routine are free. Continuing afterwards is your decision.</p>
                </article>
              </div>
            </div>
          </div>
        </section>

        <Faq />
      </main>

      <footer className="site-footer">
        <div className="wrap foot">
          <div>
            <p className="brand">Senyara Learning</p>
            <p className="tag">Where every child is seen.</p>
            <p>A structured, specialist-led learning support center.</p>
          </div>
          <div>
            <p className="foot-label">Visit us</p>
            <p>Block A, Business Village, Deira, Dubai, UAE</p>
            <p>Monday to Saturday, 9am to 6pm GST</p>
          </div>
          <div>
            <p className="foot-label">Contact</p>
            <a href="tel:+97143764924">+971 4 376 4924</a>
            <a href="https://wa.me/971565480898" target="_blank" rel="noreferrer" onClick={trackWhatsApp}>WhatsApp +971 56 548 0898</a>
            <a href="mailto:learn@senyaralearning.com">learn@senyaralearning.com</a>
          </div>
          <div>
            <p className="foot-label">Follow</p>
            <a href="https://www.instagram.com/senyaralearning/" target="_blank" rel="noreferrer">Instagram</a>
            <a href="https://www.facebook.com/people/Senyara-Learning/61591473929124/" target="_blank" rel="noreferrer">Facebook</a>
            <a href="https://www.linkedin.com/company/senyara-learning/" target="_blank" rel="noreferrer">LinkedIn</a>
          </div>
          <p className="legal">© 2026 Senyara Learning FZCO · Dubai, UAE</p>
        </div>
      </footer>

      <Dock />
    </div>
  );
}
