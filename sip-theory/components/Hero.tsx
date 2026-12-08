"use client";
// Full-screen flavour carousel. One active product state, one master GSAP timeline per change,
// and a lock so transitions never overlap. Drag / swipe / arrows / keyboard / thumbnails all call go().
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { ANIM, FLAVOURS, PARTICLE_LAYOUT, SIZES, itemById, money } from "@/lib/data";
import { defaultConfig, unitPrice, useStore } from "@/lib/store";
import { Cup, Ingredient } from "./Art";

gsap.registerPlugin(Draggable);

const N = FLAVOURS.length;
const pad = (n: number) => String(n).padStart(2, "0");
const AUTOPLAY = 6; // seconds each flavour "shot" holds before the film cuts to the next
const MOTES = Array.from({ length: 18 }, (_, i) => ({ left: (i * 37) % 100, size: 3 + (i % 4) * 2, dur: 9 + (i % 6) * 2.5, delay: -((i * 1.7) % 14) }));
const wordSize = (w: string) => `min(${Math.round(150 / w.length)}vw, 26vw, 30svh)`;

export default function Hero({ introDone }: { introDone: boolean }) {
  const s = useStore();
  const { active, setActive, requestFlavour } = s;
  const hero = useRef<HTMLElement>(null);
  const reveal = useRef<HTMLDivElement>(null);
  const info = useRef<HTMLDivElement>(null);
  const cur = useRef(0);
  const busy = useRef(false);
  const queued = useRef<number | null>(null);
  const reduced = useRef(false);
  const modalOpen = useRef(false);
  modalOpen.current = !!s.customizing || s.bagOpen;
  const [playing, setPlaying] = useState(true);
  const auto = useRef<gsap.core.Tween | null>(null);
  const startAuto = useRef<() => void>(() => {});
  const onScreen = useRef(true);

  // Video-style timeline: completed segments full, active one fills, future ones empty.
  const paintBars = (index: number) => {
    hero.current?.querySelectorAll<HTMLElement>("[data-seg]").forEach((b) => {
      gsap.set(b, { scaleX: Number(b.dataset.seg) < index ? 1 : 0 });
    });
  };

  // Liquid splash burst from the cup in the incoming flavour's colours.
  const splash = (to: number) => {
    const root = hero.current?.querySelector<HTMLElement>("[data-splash]");
    if (!root || reduced.current) return;
    const cols = FLAVOURS[to].colors;
    const drops = root.querySelectorAll<HTMLElement>("[data-drop]");
    drops.forEach((d, i) => {
      const a = (i / drops.length) * Math.PI * 2 + Math.random() * 0.4;
      const dist = 140 + Math.random() * 220;
      gsap.set(d, { x: 0, y: 0, scale: 0.4 + Math.random(), opacity: 1, background: cols[i % 3] });
      gsap.timeline()
        .to(d, { x: Math.cos(a) * dist, y: Math.sin(a) * dist * 0.75 - 60, duration: 0.55, ease: "power2.out" })
        .to(d, { y: "+=160", opacity: 0, scale: 0.2, duration: 0.6, ease: "power2.in" });
    });
    // liquid crown that bursts up behind the cup
    const crown = hero.current!.querySelector<SVGElement>("[data-crown]");
    if (crown) {
      crown.querySelectorAll<SVGElement>("[data-c1]").forEach((e) => e.setAttribute("fill", cols[1]));
      crown.querySelectorAll<SVGElement>("[data-c2]").forEach((e) => e.setAttribute("fill", cols[2]));
      gsap.timeline()
        .fromTo(crown, { scaleX: 0.4, scaleY: 0.1, opacity: 0.8, transformOrigin: "50% 100%" }, { scaleX: 1, scaleY: 0.9, duration: 0.45, ease: "power3.out" })
        .to(crown, { scaleY: 0.6, opacity: 0, y: 30, duration: 0.55, ease: "power2.in" });
    }
    const ring = root.querySelector("[data-ring]");
    gsap.fromTo(ring, { scale: 0.2, opacity: 0.8, borderColor: cols[2] }, { scale: 3.2, opacity: 0, duration: 0.9, ease: "power2.out" });
  };

  const scene = (i: number) => hero.current!.querySelector<HTMLElement>(`[data-scene="${i}"]`)!;
  const parts = (el: HTMLElement) => ({
    cup: el.querySelector<HTMLElement>("[data-cup]")!,
    word: el.querySelector<HTMLElement>("[data-word]")!,
    ps: Array.from(el.querySelectorAll<HTMLElement>("[data-p]")),
  });

  // ---------- the master transition ----------
  const go = useCallback((dir: 1 | -1, target?: number) => {
    if (!hero.current) return;
    const from = cur.current;
    const to = target ?? (from + dir + N) % N;
    if (to === from) return;
    if (busy.current) { queued.current = to; return; } // remember the latest request, run it after
    busy.current = true;
    auto.current?.kill();

    const out = scene(from), inn = scene(to);
    const o = parts(out), n = parts(inn);
    const T = reduced.current ? 0.45 : ANIM.transition;
    const [deep, mid] = FLAVOURS[to].colors;

    gsap.set(inn, { visibility: "visible", zIndex: 2 });
    gsap.set(out, { zIndex: 1 });
    gsap.set(reveal.current, {
      background: `radial-gradient(120% 90% at 50% 45%, ${mid} 0%, ${deep} 68%)`,
      clipPath: reduced.current ? "inset(0% 0% 0% 0%)" : dir > 0 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)",
      opacity: reduced.current ? 0 : 1, visibility: "visible",
    });

    const tl = gsap.timeline({
      defaults: { ease: "power3.inOut" },
      onComplete: () => {
        gsap.set(out, { visibility: "hidden" });
        gsap.set([o.cup, o.word, ...o.ps], { clearProps: "transform,opacity" });
        gsap.set(hero.current, { "--bg-deep": deep, "--bg-mid": mid } as gsap.TweenVars);
        gsap.set(reveal.current, { visibility: "hidden" });
        cur.current = to;
        busy.current = false;
        gsap.set(o.cup, { filter: "none" });
        gsap.set(n.cup, { filter: "none" });
        startAuto.current();
        const q = queued.current; queued.current = null;
        if (q !== null && q !== to) go(q > to ? 1 : -1, q);
      },
    });

    if (reduced.current) {
      // Reduced motion: a calm crossfade, no travel.
      gsap.set([n.cup, n.word, ...n.ps], { opacity: 0 });
      tl.to(reveal.current, { opacity: 1, duration: T, ease: "none" }, 0)
        .to([o.cup, o.word, ...o.ps], { opacity: 0, duration: T * 0.5 }, 0)
        .to([n.cup, n.word, ...n.ps], { opacity: 1, duration: T * 0.5 }, T * 0.5);
    } else {
      gsap.set(n.cup, { x: dir * window.innerWidth * 0.7, rotation: dir * 14, scale: 0.82 });
      gsap.set(n.word, { xPercent: dir * 105 });
      // new ingredients start packed inside the incoming cup, then burst out to their places
      const cr = n.cup.parentElement!.getBoundingClientRect();
      const ccx = cr.left + cr.width / 2, ccy = cr.top + cr.height * 0.55;
      n.ps.forEach((p, i) => {
        const r = p.getBoundingClientRect();
        gsap.set(p, { x: ccx - (r.left + r.width / 2), y: ccy - (r.top + r.height / 2), scale: 0.15, opacity: 0, rotation: (i % 2 ? 1 : -1) * (90 + i * 25) });
      });

      // camera punch-in, motion blur and splash: the "cut" between shots
      const stage = hero.current!.querySelector("[data-stage]");
      tl.to(stage, { scale: 1.05, duration: T * 0.45, ease: "power2.in" }, 0)
        .to(stage, { scale: 1, duration: T * 0.6, ease: "power3.out" }, T * 0.45);
      tl.to(o.cup, { filter: "blur(6px)", duration: T * 0.4, ease: "power1.in" }, 0.05);
      tl.fromTo(n.cup, { filter: "blur(8px)" }, { filter: "blur(0px)", duration: T * 0.55, ease: "power2.out" }, T * 0.4);
      tl.call(() => splash(to), undefined, T * 0.62);

      // directional background reveal
      tl.to(reveal.current, { clipPath: "inset(0% 0% 0% 0%)", duration: T * 0.85, ease: "power2.inOut" }, 0);
      // current cup + particles leave in the swipe direction (foreground travels furthest)
      tl.to(o.cup, { x: -dir * window.innerWidth * 0.7, rotation: -dir * 14, scale: 0.82, duration: T * 0.6 }, 0);
      tl.to(o.word, { xPercent: -dir * 105, duration: T * 0.6 }, 0.02);
      o.ps.forEach((p, i) => {
        const d = Number(p.dataset.depth);
        tl.to(p, { x: -dir * window.innerWidth * (0.3 + d * 0.3), rotation: -dir * 50, opacity: 0, duration: T * 0.55, ease: "power2.in" }, i * 0.012);
      });
      // new cup arrives from the opposite side, then settles
      tl.to(n.cup, { x: 0, rotation: 0, scale: 1, duration: T * 0.75, ease: "back.out(1.5)" }, T * 0.3);
      tl.to(n.word, { xPercent: 0, duration: T * 0.65, ease: "power3.out" }, T * 0.3);
      n.ps.forEach((p, i) => {
        tl.to(p, { opacity: 1, duration: 0.15, ease: "none" }, T * 0.6 + i * 0.02)
          .to(p, { x: 0, y: 0, scale: 1, rotation: 0, duration: T * 0.9, ease: "expo.out" }, T * 0.6 + i * 0.02);
      });
    }

    // product info swaps at the midpoint, synchronised with colours
    tl.to(info.current, { opacity: 0, y: 12, duration: T * 0.25, ease: "power2.in" }, 0)
      .call(() => { setActive(to); paintBars(to); }, undefined, T * 0.4)
      .to(info.current, { opacity: 1, y: 0, duration: T * 0.35, ease: "power2.out" }, T * 0.45);
  }, [setActive]);

  const goTo = useCallback((i: number) => {
    const from = busy.current && queued.current !== null ? queued.current : cur.current;
    if (i === from) return;
    // pick the shorter way round the circle for direction
    const fwd = (i - from + N) % N;
    go(fwd <= N / 2 ? 1 : -1, i);
  }, [go]);

  // ---------- setup: floating, parallax, drag, keyboard ----------
  useEffect(() => {
    const el = hero.current!;
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      if (reduced.current) return;
      el.querySelectorAll<HTMLElement>("[data-float]").forEach((f, i) => {
        gsap.to(f, { y: (i % 2 ? 1 : -1) * (6 + (i % 5) * 2.5), rotation: ((i % 3) - 1) * 4, duration: 2.6 + (i % 7) * 0.35, ease: "sine.inOut", yoyo: true, repeat: -1, delay: (i % 5) * 0.3 });
      });
      // slow handheld-camera drift across the whole scene
      gsap.to(el.querySelector("[data-camera]"), { scale: 1.035, xPercent: -0.8, yPercent: -0.6, duration: 9, ease: "sine.inOut", yoyo: true, repeat: -1 });
      el.querySelectorAll<HTMLElement>("[data-float-cup]").forEach((f) => {
        gsap.to(f, { y: -12, rotation: 1.2, duration: 3.2, ease: "sine.inOut", yoyo: true, repeat: -1 });
      });
    }, el);

    // pointer parallax (desktop pointers only)
    const movers = Array.from(el.querySelectorAll<HTMLElement>("[data-par]")).map((m) => ({
      k: Number(m.dataset.par),
      x: gsap.quickTo(m, "x", { duration: 0.8, ease: "power3" }),
      y: gsap.quickTo(m, "y", { duration: 0.8, ease: "power3" }),
    }));
    const onMove = (e: PointerEvent) => {
      if (reduced.current || e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
      movers.forEach((m) => { m.x(-nx * m.k); m.y(-ny * m.k); });
    };
    el.addEventListener("pointermove", onMove);

    // drag / swipe via Draggable on an invisible proxy; vertical touch scrolling stays native
    const proxy = document.createElement("div");
    const [drag] = Draggable.create(proxy, {
      trigger: el.querySelector("[data-stage]"), type: "x", allowNativeTouchScrolling: true, minimumMovement: 6,
      onDrag() {
        if (busy.current) return;
        const c = scene(cur.current).querySelector("[data-cup]");
        gsap.set(c, { x: this.x * 0.35, rotation: this.x * 0.02 });
      },
      onRelease() {
        const dx = this.x;
        gsap.set(proxy, { x: 0 });
        this.update();
        if (Math.abs(dx) > ANIM.dragThreshold && !busy.current) go(dx < 0 ? 1 : -1);
        else gsap.to(scene(cur.current).querySelector("[data-cup]"), { x: 0, rotation: 0, duration: 0.5, ease: "back.out(2)" });
      },
    });

    const onKey = (e: KeyboardEvent) => {
      if (modalOpen.current) return;
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [contenteditable]")) return;
      const r = el.getBoundingClientRect();
      if (r.bottom < 80 || r.top > window.innerHeight * 0.5) return; // only while the hero is on screen
      if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
    };
    window.addEventListener("keydown", onKey);

    // pause the film when the hero scrolls away or the tab is hidden
    const io = new IntersectionObserver(([e]) => { onScreen.current = e.isIntersecting; startAuto.current(); }, { threshold: 0.35 });
    io.observe(el);
    const onVis = () => startAuto.current();
    document.addEventListener("visibilitychange", onVis);
    paintBars(0);

    return () => {
      io.disconnect(); document.removeEventListener("visibilitychange", onVis); auto.current?.kill();
      ctx.revert(); drag.kill();
      el.removeEventListener("pointermove", onMove);
      window.removeEventListener("keydown", onKey);
    };
  }, [go]);

  // autoplay controller: (re)starts the active segment's fill; cut to next when it completes
  startAuto.current = () => {
    auto.current?.kill();
    const bar = hero.current?.querySelector(`[data-seg="${cur.current}"]`);
    const ok = playing && introDone && onScreen.current && !document.hidden && !modalOpen.current && !reduced.current && !busy.current;
    if (!bar || !ok) return;
    const from = Number(gsap.getProperty(bar, "scaleX")) || 0;
    auto.current = gsap.fromTo(bar, { scaleX: from }, { scaleX: 1, duration: AUTOPLAY * (1 - from), ease: "none", onComplete: () => go(1) });
  };
  useEffect(() => {
    if (reduced.current) setPlaying(false);
  }, []);
  useEffect(() => { startAuto.current(); }, [playing, introDone, s.customizing, s.bagOpen]);

  // entrance after the logo reveal
  useEffect(() => {
    if (!introDone || !hero.current) return;
    const n = parts(scene(0));
    if (reduced.current) return;
    gsap.fromTo(n.cup, { y: 120, scale: 0.7, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 1.2, ease: "power4.out" });
    gsap.fromTo(n.word, { yPercent: 110 }, { yPercent: 0, duration: 1.1, ease: "power4.out", delay: 0.1 });
    gsap.fromTo(n.ps, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.9, ease: "back.out(1.6)", stagger: 0.05, delay: 0.25 });
  }, [introDone]);

  // menu picks route back here
  useEffect(() => {
    if (!requestFlavour) return;
    hero.current?.scrollIntoView({ behavior: reduced.current ? "auto" : "smooth" });
    const t = setTimeout(() => goTo(requestFlavour.index), 350);
    return () => clearTimeout(t);
  }, [requestFlavour, goTo]);

  const f = FLAVOURS[active];
  const item = itemById(s.heroItemId);
  const price = unitPrice({ ...defaultConfig(item.id, s.heroSize) });

  return (
    <section
      ref={hero} id="flavours" aria-roledescription="carousel" aria-label="Flavour universes"
      className="hero relative h-[100svh] min-h-[600px] w-full overflow-hidden"
      style={{ ["--ink" as string]: f.ink, ["--accent" as string]: f.colors[2], ["--bg-deep" as string]: FLAVOURS[0].colors[0], ["--bg-mid" as string]: FLAVOURS[0].colors[1] }}
    >
      <div className="absolute inset-0 hero-bg" />
      <div ref={reveal} className="absolute inset-0 invisible" />
      <div className="absolute inset-0 grain pointer-events-none" />

      {/* draggable stage containing all six scenes */}
      {/* ambience: light rays, glow behind the cup and rising motes */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="rays absolute left-1/2 top-[44%] md:top-1/2 w-[160vmax] h-[160vmax] opacity-[.13]" style={{ transform: "translate(-50%,-50%)", background: "repeating-conic-gradient(from 0deg, #fff 0deg 4deg, transparent 4deg 18deg)", maskImage: "radial-gradient(circle, #000 0%, transparent 55%)", WebkitMaskImage: "radial-gradient(circle, #000 0%, transparent 55%)" }} />
        <div className="glow absolute left-1/2 top-[44%] md:top-1/2 w-[70vmin] h-[70vmin] rounded-full blur-3xl transition-colors duration-700" style={{ background: "var(--accent)", transform: "translate(-50%,-50%)" }} />
        {MOTES.map((m, i) => <span key={i} className="mote" style={{ left: `${m.left}%`, width: m.size, height: m.size, animationDuration: `${m.dur}s`, animationDelay: `${m.delay}s` }} />)}
      </div>

      <div data-stage className="absolute inset-0 cursor-grab active:cursor-grabbing select-none">
       <div data-camera className="absolute inset-0">
        <div className="pointer-events-none absolute left-1/2 top-[42%] md:top-1/2 z-[1]">
            <svg data-crown viewBox="-160 -170 320 200" className="absolute -left-[30vh] top-0 w-[60vh] opacity-0" aria-hidden="true">
            <path data-c1 d="M-150 30 C-140 -20 -115 -70 -92 -18 C-84 -96 -58 -140 -40 -42 C-28 -128 28 -128 40 -42 C58 -140 84 -96 92 -18 C115 -70 140 -20 150 30 Z" />
            <path data-c2 opacity="0.85" d="M-100 30 C-92 -10 -70 -40 -56 -8 C-46 -70 -24 -90 -14 -26 C-4 -84 22 -84 26 -24 C40 -88 64 -60 70 -8 C84 -34 96 -6 100 30 Z" />
            <circle data-c1 cx="-92" cy="-62" r="9" /><circle data-c1 cx="-40" cy="-160" r="11" /><circle data-c2 cx="40" cy="-150" r="10" /><circle data-c1 cx="92" cy="-58" r="8" /><circle data-c2 cx="0" cy="-140" r="7" />
          </svg>
        </div>
        {FLAVOURS.map((fl, i) => (
          <div key={fl.id} data-scene={i} className="absolute inset-0" style={{ visibility: i === 0 ? "visible" : "hidden" }} aria-hidden={i !== active}>
            {/* oversized flavour word behind the cup, revealed through a mask */}
            <div className="absolute inset-x-0 top-[44%] md:top-[46%] -translate-y-1/2 overflow-hidden z-0 flex justify-center">
              <h2 data-word className="font-display leading-[0.86] tracking-tight whitespace-nowrap" style={{ fontSize: wordSize(fl.word), color: fl.colors[2], opacity: 0.92 }}>
                {fl.word}
              </h2>
            </div>
            {PARTICLE_LAYOUT.map((p, k) => (
              <div
                key={k} data-p data-depth={p.depth}
                className={`absolute ${"desktopOnly" in p && p.desktopOnly ? "hidden md:block" : ""}`}
                style={{
                  left: `${p.x}%`, top: `${p.y}%`, width: `calc(${p.s} * clamp(54px, 7.5vw, 118px))`,
                  zIndex: p.depth === 3 ? 40 : p.depth * 10,
                  filter: p.depth === 1 ? "blur(2.5px) saturate(.9)" : p.depth === 3 ? "drop-shadow(0 18px 18px rgba(0,0,0,.28))" : "drop-shadow(0 10px 10px rgba(0,0,0,.18))",
                  opacity: p.depth === 1 ? 0.75 : 1, marginLeft: "-3%", marginTop: "-3%",
                }}
              >
                <div data-par={ANIM.parallax[p.depth]}>
                  <div data-float style={{ transform: `rotate(${p.r + i * 17}deg)` }}>
                    <Ingredient type={fl.ingredients[k % fl.ingredients.length]} flavour={fl} className="w-full h-auto" />
                  </div>
                </div>
              </div>
            ))}
            <div className="absolute left-1/2 top-[42%] md:top-1/2 z-30 h-[46svh] md:h-[66svh] max-h-[680px] aspect-[240/400] -translate-x-1/2 -translate-y-1/2">
             <div data-cup className="h-full">
              <div data-par="10" className="h-full">
                <div data-float-cup className="h-full relative">
                  <div className="absolute left-[10%] right-[10%] -bottom-[3%] h-[7%] rounded-[50%] bg-black/35 blur-xl" />
                  <Cup flavour={fl} live className="relative h-full w-auto drop-shadow-[0_30px_40px_rgba(0,0,0,.35)]" />
                </div>
              </div>
             </div>
            </div>
          </div>
        ))}
       </div>
        {/* splash burst nodes (positioned at the cup) */}
        <div data-splash className="pointer-events-none absolute left-1/2 top-[42%] md:top-1/2 z-[35]">
          <span data-ring className="absolute -left-20 -top-20 h-40 w-40 rounded-full border-[6px] opacity-0" />
          {Array.from({ length: 18 }, (_, i) => <span key={i} data-drop className="absolute block rounded-full opacity-0" style={{ width: 10 + (i % 4) * 6, height: 12 + (i % 4) * 7, left: -8, top: -8 }} />)}
        </div>
      </div>

      {/* legibility scrim under the product details */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[45%] z-[45] bg-gradient-to-t from-black/45 via-black/15 to-transparent" />

      {/* UI layer */}
      <div className="pointer-events-none absolute inset-0 z-50 text-[color:var(--ink)] transition-colors duration-500">
        <p className="sr-only" aria-live="polite">{`${f.name}, flavour ${active + 1} of ${N}`}</p>

        <div ref={info} className="pointer-events-auto absolute left-4 right-4 bottom-4 md:left-10 md:right-auto md:bottom-10 md:w-[360px] rounded-3xl md:rounded-none bg-black/25 md:bg-transparent backdrop-blur-md md:backdrop-blur-0 p-4 md:p-0">
          <div className="flex gap-1 mb-3 md:hidden" aria-hidden="true">
            {FLAVOURS.map((_, i) => <div key={i} className="h-[3px] flex-1 bg-white/25 rounded overflow-hidden"><div data-seg={i} className="h-full bg-[color:var(--ink)] origin-left scale-x-0" /></div>)}
          </div>
          <p className="text-sm font-semibold opacity-80">{f.name} · {f.notes.join(" · ")}</p>
          <h1 className="mt-1 font-display text-3xl md:text-5xl leading-[1.02] uppercase">{item.name}</h1>
          <p className="mt-2 hidden md:block text-[15px] leading-relaxed opacity-85">{f.blurb}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Size">
            {SIZES.map((sz) => (
              <button
                key={sz.id} role="radio" aria-checked={s.heroSize === sz.id} onClick={() => s.setHeroSize(sz.id)}
                className={`h-11 min-w-11 px-3 rounded-full border text-sm font-bold transition ${s.heroSize === sz.id ? "bg-[color:var(--ink)] text-black border-transparent" : "border-white/40 hover:bg-white/10"}`}
                title={`${sz.label} · ${sz.ml} ml`}
              >{sz.id}</button>
            ))}
            <span className="ml-auto md:ml-3 text-xl font-extrabold tabular-nums whitespace-nowrap">{money(price)}</span>
          </div>
          <div className="mt-3 flex gap-2">
            <button onClick={() => s.openCustomizer(defaultConfig(item.id, s.heroSize))} className="h-12 flex-1 rounded-full bg-[color:var(--ink)] text-black font-extrabold px-5 hover:brightness-110 transition">
              Customize & order
            </button>
            <button onClick={() => { s.addLine(defaultConfig(item.id, s.heroSize)); s.setBagOpen(true); }} className="h-12 rounded-full border border-white/50 px-4 font-bold hover:bg-white/10 transition" aria-label={`Quick add ${item.name} to bag`}>
              Quick add
            </button>
          </div>
          {/* mobile arrows + counter */}
          <div className="mt-3 flex items-center justify-between md:hidden">
            <button onClick={() => go(-1)} aria-label="Previous flavour" className="h-11 w-11 rounded-full border border-white/50 text-xl">←</button>
            <button onClick={() => setPlaying(!playing)} aria-pressed={playing} aria-label={playing ? "Pause autoplay" : "Play autoplay"} className="h-11 px-4 rounded-full border border-white/50 font-bold tabular-nums text-sm">{playing ? "❚❚" : "▶"} {pad(active + 1)} / {pad(N)}</button>
            <button onClick={() => go(1)} aria-label="Next flavour" className="h-11 w-11 rounded-full border border-white/50 text-xl">→</button>
          </div>
        </div>

        {/* desktop: progress + arrows */}
        <div className="pointer-events-auto absolute right-10 bottom-10 hidden md:flex flex-col items-end gap-4">
          <div className="flex items-baseline gap-2 font-display">
            <span className="text-5xl tabular-nums">{pad(active + 1)}</span><span className="text-xl opacity-70">/ {pad(N)}</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setPlaying(!playing)} aria-pressed={playing} aria-label={playing ? "Pause autoplay" : "Play autoplay"} className="h-9 w-9 rounded-full border border-white/50 grid place-items-center text-xs hover:bg-white/10">{playing ? "❚❚" : "▶"}</button>
            <div className="flex gap-1.5 w-52" aria-hidden="true">
              {FLAVOURS.map((_, i) => <div key={i} className="h-[3px] flex-1 bg-white/25 rounded overflow-hidden"><div data-seg={i} className="h-full bg-[color:var(--ink)] origin-left scale-x-0" /></div>)}
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => go(-1)} aria-label="Previous flavour" className="h-14 w-14 rounded-full border border-white/50 text-2xl hover:bg-white hover:text-black transition">←</button>
            <button onClick={() => go(1)} aria-label="Next flavour" className="h-14 w-14 rounded-full bg-[color:var(--ink)] text-black text-2xl hover:scale-105 transition">→</button>
          </div>
        </div>

        {/* desktop: thumbnails */}
        <div className="pointer-events-auto absolute left-1/2 -translate-x-1/2 bottom-8 hidden lg:flex gap-2 rounded-full bg-black/20 backdrop-blur-md p-2">
          {FLAVOURS.map((fl, i) => (
            <button key={fl.id} onClick={() => goTo(i)} aria-label={`Show ${fl.name}`} aria-current={i === active}
              className={`h-14 w-14 rounded-full grid place-items-center transition ${i === active ? "bg-white/30 scale-110" : "hover:bg-white/15"}`}
              style={{ background: i === active ? fl.colors[1] : undefined }}>
              <Cup flavour={fl} className="h-11 w-auto pointer-events-none" />
            </button>
          ))}
        </div>

        <p className="absolute top-24 left-1/2 -translate-x-1/2 text-xs font-semibold opacity-70 hidden md:block">Drag, swipe or use ← → to change worlds</p>
      </div>
    </section>
  );
}
