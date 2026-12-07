import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";

import { CONTACT } from "./contact-data";
import { Globe } from "./globe";
import { LoopVideo, reducedMotion, useInView, useReveal, useScrollVar } from "./motion";

type Vars = CSSProperties & Record<`--${string}`, string | number>;

/* ───────────────────────── Hero call to action ───────────────────────── */

export function HeroCta() {
  return (
    <a className="dc-btn" href="#contact">
      <span>Let's create something amazing</span>
      <i aria-hidden="true">→</i>
    </a>
  );
}

/* ───────────────────────── Services band (marquee) ───────────────────── */

const DISCIPLINES = ["Branding", "Strategy", "Design", "Media buying", "Community management", "Content"];

export function Band() {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref);
  const row = (
    <span className="dc-band__row">
      {DISCIPLINES.map((d) => (
        <span key={d}>
          {d}
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" />
          </svg>
        </span>
      ))}
    </span>
  );
  return (
    <div className="dc-band" ref={ref} data-run={visible || undefined} aria-label={DISCIPLINES.join(", ")}>
      <div className="dc-band__track" aria-hidden="true">
        {row}
        {row}
      </div>
    </div>
  );
}

/* ───────────────────────── Services: pinned horizontal rail ──────────── */

const SERVICES = [
  {
    n: "01",
    title: "Branding",
    line: "Identities people recognize at first touch.",
    clip: "seal",
  },
  {
    n: "02",
    title: "Strategy & media buying",
    line: "Every peso aimed at the bullseye, measured in sales.",
    clip: "dart",
  },
  {
    n: "03",
    title: "Design & content",
    line: "Visuals that stop the scroll and stay in mind.",
    clip: "lens",
  },
  {
    n: "04",
    title: "Community management",
    line: "Conversations that turn followers into fans.",
    clip: "social",
  },
];

