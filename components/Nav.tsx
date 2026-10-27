"use client";

import { useEffect, useState } from "react";
import { useCart, useLenis, useScrollTo } from "./Providers";
import { sound } from "@/lib/sound";
import { Bag, Close, Menu, SpeakerOff, SpeakerOn } from "./Icons";

const LINKS = [
  { href: "#top", label: "الرئيسية" },
  { href: "#story", label: "الحكاية" },
  { href: "#ingredients", label: "المكونات" },
  { href: "#menu", label: "المنيو" },
  { href: "#order", label: "اطلب" },
];

export function useSoundEnabled() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    setOn(sound.enabled);
    return sound.subscribe(setOn);
  }, []);
  return on;
}

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState("#top");
  const [mobileOpen, setMobileOpen] = useState(false);
  const soundOn = useSoundEnabled();
  const cart = useCart();
  const scrollTo = useScrollTo();
  const lenis = useLenis();

  useEffect(() => {
    // Tuck the bar away while reading downward and bring it back when scrolling up. Direction only
    // counts once it has held for a few pixels, so the small, uneven steps of a finger fling
    // (or the end of a smooth-scroll ease) can't flip the bar in and out.
    let last = window.scrollY;
    let travel = 0;
    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - last;
      last = y;
      setScrolled(y > 40);
      if (y < 600) {
        travel = 0;
        setHidden(false);
        return;
      }
      travel = Math.sign(dy) === Math.sign(travel) ? travel + dy : dy;
      if (travel > 24) setHidden(true);
      else if (travel < -24) setHidden(false);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const sections = LINKS.map((l) => document.querySelector(l.href)).filter(Boolean) as Element[];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);

  // Bring the bar back when something is added, so the item visibly lands in the cart.
  useEffect(() => {
    if (cart.lastAdded) setHidden(false);
  }, [cart.lastAdded]);

  useEffect(() => {
    if (mobileOpen) lenis.current?.stop();
    else lenis.current?.start();
  }, [mobileOpen, lenis]);

  const go = (href: string) => {
    sound.tick();
    setMobileOpen(false);
    scrollTo(href);
  };

  return (
    <>
      <header className={`nav ${scrolled ? "is-scrolled" : ""} ${hidden && !mobileOpen ? "is-hidden" : ""}`}>
        <a href="#top" className="nav__logo" onClick={(e) => (e.preventDefault(), go("#top"))} aria-label="أشطوطة — الرئيسية">
          <img src="/brand/logo-white.png" alt="أشطوطة" />
        </a>

        <nav className="nav__links" aria-label="التنقل الرئيسي">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className={active === l.href ? "is-active" : undefined}
              onClick={(e) => (e.preventDefault(), go(l.href))}
              onMouseEnter={() => sound.tick()}
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="nav__actions">
          <button
            className={`icon-btn sound-btn ${soundOn ? "is-on" : ""}`}
            onClick={() => sound.toggle()}
            aria-pressed={soundOn}
            aria-label={soundOn ? "كتم الصوت" : "تشغيل الصوت"}
            title={soundOn ? "كتم الصوت" : "تشغيل الصوت"}
          >
            {soundOn ? <SpeakerOn /> : <SpeakerOff />}
          </button>
          <button className="icon-btn" onClick={() => (sound.tick(), cart.setOpen(true))} aria-label="السلة">
            <Bag />
            {cart.count > 0 && <span className="badge">{new Intl.NumberFormat("ar-SY").format(cart.count)}</span>}
          </button>
          <button className="btn nav__order" data-magnetic onClick={() => go("#menu")}>
            اطلب هلّق
          </button>
          <button className="icon-btn nav__burger" onClick={() => setMobileOpen((v) => !v)} aria-label="القائمة" aria-expanded={mobileOpen}>
            {mobileOpen ? <Close /> : <Menu />}
          </button>
        </div>
      </header>

      <div className={`mobile-menu ${mobileOpen ? "is-open" : ""}`} aria-hidden={!mobileOpen}>
        {LINKS.map((l, i) => (
          <a key={l.href} href={l.href} onClick={(e) => (e.preventDefault(), go(l.href))} tabIndex={mobileOpen ? 0 : -1}>
            <span>{new Intl.NumberFormat("ar-SY", { minimumIntegerDigits: 2 }).format(i + 1)}</span>
            {l.label}
          </a>
        ))}
      </div>
    </>
  );
}
