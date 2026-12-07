/**
 * Small motion helpers shared by every section.
 * Everything here is phone-first: work only happens while an element is on
 * screen, scroll progress is written straight to CSS variables (no React
 * re-render per frame), and videos load only when they are about to be seen.
 */
import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";

export const isSmall = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(max-width: 860px), (hover: none) and (pointer: coarse)").matches;

export const reducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** True once (or while) the element is within the viewport ± margin. */
export function useInView<T extends Element>(
  ref: RefObject<T | null>,
  { margin = "0px", once = false }: { margin?: string; once?: boolean } = {}
) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting && once) io.disconnect();
      },
      { rootMargin: margin }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin, once]);
  return inView;
}

/**
 * Writes --p (0..1) on the element: 0 when its top reaches the bottom of the
 * viewport (or the top, with mode "pin"), 1 when its bottom reaches the
 * bottom of the viewport. Runs a rAF loop only while the element is visible.
 */
export function useScrollVar<T extends HTMLElement>(
  ref: RefObject<T | null>,
  mode: "pin" | "pass" = "pin",
  onProgress?: (p: number) => void
) {
  const cb = useRef(onProgress);
  useEffect(() => {
    cb.current = onProgress;
  }, [onProgress]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let visible = false;
    let frame = 0;
    let last = -1;
    const read = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p =
        mode === "pin"
          ? -r.top / Math.max(r.height - vh, 1)
          : (vh - r.top) / Math.max(r.height + vh, 1);
      const clamped = Math.min(1, Math.max(0, p));
      if (Math.abs(clamped - last) > 0.0005) {
        last = clamped;
        el.style.setProperty("--p", clamped.toFixed(4));
        cb.current?.(clamped);
      }
    };
    const loop = () => {
      read();
      if (visible) frame = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible) frame = requestAnimationFrame(loop);
      else read();
    });
    io.observe(el);
    read();
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [ref, mode]);
}

/** Adds data-in to children with [data-reveal] as they enter the screen. */
export function useReveal<T extends HTMLElement>(ref: RefObject<T | null>) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const items = root.querySelectorAll<HTMLElement>("[data-reveal]");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            (e.target as HTMLElement).dataset.in = "";
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -12% 0px" }
    );
    items.forEach((i) => io.observe(i));
    return () => io.disconnect();
  }, [ref]);
}

/**
 * A muted looping clip that costs nothing off screen: the source is attached
 * when it comes near, it plays only while visible and pauses otherwise.
 * Phones get the smaller encode.
 */
export function LoopVideo({
  src,
  mobileSrc,
  poster,
  className,
  label,
}: {
  src: string;
  mobileSrc?: string;
  poster: string;
  className?: string;
  label?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const near = useInView(ref, { margin: "60% 0px", once: true });
  const visible = useInView(ref, { margin: "0px" });

  useEffect(() => {
    const v = ref.current;
    if (!v || !near || reducedMotion()) return;
    if (!v.src) {
      v.src = isSmall() && mobileSrc ? mobileSrc : src;
    }
    if (visible) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  }, [near, visible, src, mobileSrc]);

  return (
    <video
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={className}
      loop
      muted
      playsInline
      poster={poster}
      preload="none"
      ref={ref}
    />
  );
}
