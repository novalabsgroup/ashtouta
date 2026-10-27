"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { sound } from "@/lib/sound";
import { useSoundEnabled } from "./Nav";
import { SpeakerOn } from "./Icons";

/** Custom cursor (mouse only) + magnetic pull on elements marked data-magnetic. */
export function Cursor() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const el = root.current!;
    const dot = el.querySelector(".cursor__dot")!;
    const ring = el.querySelector(".cursor__ring")!;
    const dx = gsap.quickTo(dot, "x", { duration: 0.15, ease: "power3.out" });
    const dy = gsap.quickTo(dot, "y", { duration: 0.15, ease: "power3.out" });
    const rx = gsap.quickTo(ring, "x", { duration: 0.5, ease: "power3.out" });
    const ry = gsap.quickTo(ring, "y", { duration: 0.5, ease: "power3.out" });

    const move = (e: PointerEvent) => {
      el.classList.add("is-active");
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
      const hover = (e.target as Element).closest?.("a, button, [role=button], .mcard, .icard");
      el.classList.toggle("is-hover", !!hover);
    };
    window.addEventListener("pointermove", move);

    // Magnetic buttons lean toward the pointer, then spring back.
    const magnets = Array.from(document.querySelectorAll<HTMLElement>("[data-magnetic]"));
    const cleanups = magnets.map((m) => {
      const mx = gsap.quickTo(m, "x", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
      const my = gsap.quickTo(m, "y", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
      const onMove = (e: PointerEvent) => {
        const r = m.getBoundingClientRect();
        mx((e.clientX - (r.left + r.width / 2)) * 0.3);
        my((e.clientY - (r.top + r.height / 2)) * 0.4);
      };
      const onEnter = () => sound.tick();
      const onLeave = () => (mx(0), my(0));
      m.addEventListener("pointermove", onMove);
      m.addEventListener("pointerenter", onEnter);
      m.addEventListener("pointerleave", onLeave);
      return () => {
        m.removeEventListener("pointermove", onMove);
        m.removeEventListener("pointerenter", onEnter);
        m.removeEventListener("pointerleave", onLeave);
      };
    });

    return () => {
      window.removeEventListener("pointermove", move);
      cleanups.forEach((c) => c());
    };
  }, []);

  return (
    <div className="cursor" ref={root} aria-hidden>
      <div className="cursor__ring" />
      <div className="cursor__dot" />
    </div>
  );
}

/** Invites the visitor to turn sound on once the intro is done. Browsers need a click first. */
export function SoundPrompt() {
  const [show, setShow] = useState(false);
  // localStorage only exists in the browser, so read it after mount to keep server and client HTML identical.
  const [returning, setReturning] = useState(false);
  const on = useSoundEnabled();

  useEffect(() => {
    setReturning(sound.remembered);
    const t = setTimeout(() => setShow(true), 4200);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (on) setShow(false);
  }, [on]);

  useEffect(() => {
    if (!show) return;
    const t = setTimeout(() => setShow(false), 9000);
    return () => clearTimeout(t);
  }, [show]);

  return (
    <div className={`toast ${show ? "is-on" : ""}`} role="status" style={{ bottom: 24 }}>
      <SpeakerOn width={22} height={22} style={{ color: "var(--lime)", flex: "none" }} />
      <span>{returning ? "رجعت! بدك نرجّع الصوت؟" : "التجربة أطيب مع الصوت"}</span>
      <button className="btn" onClick={() => sound.setEnabled(true)}>
        <SpeakerOn width={18} height={18} />
        شغّل الصوت
      </button>
      <button className="icon-btn" style={{ width: 38, height: 38 }} onClick={() => setShow(false)} aria-label="لا شكراً">
        ✕
      </button>
    </div>
  );
}
