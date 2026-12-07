/**
 * Navigation that is always open: no menu button to click.
 * - The header (logo + links) sits at the top and scrolls away with the page.
 * - Past the header, a floating bar with every link slides in while you
 *   scroll back up, and a yellow pill glides to the section you are in.
 *   On phones the bar sits at the bottom, within thumb reach.
 * Only transform/opacity animate, so it stays smooth on phones.
 */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";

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
  { id: "services", label: "Services" },
  { id: "work", label: "Portfolio" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];

/** Text that rolls up to a copy of itself on hover. */
function Roll({ children }: { children: string }) {
  return (
    <span className="dc-roll" data-text={children}>
      <span>{children}</span>
    </span>
  );
}

/** Which section is on screen (-1 = the hero). */
function useActiveSection() {
  const [active, setActive] = useState(-1);
  useEffect(() => {
    const els = LINKS.map((l) => document.getElementById(l.id));
    const read = () => {
      const mid = window.innerHeight * 0.45;
      let idx = -1;
      els.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top <= mid) idx = i;
      });
      setActive((a) => (a === idx ? a : idx));
    };
    let raf = 0;
    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(raf);
    };
  }, []);
  return active;
}

export function SiteNav() {
  const [show, setShow] = useState(false);
  const lastY = useRef(0);
  const active = useActiveSection();
  const barRef = useRef<HTMLElement>(null);
  const [pill, setPill] = useState({ x: 0, w: 0 });

  // Floating bar: only past the header, and only while scrolling up.
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        if (y < 200) setShow(false);
        else if (y < lastY.current - 3) setShow(true);
        else if (y > lastY.current + 3) setShow(false);
        lastY.current = y;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Slide the yellow pill under the active link.
  useLayoutEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const measure = () => {
      const link = bar.querySelectorAll<HTMLElement>(".dc-dock__links a")[active];
      setPill(link ? { x: link.offsetLeft, w: link.offsetWidth } : { x: 0, w: 0 });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [active]);

  return (
    <>
      <header className="dc-nav">
        <a className="dc-nav__brand" href="#top" aria-label="Dactilar, back to top">
          <Logo />
        </a>
        <nav className="dc-nav__links" aria-label="Main">
          {LINKS.map((l, i) => (
            <a href={`#${l.id}`} key={l.id} style={{ "--i": i } as Vars}>
              <Roll>{l.label}</Roll>
            </a>
          ))}
        </nav>
      </header>

      <nav
        aria-label="Sections"
        className="dc-dock"
        data-show={show || undefined}
        ref={barRef}
        style={{ "--x": `${pill.x}px`, "--w": pill.w, "--on": pill.w ? 1 : 0 } as Vars}
      >
        <a className="dc-dock__home" href="#top" aria-label="Back to top" tabIndex={show ? 0 : -1}>
          <svg viewBox="0 0 48 48" aria-hidden="true">
            <g fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
              <path d="M13 36V24c0-6 5-11 11-11 5 0 9.4 3.4 10.6 8" />
              <path d="M18 39V24a6 6 0 0 1 12 0v4" />
              <path d="M24 41V24" />
            </g>
          </svg>
        </a>
        <span className="dc-dock__links">
          <span className="dc-dock__pill" aria-hidden="true" />
          {LINKS.map((l, i) => (
            <a aria-current={active === i ? "true" : undefined} href={`#${l.id}`} key={l.id} tabIndex={show ? 0 : -1}>
              {l.label}
            </a>
          ))}
        </span>
      </nav>
    </>
  );
}
