"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import CloudButton from "@/components/ui/CloudButton";
import { FLAG_FOCUS, GLOBE_ORIGIN, GLOBE_POINTS, reachTotals } from "@/data/globalReach";
import type { ReachCountry } from "@/data/globalReach";
import { LAND_DOTS } from "@/data/geo/landDots";
import { clamp, easeOutCubic, prefersReducedMotion } from "@/lib/scroll";

const D2R = Math.PI / 180;
/** Idle spin, in degrees of longitude a second */
const SPIN = 6;
const TILT = { min: -25, max: 45 };
/** The view at rest: Europe, the Gulf and India */
const START = { lng: 30, lat: 28 };
const ARC_STEPS = 48;
const ARROW = "M5 12h14m-6-6 6 6-6 6";

const fmt = (n: number) => n.toLocaleString("en-IN");
/** Shortest signed difference between two longitudes */
const wrap = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;
const toVec = (lat: number, lng: number): [number, number, number] => {
  const p = lat * D2R;
  const l = lng * D2R;
  return [Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p)];
};

/** Land dots as unit vectors, parsed once */
function parseLand() {
  const v = LAND_DOTS.split(",").map(Number);
  const n = v.length / 2;
  const pts = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) pts.set(toVec(v[i * 2], v[i * 2 + 1]), i * 3);
  return { n, pts };
}

/** The flight from Kerala, lifted off the surface in proportion to its length */
function arcPoints(to: [number, number]) {
  const a = toVec(...GLOBE_ORIGIN);
  const b = toVec(...to);
  const w = Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1));
  const s = Math.sin(w) || 1;
  const lift = 0.05 + 0.18 * (w / Math.PI);
  const out: number[] = [];
  for (let i = 0; i <= ARC_STEPS; i++) {
    const t = i / ARC_STEPS;
    const ka = Math.sin((1 - t) * w) / s;
    const kb = Math.sin(t * w) / s;
    const h = 1 + lift * Math.sin(Math.PI * t);
    out.push((a[0] * ka + b[0] * kb) * h, (a[1] * ka + b[1] * kb) * h, (a[2] * ka + b[2] * kb) * h);
  }
  return out;
}

/** Where the globe faces for a destination: 80% of the way along its
    flight from Kerala, so the destination sits well in view with the route
    leading to it */
function viewTarget(to: [number, number]): [number, number] {
  const arc = arcPoints(to);
  const i = Math.round(ARC_STEPS * 0.8) * 3;
  const h = Math.hypot(arc[i], arc[i + 1], arc[i + 2]);
  return [Math.asin(arc[i + 2] / h) / D2R, Math.atan2(arc[i + 1], arc[i]) / D2R];
}

function RoundFlag({ code, className = "" }: { code: string; className?: string }) {
  const focus = FLAG_FOCUS[code];
  return (
    <span className={`relative block shrink-0 overflow-hidden rounded-full ${className}`}>
      <Image src={`/flags/${code}.svg`} alt="" fill sizes="40px" className="object-cover" style={focus ? { objectPosition: focus } : undefined} />
    </span>
  );
}

/**
 * "Our Students Across The Globe": a light dotted globe that turns slowly,
 * with a pin on every destination, beside a list of them all. Pointing at a
 * country (in the list or on the globe) turns the globe to it, draws its
 * flight from Kerala and labels its pin; clicking opens its guide.
 */
