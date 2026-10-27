"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { ingredients } from "@/data/site";
import { sound } from "@/lib/sound";
import Wave from "./Wave";

// Pinned row of ingredient cards that slides sideways as you scroll down.
// The page is RTL, so the row overflows to the left and travels right (+x).
export default function Ingredients() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const track = q(".ingr__track")[0] as HTMLElement;
      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
      let lastCard = -1;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: q(".ingr__pin")[0],
          start: "top top",
          end: () => `+=${distance() + window.innerHeight * 0.4}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const i = Math.round(self.progress * (ingredients.length - 1));
            if (i !== lastCard) {
              if (lastCard !== -1) sound.pop(0.9 + i * 0.08);
              lastCard = i;
            }
          },
        },
      });
      tl.to(track, { x: distance, ease: "none" }, 0).to(q(".ingr__bar i"), { scaleX: 1, ease: "none" }, 0);

      // Each picture spins gently as its card crosses the screen.
      q(".icard__img").forEach((img, i) => {
        gsap.fromTo(img, { rotate: i % 2 ? 14 : -14, y: 30 }, { rotate: i % 2 ? -8 : 8, y: -20, ease: "none", scrollTrigger: { trigger: q(".ingr__pin")[0], start: "top top", end: () => `+=${distance()}`, scrub: true } });
      });

      gsap.from(q(".ingr__head > *"), {
        y: 40,
        autoAlpha: 0,
        stagger: 0.12,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: { trigger: root.current, start: "top 70%" },
      });
    },
    { scope: root },
  );

  return (
    <section className="ingr" id="ingredients" ref={root}>
      <Wave color="var(--milk)" position="top" />
      <div className="ingr__pin">
        <div className="ingr__head">
          <div>
            <span className="kicker">المكونات</span>
            <h2 className="display">شو في جوّا العلبة؟</h2>
          </div>
          <p>ما في أسرار… بس مكونات طازة، ومقادير مضبوطة، وكتير صبر. تعرّف على كل طبقة.</p>
        </div>
        <div className="ingr__track">
          {ingredients.map((c) => (
            <article className="icard" key={c.n} onMouseEnter={() => sound.tick()}>
              <span className="icard__n">{c.n}</span>
              <img className="icard__img" src={c.img} alt={c.title} loading="lazy" />
              <h3 className="display">{c.title}</h3>
              <p>{c.text}</p>
            </article>
          ))}
        </div>
        <div className="ingr__bar" aria-hidden>
          <i />
        </div>
      </div>
    </section>
  );
}
