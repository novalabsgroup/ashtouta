"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { marquee } from "@/data/site";
import { Dot } from "./Icons";

const SPEED = 90; // px per second at rest
const COPIES = 4; // enough copies that one group's width always covers wide screens

// Endless ribbon of phrases. It drifts on its own and speeds up (or reverses) with scroll velocity.
function Row({ reverse = false, alt = false }: { reverse?: boolean; alt?: boolean }) {
  const track = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const el = track.current!;
    const group = el.children[0] as HTMLElement;
    let x = 0;
    let boost = 0;
    const dir = reverse ? 1 : -1;
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => {
        boost = gsap.utils.clamp(-6, 6, self.getVelocity() / 600);
      },
    });
    const tick = (_t: number, deltaMs: number) => {
      const w = group.offsetWidth;
      if (!w) return;
      boost *= 0.92;
      // Frame-rate independent: the same speed on 60 Hz and 120 Hz screens.
      x += dir * SPEED * (1 + boost) * (Math.min(deltaMs, 50) / 1000);
      // Keep x inside (-w, 0] so the track (left-aligned) always covers the viewport.
      x = ((x % w) - w) % w;
      gsap.set(el, { x });
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      st.kill();
    };
  });

  return (
    <div className={`marquee ${alt ? "marquee--alt" : ""}`} aria-hidden={alt}>
      <div className="marquee__track" ref={track}>
        {Array.from({ length: COPIES }, (_, g) => (
          <div className="marquee__group" key={g} aria-hidden={g > 0}>
            {marquee.map((m) => (
              <span className="marquee__item" key={m}>
                {m}
                <Dot />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Marquee() {
  return (
    <div className="marquees">
      <div className="marquees__band">
        <Row />
        <Row reverse alt />
      </div>
    </div>
  );
}