export default function StudentsSection({ countries }: { countries: ReachCountry[] }) {
  const router = useRouter();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const homeRef = useRef<HTMLSpanElement>(null);
  const totalRef = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(-1);
  // The animation loop reads these without re-rendering
  const activeRef = useRef(-1);
  const turnRef = useRef(false);

  // ---------------- The globe ----------------
  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const home = homeRef.current;
    const ctx = canvas?.getContext("2d");
    if (!stage || !canvas || !home || !ctx) return;
    const labels = labelRefs.current;
    let widths: number[] = [];
    let homeWidth = 0;

    const land = parseLand();
    const pins = countries.map((c) => toVec(...GLOBE_POINTS[c.code]));
    const arcs = countries.map((c) => arcPoints(GLOBE_POINTS[c.code]));
    const targets = countries.map((c) => viewTarget(GLOBE_POINTS[c.code]));
    const origin = toVec(...GLOBE_ORIGIN);
    const reduce = prefersReducedMotion();
    const view = { lng: START.lng, lat: START.lat, vLng: 0 };
    const screenPins = countries.map(() => ({ x: 0, y: 0, on: false }));
    let size = 0;
    let dpr = 1;
    let radius = 0;
    let raf = 0;
    let visible = false;
    let last = 0;
    let clock = 0;
    let drag: { x: number; y: number; lng: number; lat: number; t: number; moved: boolean } | null = null;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      size = stage.clientWidth;
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      radius = size * 0.43;
      widths = labels.map((el) => el?.offsetWidth ?? 0);
      homeWidth = home.offsetWidth;
      draw();
    };

    /** Earth-fixed vector to stage px; z > 0 faces the viewer */
    const project = (vx: number, vy: number, vz: number) => {
      const L = -view.lng * D2R;
      const p0 = view.lat * D2R;
      const x1 = vx * Math.cos(L) - vy * Math.sin(L);
      const y1 = vx * Math.sin(L) + vy * Math.cos(L);
      const sy = Math.cos(p0) * vz - Math.sin(p0) * x1;
      const z = Math.sin(p0) * vz + Math.cos(p0) * x1;
      return { x: size / 2 + radius * y1, y: size / 2 - radius * sy, z, r2: y1 * y1 + sy * sy };
    };

    const draw = () => {
      if (!size) return;
      const c = size / 2;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);

      // Soft halo, then the sphere lit from the upper left
      const halo = ctx.createRadialGradient(c, c, radius * 0.95, c, c, radius * 1.18);
      halo.addColorStop(0, "rgba(0,156,217,0.14)");
      halo.addColorStop(1, "rgba(0,156,217,0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(c, c, radius * 1.18, 0, Math.PI * 2);
      ctx.fill();

      const body = ctx.createRadialGradient(c - radius * 0.4, c - radius * 0.45, radius * 0.05, c, c, radius);
      body.addColorStop(0, "#ffffff");
      body.addColorStop(0.55, "#eaf6fd");
      body.addColorStop(1, "#c6e4f6");
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(c, c, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(0,156,217,0.25)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // Faint lines of latitude and longitude, so it reads as a globe
      ctx.strokeStyle = "rgba(0,156,217,0.09)";
      ctx.lineWidth = 1;
      const line = (pts: [number, number][]) => {
        ctx.beginPath();
        let pen = false;
        for (const [la, lo] of pts) {
          const p = project(...toVec(la, lo));
          if (p.z > 0) {
            if (pen) ctx.lineTo(p.x, p.y);
            else ctx.moveTo(p.x, p.y);
            pen = true;
          } else pen = false;
        }
        ctx.stroke();
      };
      for (let la = -60; la <= 60; la += 30) line(Array.from({ length: 73 }, (_, k) => [la, -180 + k * 5] as [number, number]));
      for (let lo = -180; lo < 180; lo += 30) line(Array.from({ length: 35 }, (_, k) => [-85 + k * 5, lo] as [number, number]));

      // Land dots, fading toward the edge (batched by brightness)
      const dot = Math.max(0.9, radius / 240);
      const buckets: number[][] = [[], [], [], [], []];
      for (let i = 0; i < land.n; i++) {
        const p = project(land.pts[i * 3], land.pts[i * 3 + 1], land.pts[i * 3 + 2]);
        if (p.z > 0.03) buckets[Math.min(4, Math.floor(p.z * 5))].push(p.x, p.y);
      }
      buckets.forEach((b, k) => {
        if (!b.length) return;
        const z = (k + 0.5) / 5;
        ctx.fillStyle = `rgba(10,127,179,${(0.2 + 0.55 * z).toFixed(3)})`;
        const r = dot * (0.8 + 0.55 * z);
        ctx.beginPath();
        for (let i = 0; i < b.length; i += 2) {
          ctx.moveTo(b[i] + r, b[i + 1]);
          ctx.arc(b[i], b[i + 1], r, 0, Math.PI * 2);
        }
        ctx.fill();
      });

      const act = activeRef.current;

      // Flights from Kerala: faint to every destination in view, bright to the one pointed at
      const o = project(...origin);
      arcs.forEach((arc, ai) => {
        const on = ai === act;
        if (!on && (o.z < 0.05 || project(...pins[ai]).z < 0.1)) return;
        ctx.beginPath();
        let pen = false;
        for (let i = 0; i <= ARC_STEPS; i++) {
          const vx = arc[i * 3];
          const vy = arc[i * 3 + 1];
          const vz = arc[i * 3 + 2];
          const h = Math.hypot(vx, vy, vz);
          const p = project(vx, vy, vz);
          if (on ? p.z > 0 || p.r2 * h * h > 1 : p.z > 0.02) {
            if (pen) ctx.lineTo(p.x, p.y);
            else ctx.moveTo(p.x, p.y);
            pen = true;
          } else pen = false;
        }
        if (on) {
          ctx.setLineDash([4, 6]);
          ctx.lineDashOffset = reduce ? 0 : -clock * 24;
          ctx.strokeStyle = "rgba(0,156,217,0.95)";
          ctx.lineWidth = 1.8;
        } else {
          ctx.setLineDash([]);
          ctx.strokeStyle = "rgba(0,156,217,0.2)";
          ctx.lineWidth = 1;
        }
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // Kerala
      if (o.z > 0) {
        ctx.fillStyle = "rgba(11,42,69,0.15)";
        ctx.beginPath();
        ctx.arc(o.x, o.y, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#0b2a45";
        ctx.beginPath();
        ctx.arc(o.x, o.y, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Pins
      pins.forEach((v, i) => {
        const p = project(...v);
        const on = p.z > 0.08;
        screenPins[i] = { x: p.x, y: p.y, on };
        if (!on) return;
        const a = clamp((p.z - 0.08) / 0.25);
        if (i === act) {
          const pulse = reduce ? 0.4 : (clock % 1.6) / 1.6;
          ctx.strokeStyle = `rgba(0,156,217,${(0.7 * (1 - pulse) * a).toFixed(3)})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 5 + pulse * 12, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, i === act ? 6 : 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(0,156,217,${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, i === act ? 3.6 : 2.4, 0, Math.PI * 2);
        ctx.fill();
      });

      // Labels: Kerala first, then every destination in list order; a label
      // that would overlap one already placed waits (its pin stays) until the
      // globe turns. Pointing at a country never moves the others: its label
      // is only restyled, or added on top if it was waiting
      const LH = 26;
      const placed: [number, number, number, number][] = [];
      const fits = (x: number, y: number, w: number) =>
        x >= 2 && y >= 2 && x + w <= size - 2 && y + LH <= size - 2 && placed.every(([a, b, c, d]) => x + w + 4 < a || x > c + 4 || y + LH + 3 < b || y > d + 3);
      const place = (px: number, py: number, w: number, force: boolean): [number, number] | null => {
        const spots: [number, number][] = [
          [px + 10, py - LH / 2],
          [px - 10 - w, py - LH / 2],
          [px - w / 2, py - LH - 9],
          [px - w / 2, py + 9],
        ];
        const spot = spots.find(([x, y]) => fits(x, y, w)) ?? (force ? spots[0] : null);
        if (spot && !force) placed.push([spot[0], spot[1], spot[0] + w, spot[1] + LH]);
        return spot;
      };

      if (o.z > 0.1) {
        const at = place(o.x, o.y, homeWidth, true)!;
        placed.push([at[0], at[1], at[0] + homeWidth, at[1] + LH]);
        home.style.transform = `translate3d(${at[0]}px, ${at[1]}px, 0)`;
        home.style.opacity = clamp((o.z - 0.1) / 0.2).toFixed(3);
      } else home.style.opacity = "0";

      const spots = countries.map((_, i) => {
        const sp = screenPins[i];
        const z = project(...pins[i]).z;
        return sp.on && z > 0.18 ? { at: place(sp.x, sp.y, widths[i], false), z } : null;
      });
      if (act >= 0 && spots[act] && !spots[act]!.at) {
        spots[act]!.at = place(screenPins[act].x, screenPins[act].y, widths[act], true);
      }
      spots.forEach((spot, i) => {
        const el = labels[i];
        if (!el) return;
        if (!spot?.at) {
          el.style.opacity = "0";
          el.style.pointerEvents = "none";
          return;
        }
        const a = clamp((spot.z - 0.18) / 0.2);
        el.style.transform = `translate3d(${spot.at[0]}px, ${spot.at[1]}px, 0)`;
        el.style.opacity = a.toFixed(3);
        el.style.pointerEvents = a > 0.5 ? "auto" : "none";
        el.dataset.active = String(i === act);
      });
    };

    const frame = (t: number) => {
      raf = 0;
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
      last = t;
      clock += dt;
      if (!drag) {
        const act = activeRef.current;
        if (turnRef.current && act >= 0) {
          const [lat, lng] = targets[act];
          const k = reduce ? 1 : 1 - Math.pow(0.02, dt);
          view.lng += wrap(lng - view.lng) * k;
          view.lat += (clamp(lat, TILT.min, TILT.max) - view.lat) * k;
          view.vLng = 0;
        } else if (Math.abs(view.vLng) > 0.5) {
          view.lng += view.vLng * dt;
          view.vLng *= Math.pow(0.1, dt);
        } else if (!reduce && act < 0) {
          view.lng -= SPIN * dt;
        }
      }
      draw();
      if (visible && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (!raf && visible) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };
    /** Hovering a pin on the globe: label it and pause, without turning */
    const hoverPin = (i: number) => {
      activeRef.current = i;
      turnRef.current = false;
      setActive(i);
      start();
    };

    const nearestPin = (clientX: number, clientY: number) => {
      const r = stage.getBoundingClientRect();
      const x = clientX - r.left;
      const y = clientY - r.top;
      let best = -1;
      let bestD = 16 * 16;
      screenPins.forEach((p, i) => {
        const d = (p.x - x) ** 2 + (p.y - y) ** 2;
        if (p.on && d < bestD) {
          bestD = d;
          best = i;
        }
      });
      return best;
    };

    // Drag to spin (sideways only on touch, so the page still scrolls); a
    // click or tap on a pin opens its guide
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || (e.target as HTMLElement).closest("a")) return;
      drag = { x: e.clientX, y: e.clientY, lng: view.lng, lat: view.lat, t: performance.now(), moved: false };
      turnRef.current = false;
    };
    const onMove = (e: PointerEvent) => {
      if (!drag) {
        if (e.pointerType !== "mouse" || !stage.contains(e.target as Node) || (e.target as HTMLElement).closest("a")) return;
        const pin = nearestPin(e.clientX, e.clientY);
        stage.style.cursor = pin >= 0 ? "pointer" : "";
        if (pin !== activeRef.current && (pin >= 0 || !turnRef.current)) hoverPin(pin);
        return;
      }
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 5) return;
      if (!drag.moved) {
        drag.moved = true;
        stage.setPointerCapture(e.pointerId);
        stage.dataset.dragging = "true";
      }
      const perPx = 180 / (Math.PI * radius);
      const now = performance.now();
      const nextLng = drag.lng - dx * perPx;
      view.vLng = ((nextLng - view.lng) / Math.max(1, now - drag.t)) * 1000;
      drag.t = now;
      view.lng = nextLng;
      if (e.pointerType === "mouse") view.lat = clamp(drag.lat + dy * perPx, TILT.min, TILT.max);
      start();
    };
    const onUp = (e: PointerEvent) => {
      if (!drag) return;
      const tapped = !drag.moved;
      drag = null;
      delete stage.dataset.dragging;
      view.vLng = clamp(view.vLng, -360, 360);
      if (tapped && e.type === "pointerup") {
        const pin = nearestPin(e.clientX, e.clientY);
        if (pin >= 0) router.push(`/study-destinations/${countries[pin].slug}`);
      }
      start();
    };
    const onLeave = (e: PointerEvent) => {
      stage.style.cursor = "";
      // Leaving onto the label keeps it
      if (!turnRef.current && activeRef.current >= 0 && !(e.relatedTarget instanceof Node && stage.contains(e.relatedTarget))) hoverPin(-1);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
      },
      { rootMargin: "100px" },
    );
    const ro = new ResizeObserver(resize);
    const onVisibility = () => !document.hidden && start();
    const kick = () => start();

    resize();
    io.observe(stage);
    ro.observe(stage);
    stage.addEventListener("pointerdown", onDown);
    stage.addEventListener("pointerleave", onLeave);
    stage.addEventListener("globe:kick", kick);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      stage.removeEventListener("pointerdown", onDown);
      stage.removeEventListener("pointerleave", onLeave);
      stage.removeEventListener("globe:kick", kick);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [countries, router]);

  /** Pointing at a country in the list turns the globe to it */
  const pointAt = (i: number) => {
    activeRef.current = i;
    turnRef.current = i >= 0;
    setActive(i);
  };

  // Redraw an idle globe when the pointed-at country changes
  useEffect(() => {
    stageRef.current?.dispatchEvent(new Event("globe:kick"));
  }, [active]);

  // ---------------- Heading reveal and the student count ----------------
  useEffect(() => {
    const section = sectionRef.current;
    const total = totalRef.current;
    if (!section || !total) return;
    const reduce = prefersReducedMotion();
    let raf = 0;
    let counted = false;

    const tick = () => {
      raf = 0;
      const vh = window.innerHeight;
      section.style.setProperty("--hp", clamp((vh - section.getBoundingClientRect().top) / (vh * 0.55)).toFixed(4));
      if (!counted && total.getBoundingClientRect().top < vh * 0.9) {
        counted = true;
        if (reduce) total.textContent = fmt(reachTotals.students);
        else {
          const t0 = performance.now();
          const step = (t: number) => {
            const k = easeOutCubic(clamp((t - t0) / 1400));
            total.textContent = fmt(Math.round(reachTotals.students * k));
            if (k < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
      }
    };
    const request = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    tick();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      cancelAnimationFrame(raf);
    };
  }, []);

  
  // Pointing at a country in the list turns the globe to it
  const hover = (i: number) => ({
    onMouseEnter: () => pointAt(i),
    onMouseLeave: () => pointAt(-1),
    onFocus: () => pointAt(i),
    onBlur: () => pointAt(-1),
  });

  return (
    <section
      ref={sectionRef}
      id="students"
      aria-labelledby="students-heading"
      className="bg-[#F1F5F9] py-20 sm:py-28 lg:py-32"
      style={{ "--hp": 0 } as CSSProperties}
    >
      <div className="max-w-[1728px] mx-auto px-3 sm:px-4 lg:px-6 xl:px-7">
        {/* ---------------- Header ---------------- */}
        <div className="grid lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7">
            <p className="mb-6 text-[11px] sm:text-xs uppercase tracking-[0.22em] text-[#0a7fb3]">Global reach</p>
            <h2 id="students-heading" className="section-title">
              <span className="svc-word-mask">
                <span className="svc-word text-slate-900" style={{ "--i": 0 } as CSSProperties}>
                  Our Students
                </span>
              </span>
              <br />
              <span className="svc-word-mask">
                <span className="svc-word text-[#009cd9]" style={{ "--i": 1 } as CSSProperties}>
                  Across The Globe
                </span>
              </span>
            </h2>
          </div>
          <p className="lg:col-span-5 flex items-end gap-4 lg:justify-end lg:pb-2">
            <span className="text-[clamp(3rem,6vw,4.75rem)] leading-[0.85] tracking-[-0.05em] text-slate-900 tabular-nums">
              <span ref={totalRef} aria-hidden="true">
                0
              </span>
              <span className="text-[#009cd9]">+</span>
              <span className="sr-only">{fmt(reachTotals.students)}+</span>
            </span>
            <span className="pb-1 max-w-[13rem] body-text leading-snug text-slate-600">
              students guided to study across {reachTotals.countries} countries
            </span>
          </p>
        </div>

        {/* ---------------- Globe and destinations ---------------- */}
        <div className="mt-10 sm:mt-14 grid lg:grid-cols-12 overflow-hidden rounded-3xl bg-white ring-1 ring-slate-900/5">
          <div className="lg:col-span-6 xl:col-span-7 relative bg-[radial-gradient(ellipse_at_50%_45%,#e9f6fd_0%,#f6fbfe_55%,#ffffff_100%)] p-4 sm:p-8">
            <div
              ref={stageRef}
              className="relative mx-auto aspect-square w-full max-w-[min(600px,72vh)] select-none touch-pan-y cursor-grab data-[dragging=true]:cursor-grabbing"
            >
              <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" aria-hidden="true" />
              {/* Kerala, where every flight starts */}
              <span
                ref={homeRef}
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-0 opacity-0 whitespace-nowrap rounded-full bg-[#0b2a45] px-2.5 py-1 text-xs leading-[18px] text-white shadow-[0_8px_18px_-8px_rgba(11,42,69,0.6)] will-change-transform"
              >
                Kerala
              </span>
              {/* A label on each destination's pin (the list beside is the way in for keyboards) */}
              {countries.map((c, i) => (
                <Link
                  key={c.code}
                  ref={(el) => {
                    labelRefs.current[i] = el;
                  }}
                  href={`/study-destinations/${c.slug}`}
                  tabIndex={-1}
                  aria-hidden="true"
                  draggable={false}
                  onPointerEnter={() => {
                    activeRef.current = i;
                    turnRef.current = false;
                    setActive(i);
                  }}
                  onPointerLeave={(e) => {
                    if (e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget)) return;
                    if (activeRef.current === i && !turnRef.current) {
                      activeRef.current = -1;
                      setActive(-1);
                    }
                  }}
                  className="absolute left-0 top-0 flex h-[26px] items-center gap-1.5 whitespace-nowrap rounded-full bg-white/95 pl-[3px] pr-2.5 text-xs text-slate-800 opacity-0 shadow-[0_6px_16px_-8px_rgba(0,60,110,0.5)] ring-1 ring-slate-900/[0.07] will-change-transform data-[active=true]:z-10 data-[active=true]:bg-[#009cd9] data-[active=true]:text-white data-[active=true]:ring-[#009cd9]"
                >
                  <RoundFlag code={c.code} className="w-5 h-5" />
                  {c.name}
                </Link>
              ))}
            </div>
            <ul className="mt-2 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-500" aria-hidden="true">
              <li className="flex items-center gap-2">
                <span className="grid place-items-center w-3.5 h-3.5 rounded-full bg-white ring-1 ring-[#009cd9]/40">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#009cd9]" />
                </span>
                Study destination
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0b2a45] ring-4 ring-[#0b2a45]/15" />
                Kerala, where your journey starts
              </li>
              <li className="hidden sm:flex items-center gap-2">
                <svg className="w-4 h-4 text-[#009cd9]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 7 4 11l4 4m8-8 4 4-4 4M4 11h16" />
                </svg>
                Drag to turn the globe
              </li>
            </ul>
          </div>

          <div className="lg:col-span-6 xl:col-span-5 flex flex-col border-t lg:border-t-0 lg:border-l border-slate-100 p-5 sm:p-8 lg:p-10">
            <h3 className="text-xl sm:text-2xl tracking-[-0.02em] text-slate-900">Where would you like to study?</h3>
            <p className="mt-1.5 text-[15px] text-slate-500">{countries.length} destinations. Pick one to read its guide.</p>
            <ul className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 gap-2 sm:gap-2.5">
              {countries.map((c, i) => (
                <li key={c.code}>
                  <Link
                    href={`/study-destinations/${c.slug}`}
                    {...hover(i)}
                    className={`group relative flex h-14 items-center gap-2.5 rounded-2xl pl-1.5 pr-2 ring-1 transition-[background-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      i === active
                        ? "bg-[#e3f4fc] ring-[#009cd9]/25"
                        : "bg-[#f4f7fa] ring-transparent hover:bg-[#e3f4fc]"
                    }`}
                  >
                    <RoundFlag code={c.code} className="w-8 h-8 sm:w-9 sm:h-9 ring-2 ring-white shadow-[0_3px_8px_-3px_rgba(15,23,42,0.35)]" />
                    <span className={`min-w-0 flex-1 text-[14px] sm:text-[15px] leading-tight tracking-[-0.01em] transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${i === active ? "text-[#0a7fb3]" : "text-slate-800 group-hover:text-[#0a7fb3]"}`}>{c.name}</span>
                    {/* Floats over the tile's end, so names never lose room to it */}
                    <span
                      className={`absolute right-2 top-1/2 -mt-3 grid place-items-center w-6 h-6 rounded-full bg-[#009cd9] text-white shadow-[0_0_0_4px_#e3f4fc] transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        i === active ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0"
                      }`}
                      aria-hidden="true"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={ARROW} />
                      </svg>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-8">
              <CloudButton href="/study-destinations" className="mt-0">
                Compare all destinations
              </CloudButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
