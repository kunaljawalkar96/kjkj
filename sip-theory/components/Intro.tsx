"use client";
// Short, skippable logo reveal. Skipped automatically for reduced-motion users.
import { useEffect, useRef } from "react";
import gsap from "gsap";

export default function Intro({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const done = useRef(false);

  useEffect(() => {
    const finish = () => {
      if (done.current) return;
      done.current = true;
      gsap.to(root.current, { autoAlpha: 0, duration: 0.45, ease: "power2.out", onComplete: onDone });
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { done.current = true; gsap.set(root.current, { autoAlpha: 0 }); onDone(); return; }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ onComplete: finish });
      tl.from("[data-mark]", { scale: 0, rotation: -120, duration: 0.7, ease: "back.out(1.8)" })
        .from("[data-letter]", { yPercent: 110, duration: 0.6, stagger: 0.04, ease: "power4.out" }, "-=0.25")
        .from("[data-tag]", { opacity: 0, y: 10, duration: 0.4 }, "-=0.2")
        .to({}, { duration: 0.5 });
    }, root);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" || e.key === "Enter" || e.key === " ") finish(); };
    window.addEventListener("keydown", onKey);
    (root.current as HTMLDivElement & { skip?: () => void }).skip = finish;
    return () => { ctx.revert(); window.removeEventListener("keydown", onKey); };
  }, [onDone]);

  return (
    <div ref={root} className="fixed inset-0 z-[100] grid place-items-center bg-[#16231A] text-[#E3EBCB]" role="dialog" aria-label="SIP THEORY intro">
      <div className="text-center">
        <svg data-mark viewBox="-40 -40 80 80" className="mx-auto h-20 w-20" aria-hidden="true">
          <circle r="36" fill="#1D6B45" /><circle r="30" fill="none" stroke="#EAF4EC" strokeWidth="1.6" />
          <path d="M-9 8 C-16 -6 -2 -16 9 -12 C2 -8 -2 -2 -1 8 Z" fill="#EAF4EC" />
          <path d="M-1 8 C2 -2 8 -6 14 -6 C12 4 6 9 -1 8 Z" fill="#EAF4EC" opacity="0.75" />
        </svg>
        <div className="mt-5 overflow-hidden font-display text-6xl md:text-8xl leading-none" aria-label="SIP THEORY">
          {"SIP THEORY".split("").map((c, i) => <span key={i} data-letter className="inline-block" aria-hidden="true">{c === " " ? " " : c}</span>)}
        </div>
        <p data-tag className="mt-4 text-lg font-semibold">Every sip, a different world.</p>
      </div>
      <button onClick={() => (root.current as HTMLDivElement & { skip?: () => void })?.skip?.()} className="absolute bottom-8 right-8 h-11 px-5 rounded-full border border-current/40 border-[#E3EBCB]/40 font-bold hover:bg-white/10">
        Skip intro
      </button>
    </div>
  );
}
