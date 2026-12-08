"use client";
// Navigation, menu, product customizer and the persistent shopping bag.
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { CATEGORIES, Category, FLAVOURS, ICE, MENU, MILKS, SIZES, SWEETNESS, TOPPINGS, flavourById, itemById, money } from "@/lib/data";
import { Config, unitPrice, useStore } from "@/lib/store";
import { Cup } from "./Art";

// ---------- Nav ----------
export function Nav() {
  const s = useStore();
  const f = FLAVOURS[s.active];
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  // Solid bar once we leave the full-screen hero so the logo stays readable on light sections.
  useEffect(() => {
    const on = () => setSolid(window.scrollY > window.innerHeight - 80);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const links = [["Flavours", "#flavours"], ["Menu", "#menu"], ["Ingredients", "#ingredients"], ["Story", "#story"]];
  return (
    <header className={`fixed top-0 inset-x-0 z-[60] px-4 md:px-10 py-3 flex items-center gap-4 text-white transition-colors duration-300 ${solid ? "bg-[#14110F]/90 backdrop-blur-md" : ""}`}>
      <a href="#flavours" className="flex items-center gap-2 font-display text-2xl tracking-wide" aria-label="SIP THEORY home">
        <svg viewBox="-40 -40 80 80" className="h-9 w-9" aria-hidden="true"><circle r="36" fill="#1D6B45" /><circle r="30" fill="none" stroke="#EAF4EC" strokeWidth="2" /><path d="M-9 8 C-16 -6 -2 -16 9 -12 C2 -8 -2 -2 -1 8 Z" fill="#EAF4EC" /><path d="M-1 8 C2 -2 8 -6 14 -6 C12 4 6 9 -1 8 Z" fill="#EAF4EC" opacity=".75" /></svg>
        SIP THEORY
      </a>
      <nav className="ml-auto hidden md:flex gap-1 rounded-full bg-black/25 backdrop-blur-md p-1" aria-label="Main">
        {links.map(([l, h]) => <a key={h} href={h} className="px-4 h-10 grid place-items-center rounded-full text-sm font-bold hover:bg-white/15">{l}</a>)}
      </nav>
      <button onClick={() => s.setBagOpen(true)} className="ml-auto md:ml-0 h-11 pl-4 pr-2 rounded-full font-bold flex items-center gap-2 text-black transition-colors duration-500" style={{ background: f.colors[2] }} aria-label={`Open bag, ${s.count} items`}>
        Bag <span className="h-7 min-w-7 px-2 rounded-full bg-black text-white grid place-items-center text-sm tabular-nums">{s.count}</span>
      </button>
      <button className="md:hidden h-11 w-11 rounded-full bg-black/30 backdrop-blur" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu">☰</button>
      {open && (
        <nav className="md:hidden absolute top-[72px] right-4 left-4 rounded-3xl bg-black/80 backdrop-blur p-2 grid" aria-label="Mobile">
          {links.map(([l, h]) => <a key={h} href={h} onClick={() => setOpen(false)} className="h-12 px-4 flex items-center rounded-2xl font-bold hover:bg-white/10">{l}</a>)}
        </nav>
      )}
    </header>
  );
}

// ---------- Menu ----------
export function Menu() {
  const s = useStore();
  const [cat, setCat] = useState<Category | "All">("All");
  const items = cat === "All" ? MENU : MENU.filter((m) => m.category === cat);
  return (
    <section id="menu" className="bg-[#FAF6EE] text-[#1E1A16] px-4 md:px-10 py-20 md:py-28">
      <div className="max-w-[1240px] mx-auto">
        <div className="flex flex-wrap items-end gap-6 justify-between">
          <div>
            <h2 className="font-display text-5xl md:text-7xl uppercase leading-[0.95]">The menu</h2>
            <p className="mt-3 max-w-xl text-[17px] text-[#5A524A]">Pick a drink to jump back to its flavour world, then make it yours. Prices are demo prices.</p>
          </div>
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Categories">
            {(["All", ...CATEGORIES] as const).map((c) => (
              <button key={c} role="tab" aria-selected={cat === c} onClick={() => setCat(c)}
                className={`h-11 px-4 rounded-full text-sm font-bold border transition ${cat === c ? "bg-[#1E1A16] text-white border-[#1E1A16]" : "border-[#1E1A16]/20 hover:border-[#1E1A16]"}`}>{c}</button>
            ))}
          </div>
        </div>
        <ul className="mt-10 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((m) => {
            const f = flavourById(m.flavourId);
            return (
              <li key={m.id} className="border-t border-[#1E1A16]/15 py-5 flex gap-4 items-center group">
                <button onClick={() => s.goToItem(m.id)} className="shrink-0 h-24 w-20 rounded-2xl grid place-items-center transition duration-300 group-hover:-translate-y-2 group-hover:-rotate-6 group-hover:scale-110 group-hover:shadow-2xl" style={{ background: f.colors[1] }} aria-label={`See ${m.name} in its flavour world`}>
                  <Cup flavour={f} className="h-20 w-auto" />
                </button>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#5A524A] flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: f.colors[0] }} />{m.category}</p>
                  <h3 className="font-extrabold text-lg leading-tight">{m.name}</h3>
                  <p className="text-sm text-[#5A524A]">{m.desc}</p>
                  <div className="mt-2 flex items-center gap-3">
                    <span className="font-extrabold tabular-nums">{money(m.price)}</span>
                    <button onClick={() => s.goToItem(m.id)} className="text-sm font-bold underline underline-offset-4 decoration-2 hover:no-underline" style={{ textDecorationColor: f.colors[1] }}>View in hero</button>
                    <button onClick={() => s.openCustomizer({ itemId: m.id, size: "M", milk: "whole", ice: "Regular", sweet: "50%", toppings: [], qty: 1 })} className="ml-auto h-10 px-4 rounded-full bg-[#1E1A16] text-white text-sm font-bold hover:opacity-85">Customize</button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

// ---------- Shared drawer shell (focus trap + Esc) ----------
function Drawer({ open, onClose, label, children, side = "right" }: { open: boolean; onClose: () => void; label: string; children: React.ReactNode; side?: "right" | "center" }) {
  const panel = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose; // keep latest handler without re-running the open effect
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const p = panel.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce) gsap.fromTo(p, side === "right" ? { x: 60, opacity: 0 } : { y: 40, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.45, ease: "power3.out" });
    p.querySelector<HTMLElement>("button, input")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
      if (e.key === "Tab") {
        const f = Array.from(p.querySelectorAll<HTMLElement>("button, input, a[href]")).filter((x) => !x.hasAttribute("disabled"));
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.documentElement.style.overflow = ""; prev?.focus?.(); };
  }, [open, side]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label={label} data-lenis-prevent>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div ref={panel} className={side === "right"
        ? "absolute right-0 top-0 h-full w-full sm:w-[440px] bg-[#FAF6EE] text-[#1E1A16] flex flex-col shadow-2xl"
        : "absolute inset-x-0 bottom-0 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-[760px] max-h-[92svh] bg-[#FAF6EE] text-[#1E1A16] rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden shadow-2xl"}>
        {children}
      </div>
    </div>
  );
}

function Pills<T extends string>({ label, options, value, onChange, render }: { label: string; options: readonly T[]; value: T; onChange: (v: T) => void; render?: (v: T) => string }) {
  return (
    <fieldset className="mt-5">
      <legend className="text-sm font-extrabold mb-2">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button type="button" key={o} aria-pressed={value === o} onClick={() => onChange(o)}
            className={`h-11 px-4 rounded-full border text-sm font-bold transition ${value === o ? "bg-[#1E1A16] text-white border-[#1E1A16]" : "border-[#1E1A16]/20 hover:border-[#1E1A16]"}`}>{render ? render(o) : o}</button>
        ))}
      </div>
    </fieldset>
  );
}

