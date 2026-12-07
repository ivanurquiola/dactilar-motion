/**
 * A rotating globe of dots with glowing pins across the Americas and Europe
 * and arcs travelling out from Mexico City. Plain 2D canvas: no library.
 * Phone budget: fewer dots, capped pixel ratio, 30 fps, and it stops
 * completely when off screen.
 */
import { useEffect, useRef } from "react";

import { isSmall, reducedMotion } from "./motion";

const PINS: [number, number][] = [
  [19.43, -99.13], // Mexico City (home)
  [25.67, -100.31],
  [20.66, -103.35],
  [34.05, -118.24],
  [25.76, -80.19],
  [40.71, -74.0],
  [4.71, -74.07],
  [-12.05, -77.04],
  [-34.6, -58.38],
  [40.42, -3.7],
  [51.5, -0.12],
  [52.52, 13.4],
];

const rad = Math.PI / 180;

function toXYZ(lat: number, lon: number): [number, number, number] {
  const la = lat * rad;
  const lo = lon * rad;
  return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)];
}

export function Globe() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const small = isSmall();
    const still = reducedMotion();
    const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2);
    const count = small ? 520 : 1100;

    // Fibonacci sphere.
    const dots: [number, number, number][] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const t = golden * i;
      dots.push([Math.cos(t) * r, y, Math.sin(t) * r]);
    }
    const pins = PINS.map(([la, lo]) => toXYZ(la, lo));

    // Great-circle arcs from home to every other pin, lifted off the surface.
    const arcs = pins.slice(1).map((p) => {
      const a = pins[0];
      const pts: [number, number, number][] = [];
      const dot = a[0] * p[0] + a[1] * p[1] + a[2] * p[2];
      const om = Math.acos(Math.min(1, Math.max(-1, dot)));
      for (let s = 0; s <= 32; s++) {
        const t = s / 32;
        const k1 = Math.sin((1 - t) * om) / Math.sin(om);
        const k2 = Math.sin(t * om) / Math.sin(om);
        const lift = 1 + Math.sin(Math.PI * t) * (0.08 + om * 0.12);
        pts.push([
          (a[0] * k1 + p[0] * k2) * lift,
          (a[1] * k1 + p[1] * k2) * lift,
          (a[2] * k1 + p[2] * k2) * lift,
        ]);
      }
      return pts;
    });

    let w = 0;
    let h = 0;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const tilt = 22 * rad;
    const ct = Math.cos(tilt);
    const st = Math.sin(tilt);

    let frame = 0;
    let running = false;
    let last = 0;
    let rot = 52 * rad; // faces the Atlantic: Americas left, Europe right
    const step = small ? 1000 / 30 : 0;

    const draw = (time: number) => {
      const R = Math.min(w, h) * 0.42;
      const cx = w / 2;
      const cy = h / 2;
      const cr = Math.cos(rot);
      const sr = Math.sin(rot);
      const project = (p: [number, number, number]) => {
        const x1 = p[0] * cr + p[2] * sr;
        const z1 = -p[0] * sr + p[2] * cr;
        const y2 = p[1] * ct - z1 * st;
        const z2 = p[1] * st + z1 * ct;
        return [cx + x1 * R, cy - y2 * R, z2] as const;
      };

      ctx.clearRect(0, 0, w, h);

      // Halo.
      const g = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 1.35);
      g.addColorStop(0, "rgba(255,61,119,0.0)");
      g.addColorStop(0.55, "rgba(255,61,119,0.16)");
      g.addColorStop(1, "rgba(102,0,153,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      for (const d of dots) {
        const [x, y, z] = project(d);
        if (z < -0.15) continue;
        const a = Math.max(0, z) * 0.75 + 0.12;
        ctx.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`;
        const s = (small ? 1.5 : 1.7) * (0.6 + z * 0.5);
        ctx.fillRect(x - s / 2, y - s / 2, s, s);
      }

      // Arcs with a travelling pulse.
      ctx.lineWidth = 1.4;
      arcs.forEach((pts, i) => {
        ctx.beginPath();
        let started = false;
        for (const p of pts) {
          const [x, y, z] = project(p);
          if (z < 0) {
            started = false;
            continue;
          }
          if (!started) {
            ctx.moveTo(x, y);
            started = true;
          } else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = "rgba(255,138,61,0.45)";
        ctx.stroke();
        const t = ((time / 2600 + i * 0.13) % 1) * (pts.length - 1);
        const [x, y, z] = project(pts[Math.floor(t)]);
        if (z > 0) {
          ctx.fillStyle = "#ffcc33";
          ctx.beginPath();
          ctx.arc(x, y, 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      pins.forEach((p, i) => {
        const [x, y, z] = project(p);
        if (z < 0.02) return;
        const pulse = (time / 1600 + i * 0.21) % 1;
        ctx.strokeStyle = `rgba(255,61,119,${(1 - pulse) * 0.8})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(x, y, 3 + pulse * 12, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = i === 0 ? "#ffcc33" : "#ff3d77";
        ctx.beginPath();
        ctx.arc(x, y, i === 0 ? 4.2 : 3, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    const loop = (time: number) => {
      if (!running) return;
      frame = requestAnimationFrame(loop);
      if (step && time - last < step) return;
      last = time;
      // Keep the Americas and Europe in view: sway instead of a full spin.
      rot = (52 + 30 * Math.sin(time * 0.00016)) * rad;
      draw(time);
    };

    const io = new IntersectionObserver(([e]) => {
      if (still) {
        if (e.isIntersecting) draw(0);
        return;
      }
      running = e.isIntersecting;
      cancelAnimationFrame(frame);
      if (running) {
        last = 0;
        frame = requestAnimationFrame(loop);
      }
    });
    io.observe(canvas);

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  return <canvas className="dc-globe" ref={ref} />;
}
