"use client";
// Ingredient editorial, brand story, newsletter and footer.
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FLAVOURS } from "@/lib/data";
import { useStore } from "@/lib/store";
import { Cup, Ingredient } from "./Art";

gsap.registerPlugin(ScrollTrigger);

const EDITORIAL: Record<string, string> = {
  matcha: "Fine green tea powder, whisked until smooth and poured over cold milk. Earthy first, sweet and creamy at the finish.",
  caramel: "Sugar cooked past golden into deep amber caramel, folded into espresso and topped with a light, airy cream.",
  strawberry: "Strawberries crushed by hand so the drink keeps real pieces of fruit, swirled with pink cream.",
  mango: "Ripe mango blended with tart passion fruit and shaken hard with ice until it turns golden and frothy.",
  berry: "Blueberries simmered into a deep violet syrup, with a light touch of lavender and a cloud of lilac cream.",
  mocha: "Dark chocolate melted straight into espresso, finished with a dusting of cocoa for the late-night crowd.",
};

export function Editorial() {
  const s = useStore();
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-row]").forEach((row) => {
        gsap.from(row.querySelectorAll("[data-rise]"), { y: 50, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.08, scrollTrigger: { trigger: row, start: "top 80%" } });
        gsap.to(row.querySelectorAll("[data-drift]"), { yPercent: -30, ease: "none", scrollTrigger: { trigger: row, scrub: true } });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="ingredients" ref={root} className="bg-[#14110F] text-[#F3ECE2]">
      <div className="max-w-[1240px] mx-auto px-4 md:px-10 pt-20 md:pt-28">
        <h2 className="font-display text-5xl md:text-7xl uppercase leading-[0.95]">What goes in the cup</h2>
        <p className="mt-3 max-w-xl text-[17px] text-[#BFB4A6]">Six flavour worlds, each built from a short list of ingredients you can see floating around it.</p>
      </div>
      {FLAVOURS.map((f, i) => (
        <article key={f.id} data-row className="relative overflow-hidden" style={{ background: i % 2 ? "transparent" : "rgba(255,255,255,.03)" }}>
          <div className={`max-w-[1240px] mx-auto px-4 md:px-10 py-16 md:py-20 grid md:grid-cols-2 gap-10 items-center ${i % 2 ? "md:[&>*:first-child]:order-2" : ""}`}>
            <div className="relative h-[300px] md:h-[380px] rounded-[40px] overflow-hidden" style={{ background: `radial-gradient(circle at 50% 45%, ${f.colors[1]}, ${f.colors[0]} 75%)` }}>
              {f.ingredients.slice(0, 5).map((t, k) => (
                <div key={k} data-drift className="absolute" style={{ left: `${[8, 66, 14, 70, 40][k]}%`, top: `${[12, 8, 62, 58, 74][k]}%`, width: `${[90, 70, 80, 100, 60][k]}px` }}>
                  <Ingredient type={t} flavour={f} className="w-full drop-shadow-xl" />
                </div>
              ))}
              <Cup flavour={f} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[78%] w-auto drop-shadow-2xl" />
            </div>
            <div>
              <p data-rise className="font-display text-2xl" style={{ color: f.colors[2] }}>{f.word}</p>
              <h3 data-rise className="font-display text-4xl md:text-5xl uppercase leading-none mt-1">{f.name}</h3>
              <p data-rise className="mt-4 text-[17px] leading-relaxed text-[#D8CEC1] max-w-md">{EDITORIAL[f.id]}</p>
              <ul data-rise className="mt-5 flex flex-wrap gap-2">
                {Array.from(new Set(f.ingredients)).map((t) => (
                  <li key={t} className="h-10 pl-1 pr-3 rounded-full bg-white/10 flex items-center gap-2 text-sm font-semibold">
                    <Ingredient type={t} flavour={f} className="h-8 w-8" />{LABEL[t]}
                  </li>
                ))}
              </ul>
              <button data-rise onClick={() => s.goToItem(SIG[f.id])} className="mt-6 h-12 px-6 rounded-full font-extrabold text-black hover:brightness-110" style={{ background: f.colors[2] }}>
                Enter the {f.word.toLowerCase()} world
              </button>
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}

const SIG: Record<string, string> = { matcha: "matcha-ritual", caramel: "caramel-cloud", strawberry: "strawberry-frappe", mango: "tropical-escape", berry: "berry-dream", mocha: "midnight-mocha" };
const LABEL: Record<string, string> = {
  leaf: "Leaves", powder: "Powder", milk: "Milk", ice: "Ice", bean: "Coffee beans", caramelCube: "Caramel", cream: "Cream",
  ribbon: "Syrup ribbon", strawberry: "Strawberry", mango: "Mango", passion: "Passion fruit", tropicalLeaf: "Tropical leaf",
  droplet: "Juice", blueberry: "Blueberry", lavender: "Lavender", petal: "Petals", chocolate: "Chocolate", cocoa: "Cocoa",
};

export function Story() {
  return (
    <section id="story" className="bg-[#1D6B45] text-[#EAF4EC] px-4 md:px-10 py-20 md:py-28">
      <div className="max-w-[1240px] mx-auto grid md:grid-cols-[1.1fr_1fr] gap-10 items-center">
        <h2 className="font-display text-5xl md:text-7xl uppercase leading-[0.95] [text-wrap:balance]">One counter. Six little worlds.</h2>
        <div className="text-[17px] leading-relaxed space-y-4 text-[#D4E9DA]">
          <p>SIP THEORY started with a simple idea: a drink should change the room you are standing in. Every recipe on the menu begins as a colour, a texture and a mood, and only then becomes a cup.</p>
          <p>We keep the list of ingredients short, we make our syrups and creams in small batches, and we build every drink to order the way you like it: your milk, your ice, your sweetness.</p>
          <p className="text-sm text-[#A9CDB4]">SIP THEORY is a fictional brand created for this demo site.</p>
        </div>
      </div>
    </section>
  );
}

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "bad" | "ok">("idle");
  return (
    <section className="bg-[#FAF6EE] text-[#1E1A16] px-4 md:px-10 py-20">
      <div className="max-w-[1240px] mx-auto grid md:grid-cols-2 gap-8 items-center">
        <div>
          <h2 className="font-display text-5xl uppercase leading-[0.95]">New worlds, first.</h2>
          <p className="mt-3 text-[17px] text-[#5A524A] max-w-md">Seasonal flavours and menu drops, about once a month.</p>
        </div>
        <form noValidate onSubmit={(e) => { e.preventDefault(); setState(/^\S+@\S+\.\S+$/.test(email) ? "ok" : "bad"); }} className="flex flex-col sm:flex-row gap-3">
          <label htmlFor="nl-email" className="sr-only">Email address</label>
          <input id="nl-email" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setState("idle"); }} placeholder="you@example.com" aria-invalid={state === "bad"} aria-describedby="nl-msg"
            className="h-14 flex-1 rounded-full border border-[#1E1A16]/25 bg-white px-6 text-base outline-none focus:border-[#1E1A16] focus:ring-2 focus:ring-[#1D6B45]" />
          <button className="h-14 px-8 rounded-full bg-[#1E1A16] text-white font-extrabold hover:opacity-90">Subscribe</button>
          <p id="nl-msg" className="sm:basis-full text-sm font-semibold min-h-5" aria-live="polite" style={{ color: state === "bad" ? "#B72C50" : "#1D6B45" }}>
            {state === "bad" ? "Please enter a valid email address." : state === "ok" ? "Thanks! (Demo only: no email was stored or sent.)" : ""}
          </p>
        </form>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="bg-[#14110F] text-[#BFB4A6] px-4 md:px-10 pt-16 pb-10">
      <div className="max-w-[1240px] mx-auto">
        <p className="font-display text-[clamp(56px,14vw,200px)] leading-[0.85] text-[#F3ECE2]">SIP THEORY</p>
        <div className="mt-10 grid sm:grid-cols-3 gap-8 text-sm">
          <div><p className="font-bold text-[#F3ECE2]">Explore</p><ul className="mt-2 space-y-1"><li><a className="hover:underline" href="#flavours">Flavours</a></li><li><a className="hover:underline" href="#menu">Menu</a></li><li><a className="hover:underline" href="#ingredients">Ingredients</a></li><li><a className="hover:underline" href="#story">Story</a></li></ul></div>
          <div><p className="font-bold text-[#F3ECE2]">Visit</p><p className="mt-2">Demo location · Open daily 8:00–22:00</p></div>
          <div><p className="font-bold text-[#F3ECE2]">About this site</p><p className="mt-2">A design demo. Prices, ordering and checkout are simulated; no payments or orders are processed.</p></div>
        </div>
        <p className="mt-10 text-xs">© {new Date().getFullYear()} SIP THEORY (fictional). Every sip, a different world.</p>
      </div>
    </footer>
  );
}
