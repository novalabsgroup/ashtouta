"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap, Flip, useGSAP } from "@/lib/gsap";
import { categories, formatPrice, menu, priceFor, sizes, type Category, type MenuItem } from "@/data/menu";
import { sound } from "@/lib/sound";
import { useCart, useLenis } from "./Providers";
import { Close, Plus } from "./Icons";
import Wave from "./Wave";

const ar = new Intl.NumberFormat("ar-SY");

/* ───────── Card with pointer tilt ───────── */

function Card({ item, onOpen }: { item: MenuItem; onOpen: () => void }) {
  const ref = useRef<HTMLElement>(null);
  const { add } = useCart();

  useGSAP(() => {
    const el = ref.current!;
    const img = el.querySelector(".mcard__visual") as HTMLElement;
    const rx = gsap.quickTo(img, "rotationX", { duration: 0.8, ease: "power3.out" });
    const ry = gsap.quickTo(img, "rotationY", { duration: 0.8, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 16);
      rx(-((e.clientY - r.top) / r.height - 0.5) * 12);
    };
    const leave = () => (rx(0), ry(0));
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  });

  return (
    <article
      ref={ref}
      className="mcard"
      data-flip-id={item.id}
      style={{ ["--accent" as string]: item.accent }}
      onClick={onOpen}
      onMouseEnter={() => sound.tick()}
      tabIndex={0}
      role="button"
      aria-label={`${item.name} — ${formatPrice(item.price)}`}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onOpen())}
    >
      {item.badge && <span className="mcard__badge">{item.badge}</span>}
      <div className="mcard__visual">
        <span className="mcard__blob" />
        <img className="mcard__img" src={item.image} alt={item.name} loading="lazy" />
      </div>
      <div className="mcard__body">
        <h3 className="mcard__name display">{item.name}</h3>
        <p className="mcard__tag">{item.tagline}</p>
        <div className="mcard__foot">
          <div className="price">
            <small>يبدأ من</small>
            {formatPrice(item.price)}
          </div>
          <button
            className="add"
            aria-label={`أضف ${item.name} للسلة`}
            onClick={(e) => {
              e.stopPropagation();
              add(item.id, sizes[0].id);
              flyToCart(e.currentTarget.closest(".mcard")!.querySelector(".mcard__img") as HTMLImageElement);
            }}
          >
            <Plus />
          </button>
        </div>
      </div>
    </article>
  );
}

/** Sends a copy of the product image arcing into the cart button. */
function flyToCart(img: HTMLImageElement | null) {
  const target = document.querySelector(".nav .icon-btn:nth-child(2)");
  if (!img || !target) return;
  const a = img.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const ghost = img.cloneNode() as HTMLImageElement;
  Object.assign(ghost.style, { position: "fixed", left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, zIndex: "160", pointerEvents: "none" });
  document.body.appendChild(ghost);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  gsap
    .timeline({ onComplete: () => ghost.remove() })
    .to(ghost, { x: dx, duration: 0.9, ease: "power1.inOut" }, 0)
    .to(ghost, { y: dy, duration: 0.9, ease: "back.in(1.6)" }, 0)
    .to(ghost, { scale: 0.08, rotate: -40, duration: 0.9, ease: "power2.in" }, 0)
    .to(target, { scale: 1.25, duration: 0.18, yoyo: true, repeat: 1, ease: "power2.out" }, 0.85);
}

/* ───────── Spotlight modal ───────── */

