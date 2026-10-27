"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { hero, explodeSteps, heroFlavors, layerLabels } from "@/data/site";
import { formatPrice, menu } from "@/data/menu";
import { sound } from "@/lib/sound";
import { READY_EVENT } from "./Preloader";
import { useScrollTo } from "./Providers";
import { ArrowDown, ArrowLeft } from "./Icons";
import Wave from "./Wave";

/*
  The flavour ring + exploding box.
  Every layer is a transparent cut-out positioned around a single scene anchor. Positions are
  written in "u" — a unit tied to the smaller viewport side (mirrors --u in globals.css) — so
  the whole composition scales as one piece. One scrubbed timeline drives five beats:
    0. three flavour boxes sit on a ring (one in front, two behind) and turn to show each one
    1. the side boxes leave and the last box — the mix — stays centre stage
    2. it swaps for an empty bowl (back + front wall) and the cake rises out of it
    3. the cake splits into its layers, which fly apart and get labelled
    4. everything falls back into the bowl and the full box returns
*/

type Pose = { x: number; y: number; r?: number; s?: number };
type LayerDef = {
  key: string;
  src: string;
  cls: string;
  z: number;
  depth: number;
  out?: Pose; // exploded pose
  floatRot?: string;
};

const BOWL_UP: Pose = { x: 0, y: 6 };
const BOWL_DOWN: Pose = { x: 0, y: 27, s: 0.62 };
const CAKE_IN: Pose = { x: 0, y: 2 };
const CAKE_UP: Pose = { x: 0, y: -15, r: -3, s: 0.95 };
const MILK_OUT: Pose = { x: 0, y: 15 };

// The ring: front box at angle 0; the others sit 120° apart, smaller, higher and darker.
const RING = { r: 25, lift: 9, back: 0.58 };
const FLAVORS = heroFlavors.map((id) => menu.find((m) => m.id === id)!);
// Steps 0–1 of the ring are their own layers; the last flavour is the "boxFull" layer itself.
const RING_KEYS = ["ring0", "ring1", "boxFull"];

const LAYERS: LayerDef[] = [
  { key: "ring0", src: FLAVORS[0].image, cls: "layer--box", z: 3, depth: 0.6 },
  { key: "ring1", src: FLAVORS[1].image, cls: "layer--box", z: 3, depth: 0.6 },
  { key: "boxBack", src: "/layers/box-empty.webp", cls: "layer--box", z: 1, depth: 0.5 },
  { key: "milk", src: "/layers/milk-splash.webp", cls: "layer--milk", z: 2, depth: 0.7 },
  { key: "cake", src: "/layers/cake.webp", cls: "layer--cake", z: 3, depth: 1 },
  { key: "boxFront", src: "/layers/box-front.webp", cls: "layer--box", z: 4, depth: 0.5 },
  { key: "boxFull", src: "/layers/box-full.webp", cls: "layer--box", z: 5, depth: 0.6 },
  { key: "sponge", src: "/layers/sponge.webp", cls: "layer--sponge", z: 6, depth: 1, out: { x: 0, y: 4, r: -2 } },
  { key: "cream", src: "/layers/cream.webp", cls: "layer--cream", z: 7, depth: 1.2, out: { x: 0, y: -13, r: 3 } },
  { key: "psauce", src: "/layers/pistachio-sauce.webp", cls: "layer--psauce", z: 8, depth: 1.6, out: { x: -28, y: 8, r: 8 }, floatRot: "-3deg" },
  { key: "choco", src: "/layers/choco-sauce.webp", cls: "layer--choco", z: 8, depth: 1.6, out: { x: 27, y: -24, r: -10 }, floatRot: "3deg" },
  { key: "pcrush", src: "/layers/pistachio-crush.webp", cls: "layer--pcrush", z: 9, depth: 2, out: { x: -26, y: -27, r: -6 } },
  { key: "crumbs", src: "/layers/crumbs.webp", cls: "layer--crumbs", z: 9, depth: 2, out: { x: 27, y: 15, r: 10 } },
  { key: "biscuit", src: "/layers/biscuit.webp", cls: "layer--biscuit", z: 9, depth: 2.3, out: { x: -24, y: 27, r: -16 }, floatRot: "-4deg" },
  { key: "whole", src: "/layers/pistachio-whole.webp", cls: "layer--whole", z: 10, depth: 2.6, out: { x: 0, y: -33, r: 18 }, floatRot: "6deg" },
];

