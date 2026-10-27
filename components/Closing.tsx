"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { finalCta, quote, site } from "@/data/site";
import { sound } from "@/lib/sound";
import { useCart, useScrollTo } from "./Providers";
import { ArrowLeft, Facebook, Instagram, Receipt as ReceiptIcon, Whatsapp } from "./Icons";
import Wave from "./Wave";

/* ───────── Big quote over the spoon photo ───────── */

export function Quote() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap.fromTo(q(".quote__bg"), { yPercent: -10, scale: 1.1 }, { yPercent: 10, scale: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
      gsap.from(q(".quote__text .w"), {
        yPercent: 110,
        autoAlpha: 0,
        rotate: 6,
        duration: 1.2,
        ease: "expo.out",
        stagger: 0.1,
        scrollTrigger: { trigger: root.current, start: "top 55%" },
        onStart: () => sound.drip(),
      });
    },
    { scope: root },
  );

  const words = (s: string) =>
    s.split(" ").map((w, i) => (
      <span key={i} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top", paddingBottom: "0.1em" }}>
        <span className="w">{w}</span>&nbsp;
      </span>
    ));

  return (
    <section className="quote" ref={root}>
      <div className="quote__bg">
        <img src="/photos/spoon.webp" alt="" loading="lazy" />
      </div>
      <Wave color="var(--cream)" position="top" />
      <p className="quote__text display">
        {words(quote.text)}
        <em>{words(quote.accent)}</em>
      </p>
    </section>
  );
}

/* ───────── Final call to action ───────── */

const ORBIT = [
  { src: "/layers/pistachio-whole.webp", a: 0 },
  { src: "/layers/biscuit.webp", a: 90 },
  { src: "/layers/pistachio-crush.webp", a: 180 },
  { src: "/layers/crumbs.webp", a: 270 },
];

export function FinalCta() {
  const root = useRef<HTMLElement>(null);
  const scrollTo = useScrollTo();
  const cart = useCart();
  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap.from(q(".cta__box"), {
        y: 200,
        rotate: -25,
        scale: 0.6,
        autoAlpha: 0,
        duration: 1.6,
        ease: "elastic.out(1, 0.7)",
        scrollTrigger: { trigger: root.current, start: "top 65%" },
        onStart: () => sound.whoosh(0.8),
      });
      gsap.from(q(".cta__copy > *"), {
        y: 50,
        autoAlpha: 0,
        stagger: 0.12,
        duration: 1.1,
        ease: "expo.out",
        scrollTrigger: { trigger: root.current, start: "top 65%" },
      });
      gsap.to(q(".cta__box"), { rotate: 8, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
    },
    { scope: root },
  );

  return (
    <section className="section cta" id="order" ref={root}>
      <div className="cta__grid">
        <div className="cta__copy">
          <span className="kicker">{finalCta.kicker}</span>
          <h2 className="cta__title display">
            {finalCta.title.split(" ").slice(0, -1).join(" ")} <span>{finalCta.title.split(" ").slice(-1)}</span>
          </h2>
          <p className="cta__text">{finalCta.text}</p>
          <div className="hero__ctas">
            {/* With items in the cart, jump straight to checkout; otherwise start at the menu. */}
            <button className="btn" data-magnetic onClick={() => (sound.tick(), cart.count ? cart.setOpen(true) : scrollTo("#menu"))}>
              <ReceiptIcon width={22} height={22} />
              {cart.count ? "كمّل طلبك" : finalCta.button}
            </button>
            <a className="btn btn--ghost" data-magnetic href={`tel:${site.phoneTel}`}>
              اتصل فينا
              <ArrowLeft />
            </a>
          </div>
        </div>
        <div className="cta__visual" aria-hidden>
          <span className="cta__ring" />
          <span className="cta__ring cta__ring--2" />
          <div className="orbit">
            {ORBIT.map((o) => (
              <img
                key={o.src}
                src={o.src}
                alt=""
                loading="lazy"
                style={{
                  left: `calc(50% + ${Math.cos((o.a * Math.PI) / 180) * 44}% - 7.5%)`,
                  top: `calc(50% + ${Math.sin((o.a * Math.PI) / 180) * 44}% - 7.5%)`,
                }}
              />
            ))}
          </div>
          <img className="cta__box" src="/layers/box-full.webp" alt="" loading="lazy" />
        </div>
      </div>
    </section>
  );
}

/* ───────── Footer ───────── */

export function Footer() {
  const scrollTo = useScrollTo();
  const year = new Intl.NumberFormat("ar-SY", { useGrouping: false }).format(new Date().getFullYear());
  return (
    <footer className="footer">
      <Wave color="var(--navy-800)" position="top" />
      <div className="footer__grid">
        <div className="footer__brand">
          <img src="/brand/logo-white.png" alt="أشطوطة" loading="lazy" />
          <p>كيكة الحليب الأصلية. طازة كل يوم، معمولة بإيدينا، ومعبّاية بعلبة بتشبهنا.</p>
        </div>
        <div>
          <h4>زورونا</h4>
          <ul>
            <li>
              <a
                className="footer__link"
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`أشطوطة ${site.address}`)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {site.address}
              </a>
            </li>
            <li>{site.hours}</li>
          </ul>
        </div>
        <div>
          <h4>روابط</h4>
          <ul>
            {[
              ["#story", "الحكاية"],
              ["#ingredients", "المكونات"],
              ["#menu", "المنيو"],
              ["#order", "اطلب"],
            ].map(([h, l]) => (
              <li key={h}>
                <a href={h} onClick={(e) => (e.preventDefault(), scrollTo(h))}>
                  {l}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4>تواصل</h4>
          <ul>
            <li>
              <a className="footer__link footer__phone" href={`tel:${site.phoneTel}`} dir="ltr">
                {site.phoneDisplay}
              </a>
            </li>
          </ul>
          <div className="socials" style={{ marginTop: 14 }}>
            <a className="icon-btn" href={site.instagram} target="_blank" rel="noopener noreferrer" aria-label="انستغرام">
              <Instagram />
            </a>
            <a className="icon-btn" href={site.facebook} target="_blank" rel="noopener noreferrer" aria-label="فيسبوك">
              <Facebook />
            </a>
            <a className="icon-btn" href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer" aria-label="واتساب">
              <Whatsapp />
            </a>
          </div>
        </div>
      </div>
      <div className="footer__giant" aria-hidden>
        أشطوطة
      </div>
      <div className="footer__bottom">
        <span>© {year} أشطوطة. كل الطيبة محفوظة.</span>
        <span className="footer__credit">
          تصميم وبرمجة{" "}
          <a href={site.credit.url} target="_blank" rel="noopener noreferrer" dir="ltr">
            {site.credit.name}
          </a>
        </span>
        <button onClick={() => scrollTo(0)}>رجوع لفوق ↑</button>
      </div>
    </footer>
  );
}