function Spotlight({ item, onClose }: { item: MenuItem; onClose: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const priceRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(sizes[0].id);
  const [qty, setQty] = useState(1);
  const { add } = useCart();
  const lenis = useLenis();
  const shown = useRef({ v: priceFor(item, sizes[0].id) });

  useEffect(() => {
    lenis.current?.stop();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    (root.current?.querySelector(".modal__close") as HTMLElement | null)?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      lenis.current?.start();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap
        .timeline({ defaults: { ease: "expo.out" } })
        .from(q(".modal__backdrop"), { autoAlpha: 0, duration: 0.5 }, 0)
        .from(q(".modal__panel"), { y: 80, scale: 0.94, autoAlpha: 0, duration: 0.9 }, 0)
        .from(q(".modal__visual img"), { scale: 0.4, rotate: -30, y: 60, duration: 1.4, ease: "elastic.out(1, 0.7)" }, 0.1)
        .from(q(".modal__body > *"), { y: 24, autoAlpha: 0, duration: 0.8, stagger: 0.06 }, 0.2);
    },
    { scope: root },
  );

  // Animate the price when the size or quantity changes.
  useLayoutEffect(() => {
    const to = priceFor(item, size) * qty;
    gsap.to(shown.current, {
      v: to,
      duration: 0.6,
      ease: "power3.out",
      onUpdate: () => {
        if (priceRef.current) priceRef.current.textContent = formatPrice(shown.current.v);
      },
    });
  }, [size, qty, item]);

  const close = () => {
    sound.tick();
    const q = gsap.utils.selector(root);
    gsap
      .timeline({ onComplete: onClose })
      .to(q(".modal__panel"), { y: 60, autoAlpha: 0, scale: 0.96, duration: 0.4, ease: "power3.in" }, 0)
      .to(q(".modal__backdrop"), { autoAlpha: 0, duration: 0.4 }, 0.1);
  };

  return (
    <div className="modal" ref={root} role="dialog" aria-modal="true" aria-label={item.name}>
      <div className="modal__backdrop" onClick={close} />
      {/* data-lenis-prevent: Lenis is stopped while the modal is open and would swallow the panel's own scroll. */}
      <div className="modal__panel" data-lenis-prevent style={{ ["--accent" as string]: item.accent }}>
        <button className="modal__close" onClick={close} aria-label="إغلاق">
          <Close width={20} height={20} />
        </button>
        <div className="modal__visual">
          <span className="modal__ring" />
          <img src={item.image} alt={item.name} />
        </div>
        <div className="modal__body">
          {item.badge && <span className="kicker" style={{ color: "var(--navy)" }}>{item.badge}</span>}
          <h3 className="modal__name display">{item.name}</h3>
          <p className="modal__desc">{item.description}</p>
          <div>
            <div className="label">الطبقات</div>
            <div className="layers-list">
              {item.layers.map((l) => (
                <span key={l}>{l}</span>
              ))}
            </div>
          </div>
          <div>
            <div className="label">الحجم</div>
            <div className="sizes" role="radiogroup" aria-label="الحجم">
              {sizes.map((s) => (
                <button
                  key={s.id}
                  role="radio"
                  aria-checked={size === s.id}
                  className={`size ${size === s.id ? "is-active" : ""}`}
                  onClick={() => (sound.pop(1 + sizes.indexOf(s) * 0.15), setSize(s.id))}
                >
                  <b>{s.label}</b>
                  <small>{s.note}</small>
                </button>
              ))}
            </div>
          </div>
          <div className="modal__buy">
            <div>
              <div className="label" style={{ marginBottom: 4 }}>المجموع</div>
              <div className="modal__price" ref={priceRef}>
                {formatPrice(priceFor(item, size) * qty)}
              </div>
            </div>
            <div className="qty" aria-label="الكمية">
              <button onClick={() => (sound.tick(), setQty((q) => Math.min(20, q + 1)))} aria-label="زيادة">
                +
              </button>
              <span>{ar.format(qty)}</span>
              <button onClick={() => (sound.tick(), setQty((q) => Math.max(1, q - 1)))} aria-label="إنقاص">
                −
              </button>
            </div>
            <button
              className="btn btn--navy"
              style={{ flex: "1 1 100%", justifyContent: "center" }}
              onClick={() => {
                add(item.id, size, qty);
                flyToCart(root.current!.querySelector(".modal__visual img"));
                close();
              }}
            >
              أضف للسلة
              <Plus />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────── Section ───────── */

export default function Menu() {
  const root = useRef<HTMLElement>(null);
  const [cat, setCat] = useState<Category>("all");
  const [open, setOpen] = useState<MenuItem | null>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const gridHeight = useRef(0);

  const items = cat === "all" ? menu : menu.filter((m) => m.category === cat);

  const pick = (c: Category) => {
    if (c === cat) return;
    sound.pop(1.1);
    flipState.current = Flip.getState(root.current!.querySelectorAll(".mcard"));
    gridHeight.current = (root.current!.querySelector(".menu__grid") as HTMLElement).offsetHeight;
    setCat(c);
  };

  // Smoothly re-flow the grid after filtering: cards slide to new spots, new ones pop in.
  useLayoutEffect(() => {
    const state = flipState.current;
    if (!state) return;
    flipState.current = null;
    // Cards go absolute while they move, so hold the grid's height and ease it to the new one;
    // otherwise the sections below jump up for the length of the animation.
    const grid = root.current!.querySelector(".menu__grid") as HTMLElement;
    gsap.fromTo(grid, { height: gridHeight.current }, { height: grid.offsetHeight, duration: 0.7, ease: "power3.inOut", clearProps: "height" });
    Flip.from(state, {
      targets: root.current!.querySelectorAll(".mcard"),
      duration: 0.7,
      ease: "power3.inOut",
      absolute: true,
      scale: true,
      onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, scale: 0.85, y: 40 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.7, ease: "back.out(1.6)" }),
      onLeave: (els) => gsap.to(els, { autoAlpha: 0, scale: 0.85, duration: 0.4 }),
    });
  }, [cat]);

  // Slide the highlight pill under the active chip.
  useLayoutEffect(() => {
    const chips = root.current!.querySelector(".chips") as HTMLElement;
    const active = chips.querySelector(".chip.is-active") as HTMLElement;
    const pill = chips.querySelector(".chips__pill") as HTMLElement;
    const place = () =>
      gsap.to(pill, { x: active.offsetLeft, y: active.offsetTop, width: active.offsetWidth, height: active.offsetHeight, duration: 0.6, ease: "expo.out" });
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [cat]);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap.from(q(".menu__title"), {
        yPercent: 60,
        autoAlpha: 0,
        duration: 1.2,
        ease: "expo.out",
        scrollTrigger: { trigger: q(".menu__head")[0], start: "top 80%" },
      });
      gsap.from(q(".menu__head .kicker, .menu__sub, .chips"), {
        y: 30,
        autoAlpha: 0,
        stagger: 0.1,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: { trigger: q(".menu__head")[0], start: "top 80%" },
      });
      gsap.from(q(".mcard"), {
        y: 120,
        autoAlpha: 0,
        rotate: (i) => (i % 2 ? 3 : -3),
        duration: 1.2,
        ease: "expo.out",
        stagger: { each: 0.1, grid: "auto", from: "start" },
        scrollTrigger: { trigger: q(".menu__grid")[0], start: "top 85%" },
      });
    },
    { scope: root },
  );

  return (
    <section className="section menu" id="menu" ref={root}>
      <Wave color="var(--navy-900)" position="top" />
      <div className="menu__head">
        <div>
          <span className="kicker">المنيو</span>
          <h2 className="menu__title display">اختار طبقتك</h2>
          <p className="menu__sub">ست نكهات، تلات أحجام، وطيبة وحدة. الأسعار بالليرة السورية.</p>
        </div>
        <div className="chips" role="tablist" aria-label="تصنيفات المنيو">
          <span className="chips__pill" aria-hidden />
          {categories.map((c) => (
            <button
              key={c.id}
              role="tab"
              aria-selected={cat === c.id}
              className={`chip ${cat === c.id ? "is-active" : ""}`}
              onClick={() => pick(c.id)}
              onMouseEnter={() => sound.tick()}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <div className="menu__grid">
        {items.map((item) => (
          <Card key={item.id} item={item} onOpen={() => (sound.whoosh(0.5), setOpen(item))} />
        ))}
      </div>

      {open && <Spotlight item={open} onClose={() => setOpen(null)} />}
    </section>
  );
}