// ---------- Customizer ----------
export function Customizer() {
  const s = useStore();
  const [c, setC] = useState<Config | null>(null);
  useEffect(() => { setC(s.customizing); }, [s.customizing]);
  if (!s.customizing || !c) return null;
  const item = itemById(c.itemId);
  const f = flavourById(item.flavourId);
  const unit = unitPrice(c);
  const up = (p: Partial<Config>) => setC({ ...c, ...p });
  const tops = TOPPINGS.filter((t) => (!t.coffeeOnly || item.coffee) && (!t.fruitOnly || item.category === "Fruit refreshers"));
  return (
    <Drawer open onClose={s.closeCustomizer} label={`Customize ${item.name}`} side="center">
      <div className="flex flex-col sm:flex-row min-h-0 flex-1">
        <div className="sm:w-[260px] shrink-0 grid place-items-center p-6 relative" style={{ background: `radial-gradient(circle at 50% 40%, ${f.colors[1]}, ${f.colors[0]})` }}>
          <Cup flavour={f} className="h-40 sm:h-72 w-auto drop-shadow-2xl" />
          <button onClick={s.closeCustomizer} className="absolute top-3 right-3 sm:hidden h-11 w-11 rounded-full bg-black/30 text-white" aria-label="Close">✕</button>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto p-6">
          <div className="flex items-start gap-3">
            <div className="flex-1">
              <p className="text-xs font-bold" style={{ color: f.colors[0] }}>{f.name}</p>
              <h3 className="font-display text-3xl uppercase leading-none">{item.name}</h3>
              <p className="mt-1 text-sm text-[#5A524A]">{item.desc}</p>
            </div>
            <button onClick={s.closeCustomizer} className="hidden sm:block h-11 w-11 rounded-full border border-[#1E1A16]/20 hover:bg-black/5" aria-label="Close">✕</button>
          </div>
          <Pills label="Size" options={SIZES.map((x) => x.id)} value={c.size} onChange={(v) => up({ size: v })} render={(v) => { const z = SIZES.find((x) => x.id === v)!; return `${z.label} · ${z.ml} ml`; }} />
          {item.milk && <Pills label="Milk" options={MILKS.map((m) => m.id)} value={c.milk} onChange={(v) => up({ milk: v })} render={(v) => { const m = MILKS.find((x) => x.id === v)!; return m.delta ? `${m.label} +${money(m.delta)}` : m.label; }} />}
          <Pills label="Ice" options={ICE} value={c.ice} onChange={(v) => up({ ice: v })} />
          <Pills label="Sweetness" options={SWEETNESS} value={c.sweet} onChange={(v) => up({ sweet: v })} />
          <fieldset className="mt-5">
            <legend className="text-sm font-extrabold mb-2">Toppings</legend>
            <div className="flex flex-wrap gap-2">
              {tops.map((t) => {
                const on = c.toppings.includes(t.id);
                return <button type="button" key={t.id} aria-pressed={on} onClick={() => up({ toppings: on ? c.toppings.filter((x) => x !== t.id) : [...c.toppings, t.id] })}
                  className={`h-11 px-4 rounded-full border text-sm font-bold transition ${on ? "bg-[#1E1A16] text-white border-[#1E1A16]" : "border-[#1E1A16]/20 hover:border-[#1E1A16]"}`}>{t.label} +{money(t.delta)}</button>;
              })}
            </div>
          </fieldset>
        </div>
      </div>
      <div className="border-t border-[#1E1A16]/10 p-4 flex items-center gap-3">
        <div className="flex items-center rounded-full border border-[#1E1A16]/20">
          <button onClick={() => up({ qty: Math.max(1, c.qty - 1) })} className="h-11 w-11 text-xl" aria-label="Decrease quantity">−</button>
          <span className="w-8 text-center font-extrabold tabular-nums" aria-live="polite">{c.qty}</span>
          <button onClick={() => up({ qty: Math.min(20, c.qty + 1) })} className="h-11 w-11 text-xl" aria-label="Increase quantity">+</button>
        </div>
        <button onClick={() => { s.addLine(c); s.closeCustomizer(); s.setBagOpen(true); }} className="h-12 flex-1 rounded-full text-white font-extrabold flex items-center justify-center gap-3 hover:brightness-110" style={{ background: f.colors[0] }}>
          Add to bag <span className="tabular-nums">{money(unit * c.qty)}</span>
        </button>
      </div>
    </Drawer>
  );
}

