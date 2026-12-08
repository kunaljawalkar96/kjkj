"use client";
import { useCallback, useEffect, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Worlds from "@/components/Worlds";
import { StoreProvider } from "@/lib/store";
import Hero from "@/components/Hero";
import Intro from "@/components/Intro";
import { Bag, Customizer, Menu, Nav } from "@/components/Shop";
import { Editorial, Footer, Newsletter, Story } from "@/components/Sections";

export default function Page() {
  const [introDone, setIntroDone] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const onDone = useCallback(() => { setIntroDone(true); setShowIntro(false); }, []);

  // Smooth vertical scrolling (skipped for reduced motion and touch devices keep native feel).
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true, anchors: true });
    lenis.on("scroll", ScrollTrigger.update); // keep pinned sections in step with smooth scrolling
    let id = 0;
    const raf = (t: number) => { lenis.raf(t); id = requestAnimationFrame(raf); };
    id = requestAnimationFrame(raf);
    return () => { cancelAnimationFrame(id); lenis.destroy(); };
  }, []);

  return (
    <StoreProvider>
      {showIntro && <Intro onDone={onDone} />}
      <Nav />
      <main>
        <Hero introDone={introDone} />
        <Worlds />
        <Menu />
        <Editorial />
        <Story />
        <Newsletter />
      </main>
      <Footer />
      <Customizer />
      <Bag />
    </StoreProvider>
  );
}