const PARTS = ["sponge", "cream", "psauce", "choco", "pcrush", "crumbs", "biscuit", "whole"];

// Where each label is pinned (in u) and which way it reads.
const TAGS: { key: keyof typeof layerLabels; x: number; y: number; flip: boolean }[] = [
  { key: "choco", x: 41, y: -24, flip: false },
  { key: "crumbs", x: 37, y: 15, flip: false },
  { key: "sponge", x: 15, y: 0, flip: false },
  { key: "cream", x: -15, y: -14, flip: true },
  { key: "pistachioSauce", x: -43, y: 8, flip: true },
  { key: "pistachio", x: -37, y: -27, flip: true },
];

const DOTS = [
  { x: 8, y: 22, s: 18 },
  { x: 14, y: 70, s: 10 },
  { x: 88, y: 78, s: 14 },
  { x: 76, y: 12, s: 8 },
  { x: 50, y: 88, s: 6 },
  { x: 94, y: 38, s: 6 },
];

const ar2 = (n: number) => new Intl.NumberFormat("ar-SY", { minimumIntegerDigits: 2 }).format(n);

const isMobile = () => window.innerWidth < 768;
const u = () =>
  isMobile()
    ? Math.min(window.innerWidth * 0.0155, window.innerHeight * 0.0095)
    : Math.min(window.innerWidth * 0.009, window.innerHeight * 0.0105);
