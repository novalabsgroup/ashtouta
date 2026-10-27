"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { story } from "@/data/site";

const ar = new Intl.NumberFormat("ar-SY");

export default function Story() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);

      // Words rise in one by one — split on spaces so Arabic letters stay joined.
      gsap.from(q(".story__title .w"), {
        yPercent: 100,
        autoAlpha: 0,
        rotate: 4,
        duration: 1,
        ease: "expo.out",
        stagger: 0.06,
        scrollTrigger: { trigger: q(".story__title")[0], start: "top 80%" },
      });
      gsap.from(q(".story__text p, .story .kicker"), {
        y: 30,
        autoAlpha: 0,
        duration: 1,
        ease: "power3.out",
        stagger: 0.12,
        scrollTrigger: { trigger: q(".story__text")[0], start: "top 75%" },
      });

      // Photo opens like a window, then drifts slower than the page.
      gsap.to(q(".story__media"), {
        clipPath: "inset(0% 0% 0% 0% round 28px)",
        ease: "none",
        scrollTrigger: { trigger: q(".story__media")[0], start: "top 90%", end: "top 30%", scrub: true },
      });
      gsap.fromTo(
        q(".story__media img"),
        { yPercent: -8, scale: 1.15 },
        { yPercent: 8, scale: 1, ease: "none", scrollTrigger: { trigger: q(".story__media")[0], start: "top bottom", end: "bottom top", scrub: true } },
      );

      // Count-up stats.
      q(".stat b").forEach((el) => {
        const target = Number((el as HTMLElement).dataset.value);
        const suffix = (el as HTMLElement).dataset.suffix ?? "";
        const o = { v: 0 };
        gsap.to(o, {
          v: target,
          duration: 2,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%" },
          onUpdate: () => (el.textContent = ar.format(Math.round(o.v)) + suffix),
        });
      });
      gsap.from(q(".stat"), {
        y: 40,
        autoAlpha: 0,
        duration: 1,
        ease: "power3.out",
        stagger: 0.1,
        scrollTrigger: { trigger: q(".stats")[0], start: "top 85%" },
      });
    },
    { scope: root },
  );

  return (
    <section className="section story" id="story" ref={root}>
      <div className="story__grid">
        <div className="story__text">
          <span className="kicker">{story.kicker}</span>
          <h2 className="story__title display">
            {story.title.split(" ").map((w, i) => (
              <span key={i} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top", paddingBottom: "0.08em" }}>
                <span className="w">{w}</span>
                &nbsp;
              </span>
            ))}
          </h2>
          {story.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>

        <div className="story__mediaWrap">
          <div className="story__media">
            <img src="/photos/milk-pour.webp" alt="حليب طازة عم ينسكب على كيكة أشطوطة" loading="lazy" />
          </div>
          <div className="story__sticker" aria-hidden>
            <svg viewBox="0 0 150 150">
              <defs>
                <path id="circ" d="M75 75m-56 0a56 56 0 1 1 112 0a56 56 0 1 1 -112 0" />
              </defs>
              <text>
                <textPath href="#circ">طازة كل يوم • معمولة بحب • أشطوطة •</textPath>
              </text>
              <circle cx="66" cy="78" r="9" fill="#242e8c" />
              <circle cx="84" cy="68" r="6" fill="#242e8c" />
              <circle cx="84" cy="86" r="6" fill="#242e8c" />
            </svg>
          </div>
        </div>
      </div>

      <div className="stats">
        {story.stats.map((s) => (
          <div className="stat" key={s.label}>
            <b data-value={s.value} data-suffix={s.suffix}>
              {ar.format(0)}
              {s.suffix}
            </b>
            <span>{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