// ---------- Bag ----------
const describe = (l: Config) => {
  const item = itemById(l.itemId);
  const bits: string[] = [SIZES.find((x) => x.id === l.size)!.label];
  if (item.milk) bits.push(`${MILKS.find((m) => m.id === l.milk)!.label} milk`);
  bits.push(`${l.ice} ice`, `${l.sweet} sweet`);
  for (const t of l.toppings) bits.push(TOPPINGS.find((x) => x.id === t)!.label);
  return bits.join(" · ");
};

export function Bag() {
  const s = useStore();
  const [done, setDone] = useState(false);
  const close = () => { s.setBagOpen(false); setDone(false); };
  return (
    <Drawer open={s.bagOpen} onClose={close} label="Shopping bag">
      <div className="flex items-center p-5 border-b border-[#1E1A16]/10">
        <h2 className="font-display text-3xl uppercase">Your bag</h2>
        <button onClick={close} className="ml-auto h-11 w-11 rounded-full border border-[#1E1A16]/20 hover:bg-black/5" aria-label="Close bag">✕</button>
      </div>
      {done ? (
        <div className="flex-1 p-6 grid place-content-center text-center gap-3">
          <p className="font-display text-4xl uppercase">Demo complete</p>
          <p className="text-[#5A524A] max-w-xs mx-auto">This is a demonstration checkout. No payment was taken and no order was placed.</p>
          <button onClick={close} className="mt-2 h-12 rounded-full bg-[#1E1A16] text-white font-bold px-6 mx-auto">Back to the drinks</button>
        </div>
      ) : s.lines.length === 0 ? (
        <div className="flex-1 p-6 grid place-content-center text-center gap-3">
          <p className="font-extrabold text-lg">Your bag is empty.</p>
          <p className="text-[#5A524A]">Swipe through the flavours and add something cold.</p>
          <button onClick={close} className="mt-2 h-12 rounded-full bg-[#1E1A16] text-white font-bold px-6 mx-auto">Browse flavours</button>
        </div>
      ) : (
        <>
          <ul className="flex-1 overflow-y-auto px-5 divide-y divide-[#1E1A16]/10">
            {s.lines.map((l) => {
              const item = itemById(l.itemId); const f = flavourById(item.flavourId);
              return (
                <li key={l.key} className="py-4 flex gap-3">
                  <div className="h-20 w-16 shrink-0 rounded-xl grid place-items-center" style={{ background: f.colors[1] }}><Cup flavour={f} className="h-16 w-auto" /></div>
                  <div className="flex-1 min-w-0">
                    <div className="flex gap-2"><h3 className="font-extrabold leading-tight flex-1">{item.name}</h3><span className="font-extrabold tabular-nums whitespace-nowrap">{money(l.unit * l.qty)}</span></div>
                    <p className="text-xs text-[#5A524A] mt-1">{describe(l)}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex items-center rounded-full border border-[#1E1A16]/20">
                        <button onClick={() => s.setQty(l.key, l.qty - 1)} className="h-11 w-11" aria-label={`Decrease ${item.name}`}>−</button>
                        <span className="w-6 text-center font-bold tabular-nums">{l.qty}</span>
                        <button onClick={() => s.setQty(l.key, l.qty + 1)} className="h-11 w-11" aria-label={`Increase ${item.name}`}>+</button>
                      </div>
                      <button onClick={() => s.removeLine(l.key)} className="ml-auto h-11 px-3 text-sm font-bold underline underline-offset-4">Remove</button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="p-5 border-t border-[#1E1A16]/10">
            <div className="flex justify-between text-lg font-extrabold"><span>Subtotal</span><span className="tabular-nums">{money(s.subtotal)}</span></div>
            <p className="text-xs text-[#5A524A] mt-1">Demo prices. Taxes and pickup time would be confirmed at checkout.</p>
            <button onClick={() => { s.clear(); setDone(true); }} className="mt-4 h-12 w-full rounded-full bg-[#1E1A16] text-white font-extrabold hover:opacity-90">Demo checkout</button>
          </div>
        </>
      )}
    </Drawer>
  );
}
