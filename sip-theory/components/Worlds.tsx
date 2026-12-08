"use client";
// "Into every sip": a pinned section where scrolling down slides six flavour cards sideways,
// each cup rising and turning as its card crosses the screen (GSAP ScrollTrigger).
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FLAVOURS, SIGNATURE, itemById, money } from "@/lib/data";
import { useStore } from "@/lib/store";
import { Cup, Ingredient } from "./Art";

gsap.registerPlugin(ScrollTrigger);

export default function Worlds() {
  const s = useStore();
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; // falls back to a native sideways scroller
    const el = root.current!, tr = track.current!;
    const ctx = gsap.context(() => {
      const distance = () => tr.scrollWidth - window.innerWidth;
      // the heading slides up out of a mask as the section arrives
      gsap.from("[data-head] span", { yPercent: 110, duration: 1, ease: "power4.out", stagger: 0.08, scrollTrigger: { trigger: el, start: "top 75%" } });
      const slide = gsap.to(tr, {
        x: () => -distance(), ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: () => "+=" + distance(), pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1 },
      });
      gsap.utils.toArray<HTMLElement>("[data-card]").forEach((card) => {
        const st = { trigger: card, containerAnimation: slide, start: "left right", end: "right left", scrub: true };
        gsap.fromTo(card.querySelector("[data-cup]"), { y: 90, rotation: -10, scale: 0.85 }, { y: -50, rotation: 8, scale: 1.05, ease: "none", scrollTrigger: st });
        gsap.fromTo(card.querySelector("[data-word]"), { xPercent: 25 }, { xPercent: -25, ease: "none", scrollTrigger: st });
        card.querySelectorAll<HTMLElement>("[data-bit]").forEach((b, i) => {
          gsap.fromTo(b, { y: 120 + i * 40, rotation: -40 * (i % 2 ? 1 : -1) }, { y: -120 - i * 30, rotation: 40 * (i % 2 ? 1 : -1), ease: "none", scrollTrigger: st });
        });
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="worlds" className="relative overflow-hidden bg-[#14110F] text-[#F3ECE2]">
      <div className="h-[100svh] flex flex-col justify-center">
        <h2 data-head className="px-4 md:px-10 font-display uppercase text-[clamp(48px,9vw,140px)] leading-[0.9] overflow-hidden flex flex-wrap gap-x-[0.25em]">
          {"Into every sip.".split(" ").map((w) => <span key={w} className="inline-block">{w}</span>)}
        </h2>
        <p className="px-4 md:px-10 mt-3 text-[17px] text-[#BFB4A6] max-w-xl">Keep scrolling: six worlds slide past. Tap one to step inside.</p>
        <div className="mt-8 overflow-x-auto motion-safe:overflow-visible snap-x snap-mandatory motion-safe:snap-none">
          <div ref={track} className="flex gap-6 px-4 md:px-10 w-max">
            {FLAVOURS.map((f) => {
              const item = itemById(SIGNATURE[f.id]);
              return (
                <article key={f.id} data-card className="snap-start relative shrink-0 w-[78vw] sm:w-[52vw] lg:w-[34vw] h-[58svh] min-h-[380px] rounded-[36px] overflow-hidden"
                  style={{ background: `radial-gradient(120% 90% at 50% 40%, ${f.colors[1]}, ${f.colors[0]} 72%)` }}>
                  <p data-word className="absolute inset-x-0 top-[12%] text-center font-display leading-none whitespace-nowrap opacity-90" style={{ color: f.colors[2], fontSize: `min(${Math.round(70 / f.word.length)}vw, 20svh)` }}>{f.word}</p>
                  {f.ingredients.slice(0, 3).map((t, i) => (
                    <div key={i} data-bit className="absolute w-[18%] drop-shadow-xl" style={{ left: `${[8, 72, 60][i]}%`, top: `${[40, 22, 66][i]}%` }}>
                      <Ingredient type={t} flavour={f} className="w-full" />
                    </div>
                  ))}
                  <div data-cup className="absolute left-1/2 top-[18%] -ml-[17%] w-[34%]"><Cup flavour={f} className="w-full h-auto drop-shadow-2xl" /></div>
                  <div className="absolute inset-x-0 bottom-0 p-5 md:p-6 flex items-end gap-3 bg-gradient-to-t from-black/45 to-transparent" style={{ color: f.ink }}>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold opacity-85">{f.notes.join(" · ")}</p>
                      <h3 className="font-display text-3xl md:text-4xl uppercase leading-none">{f.name}</h3>
                      <p className="mt-1 text-sm font-bold">{item.name} · {money(item.price)}</p>
                    </div>
                    <button onClick={() => s.goToItem(item.id)} className="h-11 shrink-0 rounded-full px-5 font-extrabold text-black hover:brightness-110" style={{ background: f.ink }}>Step inside</button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