export function Services() {
  const ref = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  useScrollVar(ref, "pin");
  useReveal(ref);

  // Desktop rail: how far the track must travel, in px, kept on resize.
  useEffect(() => {
    const section = ref.current;
    const track = trackRef.current;
    if (!section || !track) return;
    const measure = () => {
      const shift = Math.max(track.scrollWidth - window.innerWidth, 0);
      section.style.setProperty("--shift", String(shift));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    return () => ro.disconnect();
  }, []);

  return (
    <section className="dc-services" id="services" ref={ref}>
      <div className="dc-services__pin">
        <header className="dc-services__head">
          <p className="dc-kicker" data-reveal>
            What we do
          </p>
          <h2 className="dc-h2" data-reveal>
            A full marketing department <em>at your service</em>
          </h2>
        </header>
        <div className="dc-services__track" ref={trackRef}>
          {SERVICES.map((s) => (
            <article className="dc-service" key={s.n} data-reveal>
              <div className="dc-service__media">
                <LoopVideo
                  className="dc-service__video"
                  mobileSrc={`assets/loops/${s.clip}-hd-mobile.mp4`}
                  poster={`assets/loops/${s.clip}-hd.webp`}
                  src={`assets/loops/${s.clip}-hd.mp4`}
                />
              </div>
              <div className="dc-service__copy">
                <span className="dc-service__n">{s.n}</span>
                <h3>{s.title}</h3>
                <p>{s.line}</p>
              </div>
            </article>
          ))}
        </div>
        <div className="dc-services__bar" aria-hidden="true">
          <i />
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Count up ──────────────────────────────────── */

function CountUp({ to, prefix = "", suffix = "", ms = 1400 }: { to: number; prefix?: string; suffix?: string; ms?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!seen) return;
    if (reducedMotion()) {
      setV(to);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / ms);
      setV(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [seen, to, ms]);
  return (
    <span ref={ref} className="dc-count">
      {prefix}
      {v}
      {suffix}
    </span>
  );
}

/* ───────────────────────── Work: pinned case reel ────────────────────── */

const CASES = [
  { name: "Inesperado", tag: "Independent film", img: "cinema" },
  { name: "Encabritados", tag: "Brand & social", img: "horse" },
  { name: "The Melrose Garden", tag: "Brand & digital", img: "garden" },
  { name: "Chem Dry Infinity Clean", tag: "Growth & performance", img: "clean" },
];

/**
 * One pinned stage; scrolling plays the cases like a reel. Each new case
 * opens from a ripple (a circle on desktop, a compositor-only slide on
 * phones). Only the active index goes through React; the reveal itself is
 * pure CSS driven by --t.
 */
export function Work() {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const n = CASES.length;
  useScrollVar(ref, "pin", (p) => {
    const t = p * (n - 1);
    ref.current?.style.setProperty("--t", t.toFixed(4));
    const idx = Math.min(n - 1, Math.floor(t + 0.45));
    setActive((a) => (a === idx ? a : idx));
  });

  return (
    <section className="dc-reel" id="work" ref={ref} style={{ "--n": n } as Vars}>
      <div className="dc-reel__stage">
        {CASES.map((c, i) => (
          <figure className="dc-reel__slide" key={c.name} style={{ "--i": i } as Vars} aria-hidden="true">
            <img
              alt=""
              decoding="async"
              loading={i === 0 ? "eager" : "lazy"}
              sizes="100vw"
              src={`assets/work/${c.img}-1400.webp`}
              srcSet={`assets/work/${c.img}-800.webp 800w, assets/work/${c.img}-1400.webp 1400w, assets/work/${c.img}-2200.webp 2200w`}
            />
          </figure>
        ))}
        <div className="dc-reel__shade" aria-hidden="true" />

        <header className="dc-reel__head">
          <p className="dc-kicker">Portfolio</p>
          <h2 className="dc-reel__h2">
            The footprints <em>we've helped shape</em>
          </h2>
        </header>

        <p className="dc-reel__count" aria-hidden="true">
          <span className="dc-reel__digits">
            <span style={{ transform: `translate3d(0, ${-active}em, 0)` }}>
              {CASES.map((_, i) => (
                <b key={i}>0{i + 1}</b>
              ))}
            </span>
          </span>
          <i>/ 0{n}</i>
        </p>

        <div className="dc-reel__info">
          {CASES.map((c, i) => (
            <div className="dc-reel__case" data-on={active === i || undefined} key={c.name}>
              <p className="dc-reel__tag">
                <span>{c.tag}</span>
              </p>
              <h3 className="dc-reel__name">
                <span>{c.name}</span>
              </h3>
              {i === 0 ? (
                <dl className="dc-stats">
                  <div>
                    <dd>
                      <CountUp to={200} />
                    </dd>
                    <dt>theaters</dt>
                  </div>
                  <div>
                    <dd>
                      <CountUp prefix="#" to={7} ms={900} />
                    </dd>
                    <dt>nationwide</dt>
                  </div>
                  <div>
                    <dd>
                      <CountUp prefix="$" suffix="M+" to={10} ms={1100} />
                    </dd>
                    <dt>MXN box office</dt>
                  </div>
                </dl>
              ) : null}
            </div>
          ))}
        </div>

        <ol className="dc-reel__bar" aria-hidden="true">
          {CASES.map((c, i) => (
            <li key={c.name} style={{ "--i": i } as Vars}>
              <i />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ───────────────────────── Impact: globe + numbers ───────────────────── */

export function Impact() {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  return (
    <section className="dc-impact" ref={ref}>
      <div className="dc-impact__globe" aria-hidden="true">
        <Globe />
      </div>
      <div className="dc-impact__copy">
        <p className="dc-kicker" data-reveal>
          Our digital impact
        </p>
        <p className="dc-impact__big" data-reveal>
          <CountUp to={50} suffix="+" />
          <span>brands</span>
        </p>
        <p className="dc-impact__line" data-reveal>
          Across the Americas and Europe. Visibility that turns into results.
        </p>
      </div>
    </section>
  );
}

/* ───────────────────────── About: words fill on scroll ───────────────── */

const MANIFESTO = "We don't just manage campaigns. We become your marketing team.";
const PERKS = [
  "Your full marketing department",
  "Branding, strategy, design, media & community experts",
  "Strategies built around your growth",
];

export function About() {
  const ref = useRef<HTMLElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  useScrollVar(fillRef, "pin");
  useReveal(ref);
  const words = MANIFESTO.split(" ");
  return (
    <section className="dc-about" id="about" ref={ref}>
      <div className="dc-about__intro">
        <p className="dc-kicker" data-reveal>
          About us
        </p>
        <h2 className="dc-h2" data-reveal>
          Meet the team <em>behind the magic</em>
        </h2>
        <p className="dc-about__lead" data-reveal>
          Digital natives, strategists and creatives turning marketing into sales.
        </p>
      </div>

      <div className="dc-fill" ref={fillRef} style={{ "--n": words.length } as Vars}>
        <p className="dc-fill__text">
          {words.map((w, i) => (
            <span key={i} style={{ "--i": i } as Vars}>
              {w}{" "}
            </span>
          ))}
        </p>
      </div>

      <div className="dc-about__perks">
        <p className="dc-about__when" data-reveal>
          When you work with Dactilar, you get:
        </p>
        <ul>
          {PERKS.map((p, i) => (
            <li key={p} data-reveal style={{ "--d": `${i * 90}ms` } as Vars}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 12.5l5 5L20 6.5" />
              </svg>
              {p}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────────────────────── Contact ───────────────────────────────────── */

export function Contact() {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  const [sent, setSent] = useState(false);

  return (
    <section className="dc-contact" ref={ref} aria-labelledby="dc-contact-title">
      <div className="dc-contact__info">
        <h2 className="dc-h2" id="dc-contact-title" data-reveal>
          Let's start <em>your success story</em>
        </h2>
        <ul className="dc-contact__lines" data-reveal>
          <li>
            <span>Email</span>
            <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
          </li>
          <li>
            <span>Prefer phone?</span>
            <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
          </li>
        </ul>
      </div>

      <form
        className="dc-form"
        data-reveal
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const body = `Name: ${f.get("name")}\nEmail: ${f.get("email")}\n\n${f.get("message")}`;
          window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent("New project · " + String(f.get("name") || ""))}&body=${encodeURIComponent(body)}`;
          setSent(true);
        }}
      >
        <label>
          <span>Name</span>
          <input autoComplete="name" name="name" required />
        </label>
        <label>
          <span>Email</span>
          <input autoComplete="email" name="email" required type="email" />
        </label>
        <label>
          <span>Message</span>
          <textarea name="message" required rows={4} />
        </label>
        <button className="dc-btn dc-btn--solid" type="submit">
          <span>{sent ? "Opening your email…" : "Send message"}</span>
          <i aria-hidden="true">→</i>
        </button>
      </form>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="dc-footer">
      <p className="dc-footer__big" aria-hidden="true">
        Leave your mark
      </p>
      <div className="dc-footer__row">
        <span>© {new Date().getFullYear()} Dactilar Digital Agency</span>
        <nav aria-label="Social">
          <a href={CONTACT.instagram}>Instagram</a>
          <a href={CONTACT.linkedin}>LinkedIn</a>
          <a href={`mailto:${CONTACT.email}`}>Email</a>
        </nav>
      </div>
    </footer>
  );
}

