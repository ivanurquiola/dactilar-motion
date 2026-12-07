import { useEffect, useState } from "react";
import type { CSSProperties } from "react";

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
  { href: "#services", label: "Services" },
  { href: "#work", label: "Portfolio" },
  { href: "#about", label: "About us" },
  { href: "#contact", label: "Contact" },
];

export function SiteNav() {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dc-menu-open", open);
  }, [open]);

  return (
    <header className="dc-nav" data-solid={solid || undefined} data-open={open || undefined}>
      <a className="dc-nav__brand" href="#top" aria-label="Dactilar, back to top" onClick={() => setOpen(false)}>
        <Logo />
      </a>
      <nav className="dc-nav__links" aria-label="Main">
        <a href="https://dactilar.agency/blog" target="_blank" rel="noreferrer">
          Blog
        </a>
        {LINKS.map((l) => (
          <a key={l.href} href={l.href}>
            {l.label}
          </a>
        ))}
      </nav>
      <button
        aria-expanded={open}
        aria-controls="dc-menu"
        className="dc-nav__toggle"
        onClick={() => setOpen((o) => !o)}
        type="button"
      >
        <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        <i />
        <i />
      </button>
      <div className="dc-menu" id="dc-menu" hidden={!open}>
        <ol>
          {LINKS.map((l, i) => (
            <li key={l.href} style={{ "--i": i } as CSSProperties}>
              <a href={l.href} onClick={() => setOpen(false)}>
                <small>0{i + 1}</small>
                {l.label}
              </a>
            </li>
          ))}
          <li style={{ "--i": LINKS.length } as CSSProperties}>
            <a href="https://dactilar.agency/blog" target="_blank" rel="noreferrer">
              <small>0{LINKS.length + 1}</small>Blog
            </a>
          </li>
        </ol>
        <p className="dc-menu__foot">
          <a href="mailto:jon@dactilar.agency">jon@dactilar.agency</a>
          <a href="tel:+525548220563">+52 55 4822 0563</a>
        </p>
      </div>
    </header>
  );
}
