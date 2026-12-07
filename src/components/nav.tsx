/**
 * Header that scrolls away with the page (not fixed). Once you are past it, a
 * round menu button pops in only while you scroll back up, and opens a
 * full-screen animated menu. Everything animates with transform/opacity, so it
 * stays smooth on phones.
 */
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";

import { CONTACT } from "./contact-data";

type Vars = CSSProperties & Record<`--${string}`, string | number>;

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="dc-logo">
      <svg className="dc-logo__mark" viewBox="0 0 48 48" aria-hidden="true">
        <defs>
          <linearGradient id="dclg" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#ff8a3d" />
            <stop offset=".55" stopColor="#ff3d77" />
            <stop offset="1" stopColor="#ffcc33" />
          </linearGradient>
        </defs>
        <g fill="none" stroke="url(#dclg)" strokeWidth="2.6" strokeLinecap="round">
          <path d="M8 31V24C8 15 15 8 24 8c3 0 6 .8 8.5 2.3" />
          <path d="M13 36V24c0-6 5-11 11-11 5 0 9.4 3.4 10.6 8" />
          <path d="M18 39V24a6 6 0 0 1 12 0v4" />
          <path d="M24 41V24" />
          <path d="M30 34c.4 2.4 1.2 4.4 2.4 6" />
          <path d="M35.5 26.5c.4 4 1.6 7.6 3.5 10.5" />
          <path d="M39.6 17.5c.3 1.4.4 2.7.4 4" />
        </g>
      </svg>
      <span className="dc-logo__type">
        <span className="dc-logo__word">
          Dactilar<b>.</b>
        </span>
        {compact ? null : <span className="dc-logo__sub">Digital agency</span>}
      </span>
    </span>
  );
}

const LINKS = [
  { href: "#services", label: "Services", note: "What we do", img: "assets/loops/dart.jpg" },
  { href: "#work", label: "Portfolio", note: "Our footprints", img: "assets/work/cinema.jpg" },
  { href: "#about", label: "About us", note: "The team", img: "assets/loops/social.jpg" },
  { href: "#contact", label: "Contact", note: "Let's talk", img: "assets/film/mark-poster.jpg" },
];

/** Text that rolls up to a copy of itself on hover. */
function Roll({ children }: { children: string }) {
  return (
    <span className="dc-roll" data-text={children}>
      <span>{children}</span>
    </span>
  );
}

function MenuButton({ open, onClick, floating = false }: { open: boolean; onClick: () => void; floating?: boolean }) {
  return (
    <button
      aria-controls="dc-menu"
      aria-expanded={open}
      className={`dc-burger${floating ? " dc-burger--float" : ""}`}
      onClick={onClick}
      type="button"
    >
      <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
      <span className="dc-burger__label" aria-hidden="true">
        {open ? "Close" : "Menu"}
      </span>
      <span className="dc-burger__lines" aria-hidden="true">
        <i />
        <i />
      </span>
    </button>
  );
}

export function SiteNav() {
  const [open, setOpen] = useState(false);
  const [float, setFloat] = useState(false);
  const [hover, setHover] = useState(0);
  const lastY = useRef(0);

  // Floating button: only past the header, and only while scrolling up.
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        const up = y < lastY.current - 2;
        const down = y > lastY.current + 2;
        if (y < 160) setFloat(false);
        else if (up) setFloat(true);
        else if (down) setFloat(false);
        lastY.current = y;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dc-menu-open", open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const toggle = () => setOpen((o) => !o);

  return (
    <>
      <header className="dc-nav">
        <a className="dc-nav__brand" href="#top" aria-label="Dactilar, back to top">
          <Logo />
        </a>
        <nav className="dc-nav__links" aria-label="Main">
          {LINKS.map((l, i) => (
            <a key={l.href} href={l.href} style={{ "--i": i } as Vars}>
              <Roll>{l.label}</Roll>
            </a>
          ))}
        </nav>
        <MenuButton open={open} onClick={toggle} />
      </header>

      <div className="dc-float" data-show={float || open || undefined}>
        <MenuButton floating open={open} onClick={toggle} />
      </div>

      <div className="dc-menu" id="dc-menu" data-open={open || undefined} aria-hidden={!open}>
        <div className="dc-menu__bg" aria-hidden="true">
          <svg className="dc-menu__print" viewBox="0 0 48 48">
            <g fill="none" stroke="currentColor" strokeWidth="0.6" strokeLinecap="round">
              <path d="M8 31V24C8 15 15 8 24 8c3 0 6 .8 8.5 2.3" />
              <path d="M13 36V24c0-6 5-11 11-11 5 0 9.4 3.4 10.6 8" />
              <path d="M18 39V24a6 6 0 0 1 12 0v4" />
              <path d="M24 41V24" />
              <path d="M30 34c.4 2.4 1.2 4.4 2.4 6" />
              <path d="M35.5 26.5c.4 4 1.6 7.6 3.5 10.5" />
              <path d="M39.6 17.5c.3 1.4.4 2.7.4 4" />
            </g>
          </svg>
        </div>
        <div className="dc-menu__top">
          <Logo />
        </div>
        <ol className="dc-menu__list">
          {LINKS.map((l, i) => (
            <li key={l.href} style={{ "--i": i } as Vars}>
              <a
                href={l.href}
                onClick={() => setOpen(false)}
                onFocus={() => setHover(i)}
                onMouseEnter={() => setHover(i)}
                tabIndex={open ? 0 : -1}
              >
                <small>0{i + 1}</small>
                <span className="dc-menu__word">{l.label}</span>
                <em>{l.note}</em>
              </a>
            </li>
          ))}
        </ol>
        <div className="dc-menu__preview" aria-hidden="true">
          {LINKS.map((l, i) => (
            <img alt="" data-on={hover === i || undefined} decoding="async" key={l.href} loading="lazy" src={l.img} />
          ))}
        </div>
        <div className="dc-menu__foot">
          <a href={`mailto:${CONTACT.email}`} tabIndex={open ? 0 : -1}>
            {CONTACT.email}
          </a>
          <a href={CONTACT.phoneHref} tabIndex={open ? 0 : -1}>
            {CONTACT.phone}
          </a>
          <span>{CONTACT.city}</span>
        </div>
      </div>
    </>
  );
}
