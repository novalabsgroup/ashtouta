"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { useLenis } from "./Providers";

// Everything the first screen needs, so the exploding box never pops in half-loaded.
const PRELOAD = [
  "/brand/logo-white.png",
  "/layers/box-full.webp",
  "/menu/pistachio.webp",
  "/menu/chocolate.webp",
  "/layers/box-empty.webp",
  "/layers/box-front.webp",
  "/layers/cake.webp",
  "/layers/sponge.webp",
  "/layers/cream.webp",
  "/layers/choco-sauce.webp",
  "/layers/pistachio-sauce.webp",
  "/layers/pistachio-crush.webp",
  "/layers/pistachio-whole.webp",
  "/layers/crumbs.webp",
  "/layers/biscuit.webp",
  "/layers/milk-splash.webp",
];

export const READY_EVENT = "ashtota:ready";

const digits = new Intl.NumberFormat("ar-SY");

export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLDivElement>(null);
  const [pct, setPct] = useState(0);
  const [gone, setGone] = useState(false);
  const lenis = useLenis();

  useEffect(() => {
    window.scrollTo(0, 0);
    lenis.current?.stop();
    const shown = { v: 0 };
    let loaded = 0;
    const target = { v: 0 };

    const tween = () => {
      // Ease the visible counter toward the real progress so it always feels smooth.
      shown.v += (target.v - shown.v) * 0.12;
      setPct(Math.min(100, Math.round(shown.v)));
      if (fill.current) fill.current.style.clipPath = `inset(${100 - shown.v}% 0 0 0)`;
    };
    gsap.ticker.add(tween);

    const minTime = new Promise((r) => setTimeout(r, 1400));
    const loads = PRELOAD.map(
      (src) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.onload = img.onerror = () => {
            loaded++;
            target.v = (loaded / PRELOAD.length) * 100;
            resolve();
          };
          img.src = src;
        }),
    );

    let cancelled = false;
    Promise.all([minTime, ...loads]).then(() => {
      target.v = 100;
      setTimeout(() => {
        if (cancelled) return;
        gsap.ticker.remove(tween);
        setPct(100);
        if (fill.current) fill.current.style.clipPath = "inset(0% 0 0 0)";
        const tl = gsap.timeline({
          onComplete: () => {
            setGone(true);
            lenis.current?.start();
          },
        });
        tl.to(".preloader__inner", { y: -40, opacity: 0, duration: 0.6, ease: "power3.in" })
          .call(() => window.dispatchEvent(new Event(READY_EVENT)), [], "-=0.05")
          .to(root.current, { yPercent: -115, duration: 1.1, ease: "expo.inOut" }, "-=0.1");
      }, 350);
    });

    return () => {
      cancelled = true;
      gsap.ticker.remove(tween);
    };
  }, [lenis]);

  if (gone) return null;

  return (
    <div className="preloader" ref={root} aria-live="polite">
      <div className="preloader__inner">
        <div className="preloader__logo">
          <img className="base" src="/brand/logo-white.png" alt="" />
          <div className="fill" ref={fill}>
            <img src="/brand/logo-white.png" alt="أشطوطة" />
          </div>
        </div>
        <div className="preloader__count">{digits.format(pct)}٪</div>
        <div className="preloader__line">عم نحضّرلك الطيبة…</div>
      </div>
      <svg className="preloader__wave" viewBox="0 0 1440 140" preserveAspectRatio="none" aria-hidden>
        <path fill="currentColor" d="M0 0h1440v62c-60 22-110 56-190 50-92-8-108-74-196-80-80-5-110 56-196 60-74 3-104-40-170-44-70-4-106 50-178 56-86 7-120-62-214-64-86-2-118 48-190 46C56 84 28 70 0 58z" />
      </svg>
    </div>
  );
}