// On phones the sideways spread is tightened so nothing leaves the screen.
const sx = () => (isMobile() ? 0.62 : 1);

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const scrollTo = useScrollTo();

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const L = (k: string) => q(`[data-l="${k}"]`)[0] as HTMLElement;
      const X = (p: Pose) => () => p.x * u() * sx();
      const Y = (p: Pose) => () => p.y * u();
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      /* ── Initial poses ── */
      gsap.set(q(".layer"), { xPercent: -50, yPercent: -50, x: 0, y: 0, autoAlpha: 0 });
      gsap.set([L("boxBack"), L("boxFront")], { x: X(BOWL_UP), y: Y(BOWL_UP) });
      gsap.set(L("cake"), { x: X(CAKE_IN), y: Y(CAKE_IN) });
      gsap.set(L("milk"), { y: () => 20 * u(), scale: 0.3 });
      PARTS.forEach((k) => gsap.set(L(k), { x: X(CAKE_UP), y: Y(CAKE_UP), scale: 0.5 }));
      gsap.set(q(".tag__in"), { autoAlpha: 0, x: (i, el) => (el.parentElement.classList.contains("tag--flip") ? 16 : -16) });
      gsap.set(q(".caption"), { autoAlpha: 0, y: 30 });

      /* ── Flavour ring ── */
      const ringEls = RING_KEYS.map(L);
      const ringImgs = ringEls.map((el) => el.querySelector("img")!);
      const ring = { phi: 0 };
      const applyRing = () => {
        const unit = u();
        ringEls.forEach((el, k) => {
          const a = ((ring.phi + k * 120) * Math.PI) / 180;
          const s = Math.sin(a);
          const d = (Math.cos(a) + 1) / 2; // 1 = facing us, 0 = straight behind
          gsap.set(el, {
            // Wider on phones than the explode spread, so the back boxes peek out on both sides.
            x: s * RING.r * unit * (isMobile() ? 0.85 : 1),
            y: (BOWL_UP.y - (k === 2 ? 0.9 : 0) - (1 - d) * RING.lift) * unit,
            scale: (RING.back + (1 - RING.back) * d) * 1.06,
            rotation: -s * 6,
            zIndex: 3 + Math.round(d * 2),
          });
          gsap.set(ringImgs[k], { filter: `brightness(${0.5 + 0.5 * d}) saturate(${0.7 + 0.3 * d})` });
        });
      };
      gsap.set(ringEls, { autoAlpha: 1 });
      applyRing();
      ScrollTrigger.addEventListener("refresh", applyRing);

      // The scene starts beside the copy (desktop) or under it (phone).
      const sceneX = () => (isMobile() ? 0 : -window.innerWidth * 0.23);
      const sceneY = () => (isMobile() ? 25 * u() : 0);
      gsap.set(q(".scene"), { x: sceneX, y: sceneY });

      /* ── Intro, played once the preloader lifts ── */
      gsap.set(q(".scene__intro"), { autoAlpha: 0, y: () => 30 * u(), scale: 0.6, rotation: -14 });
      gsap.set(q(".hero__title .line > span"), { yPercent: 110 });
      gsap.set(q(".hero__copy .kicker, .hero__lead, .hero__ctas, .hero__hint"), { autoAlpha: 0, y: 24 });
      gsap.set(q(".hero__dots span"), { scale: 0 });

      const intro = () => {
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.to(q(".scene__intro"), { autoAlpha: 1, y: 0, scale: 1, rotation: 0, duration: 1.8, ease: "elastic.out(1, 0.75)" })
          .call(() => sound.whoosh(0.7), [], 0)
          .to(q(".hero__copy .kicker"), { autoAlpha: 1, y: 0, duration: 1 }, 0.2)
          .to(q(".hero__title .line > span"), { yPercent: 0, duration: 1.3, stagger: 0.12 }, 0.25)
          .to(q(".hero__lead, .hero__ctas"), { autoAlpha: 1, y: 0, duration: 1, stagger: 0.1 }, 0.6)
          .to(q(".hero__hint"), { autoAlpha: 1, y: 0, duration: 1 }, 1)
          .to(q(".hero__dots span"), { scale: 1, duration: 1.2, stagger: 0.08, ease: "back.out(2)" }, 0.4);
      };
      const onReady = () => intro();
      window.addEventListener(READY_EVENT, onReady, { once: true });

      /* ── Scroll timeline ── */
      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: {
          id: "hero",
          trigger: root.current,
          start: "top top",
          end: () => `+=${window.innerHeight * 6.4}`,
          pin: q(".hero__stage")[0],
          scrub: reduce ? true : 1.1,
          invalidateOnRefresh: true,
          onUpdate: (self) => gsap.set(q(".hero__progress i"), { scaleY: self.progress }),
        },
      });

      const both = [L("boxBack"), L("boxFront")];
      const showCap = (i: number, at: number) =>
        tl.to(q(".caption")[i], { autoAlpha: 1, y: 0, duration: 0.5, ease: "power3.out" }, at);
      const hideCap = (i: number, at: number) =>
        tl.to(q(".caption")[i], { autoAlpha: 0, y: -30, duration: 0.4, ease: "power2.in" }, at);

      // Captions: 0–2 are the flavours, 3–5 the explode steps.
      const STEP = FLAVORS.length;
      // Everything after the ring is shifted by O (the original beats started at 1.5).
      const O = 4.3;

      // Beat 0 — copy leaves, ring glides to centre and turns through the three flavours.
      tl.to(q(".hero__copy"), { autoAlpha: 0, y: -80, duration: 1, ease: "power2.in" }, 0)
        .to(q(".hero__hint"), { autoAlpha: 0, duration: 0.4 }, 0)
        .to(q(".scene"), { x: 0, y: 0, duration: 1.5 }, 0)
        .to(q(".hero__giant"), { xPercent: 12, duration: 10 + O, ease: "none" }, 0)
        .to(q(".hero__dots"), { y: () => -18 * u(), duration: 10 + O, ease: "none" }, 0);
      showCap(0, 1);
      [1, 2].forEach((n) => {
        const at = 1.7 + (n - 1) * 1.7;
        hideCap(n - 1, at - 0.1);
        tl.call(() => sound.whoosh(0.8), [], at)
          .to(ring, { phi: -120 * n, duration: 1.4, ease: "power2.inOut", onUpdate: applyRing }, at)
          .call(() => sound.pop(1 + n * 0.15), [], at + 1.2);
        showCap(n, at + 1.2);
      });

      // Beat 1 — the side boxes bow out; the mix stays in front.
      tl.to([L("ring0"), L("ring1")], { autoAlpha: 0, scale: 0.3, y: () => -6 * u(), duration: 0.6, ease: "power3.in", stagger: 0.08 }, 5.2);
      hideCap(2, 5.3);
      showCap(STEP, 5.6);

      // Beat 2 — swap to the open bowl, cake rises, milk splashes up behind it.
      tl.call(() => sound.whoosh(), [], 1.5 + O)
        .to(L("boxFull"), { autoAlpha: 0, duration: 0.15, ease: "none" }, 1.55 + O)
        .to([...both, L("cake")], { autoAlpha: 1, duration: 0.15, ease: "none" }, 1.5 + O)
        .set(both, { scale: 1.06 }, 1.5 + O)
        .to(L("cake"), { x: X(CAKE_UP), y: Y(CAKE_UP), rotation: CAKE_UP.r, scale: CAKE_UP.s, duration: 1.6, ease: "power3.out" }, 1.7 + O)
        .to(both, { x: X(BOWL_DOWN), y: Y(BOWL_DOWN), scale: BOWL_DOWN.s, duration: 1.6, ease: "power3.inOut" }, 1.7 + O)
        .to(L("milk"), { autoAlpha: 1, x: X(MILK_OUT), y: Y(MILK_OUT), scale: 1, duration: 1.5, ease: "power3.out" }, 2 + O)
        .call(() => sound.drip(), [], 2.2 + O);
      hideCap(STEP, 3.1 + O);
      showCap(STEP + 1, 3.5 + O);

      // Beat 3 — the cake splits into its layers.
      tl.addLabel("split", 3.3 + O)
        .call(() => sound.whoosh(1.2), [], 3.3 + O)
        .to(L("cake"), { autoAlpha: 0, scale: 1.05, duration: 0.25, ease: "none" }, 3.35 + O);
      PARTS.forEach((k, i) => {
        const def = LAYERS.find((l) => l.key === k)!;
        const at = 3.3 + O + i * 0.09;
        tl.to(L(k), { autoAlpha: 1, duration: 0.2, ease: "none" }, at).to(
          L(k),
          { x: X(def.out!), y: Y(def.out!), rotation: def.out!.r ?? 0, scale: def.out!.s ?? 1, duration: 1.5, ease: "expo.out" },
          at,
        );
        if (i % 2 === 0) tl.call(() => sound.pop(0.8 + i * 0.12), [], at + 0.1);
      });
      tl.call(() => sound.crunch(), [], 3.8 + O);
      tl.to(q(".tag__in"), { autoAlpha: 1, x: 0, duration: 0.5, stagger: 0.12, ease: "power2.out" }, 4.4 + O);

      // Hold — a slow drift so the exploded view still feels alive while reading.
      PARTS.forEach((k) => {
        const def = LAYERS.find((l) => l.key === k)!;
        tl.to(L(k), { y: () => (def.out!.y + (def.out!.y < 0 ? -2 : 2)) * u(), rotation: (def.out!.r ?? 0) * 1.4, duration: 2, ease: "none" }, 5.2 + O);
      });

      // Beat 4 — everything falls back into the box.
      hideCap(STEP + 1, 6.9 + O);
      tl.to(q(".tag__in"), { autoAlpha: 0, duration: 0.3, stagger: 0.04 }, 7 + O)
        .call(() => sound.whoosh(0.9), [], 7.1 + O);
      PARTS.slice()
        .reverse()
        .forEach((k, i) => {
          tl.to(L(k), { x: 0, y: () => 2 * u(), scale: 0.25, rotation: 0, autoAlpha: 0, duration: 1, ease: "power3.in" }, 7.1 + O + i * 0.06);
        });
      tl.to(L("milk"), { scale: 0.2, y: () => 12 * u(), autoAlpha: 0, duration: 0.9, ease: "power3.in" }, 7.3 + O)
        .to(both, { x: X(BOWL_UP), y: Y(BOWL_UP), scale: 1.06, duration: 1.2, ease: "power3.inOut" }, 7.2 + O)
        .to(both, { autoAlpha: 0, duration: 0.15, ease: "none" }, 8.45 + O)
        .fromTo(L("boxFull"), { scale: 0.92 }, { autoAlpha: 1, scale: 1.08, duration: 0.6, ease: "back.out(3)", immediateRender: false }, 8.4 + O)
        .call(() => sound.pop(0.7), [], 8.45 + O);
      showCap(STEP + 2, 8.6 + O);
      tl.to(L("boxFull"), { rotation: -6, y: () => 3 * u(), duration: 1.4, ease: "power1.inOut" }, 8.6 + O);
      tl.to({}, { duration: 0.6 }, 10 + O);

      /* ── Pointer parallax ── */
      const movers = q(".depth").map((el) => {
        const d = Number((el as HTMLElement).dataset.depth);
        return {
          d,
          x: gsap.quickTo(el, "x", { duration: 1.2, ease: "power3.out" }),
          y: gsap.quickTo(el, "y", { duration: 1.2, ease: "power3.out" }),
        };
      });
      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        movers.forEach((m) => {
          m.x(nx * m.d * u() * 2.2);
          m.y(ny * m.d * u() * 2.2);
        });
      };
      window.addEventListener("pointermove", onMove);

      return () => {
        ScrollTrigger.removeEventListener("refresh", applyRing);
        window.removeEventListener(READY_EVENT, onReady);
        window.removeEventListener("pointermove", onMove);
      };
    },
    { scope: root },
  );

  return (
    <section className="hero" id="top" ref={root} aria-label="أشطوطة">
      <div className="hero__stage">
        <div className="hero__giant" aria-hidden>
          أشطوطة
        </div>
        <div className="hero__dots" aria-hidden>
          {DOTS.map((d, i) => (
            <span key={i} style={{ left: `${d.x}%`, top: `${d.y}%`, width: d.s, height: d.s }} />
          ))}
        </div>

        <div className="hero__copy">
          <span className="kicker">{hero.eyebrow}</span>
          <h1 className="hero__title display">
            {hero.titleLines.map((line) => (
              <span className="line" key={line}>
                <span>{line}</span>
              </span>
            ))}
          </h1>
          <p className="hero__lead">{hero.lead}</p>
          <div className="hero__ctas">
            <button className="btn" data-magnetic onClick={() => scrollTo("#menu")}>
              {hero.primaryCta}
              <ArrowLeft />
            </button>
            <button className="btn btn--ghost" data-magnetic onClick={() => scrollTo(ScrollTrigger.getById("hero")?.labelToScroll("split") ?? window.innerHeight * 4)}>
              {hero.secondaryCta}
              <ArrowDown />
            </button>
          </div>
        </div>

        <div className="scene" aria-hidden>
          <div className="scene__intro">
            {LAYERS.map((l) => (
              <div key={l.key} className={`layer ${l.cls}`} data-l={l.key} style={{ zIndex: l.z }}>
                <div className="depth" data-depth={l.depth}>
                  <div
                    className={PARTS.includes(l.key) || RING_KEYS.includes(l.key) ? "float" : undefined}
                    style={{ animationDelay: `${-l.depth * 1.7}s`, ["--float-rot" as string]: l.floatRot }}
                  >
                    <img src={l.src} alt="" draggable={false} />
                  </div>
                </div>
              </div>
            ))}
            {TAGS.map((t) => (
              <div
                key={t.key}
                className={`tag ${t.flip ? "tag--flip" : ""}`}
                style={{
                  transform: `translate(calc(var(--u) * ${t.x}), calc(var(--u) * ${t.y})) translate(${t.flip ? "-100%" : "0"}, -50%)`,
                }}
              >
                <div className="tag__in">
                  <span className="tag__dot" />
                  <span className="tag__line" />
                  <span className="tag__body">
                  <b>{layerLabels[t.key].title}</b>
                  <small>{layerLabels[t.key].text}</small>
                </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="captions">
          {FLAVORS.map((f, i) => (
            <div className="caption caption--flavor" key={f.id}>
              <span className="caption__n">النكهة {ar2(i + 1)} / {ar2(FLAVORS.length)}</span>
              <h2 className="display">{f.name}</h2>
              <p>{f.tagline}</p>
              <span className="caption__price">يبدأ من {formatPrice(f.price)}</span>
            </div>
          ))}
          {explodeSteps.map((s) => (
            <div className="caption" key={s.kicker}>
              <span className="caption__n">{s.kicker} / ٠٣</span>
              <h2 className="display">{s.title}</h2>
              <p>{s.text}</p>
            </div>
          ))}
        </div>

        <div className="hero__hint">
          <span className="mouse" />
          مرّر لتكتشف النكهات
        </div>
        <div className="hero__progress" aria-hidden>
          <i />
        </div>
        <Wave color="var(--lime)" />
      </div>
    </section>
  );
}

// Keeps ScrollTrigger measurements right after fonts settle (Arabic fonts change line heights).
if (typeof window !== "undefined") {
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}
