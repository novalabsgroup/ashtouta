"use client";

import { useEffect, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { formatPrice } from "@/data/menu";
import { site } from "@/data/site";
import { sound } from "@/lib/sound";
import { useCart } from "./Providers";
import { Close } from "./Icons";

const ar = new Intl.NumberFormat("ar-SY", { useGrouping: false });
const when = new Intl.DateTimeFormat("ar-SY", { dateStyle: "medium", timeStyle: "short" });

/*
  The order receipt. Instead of sending the order anywhere, the customer builds it on the site
  and shows this screen at the counter, so the cashier can ring it up in seconds.
  It "prints" out of a slot when it opens.
*/
export default function ReceiptView() {
  const { receipt, receiptOpen, setReceiptOpen, setOpen, newOrder } = useCart();

  if (!receiptOpen || !receipt) return null;
  return (
    <ReceiptDialog
      receipt={receipt}
      onClose={() => setReceiptOpen(false)}
      onEdit={() => (setReceiptOpen(false), setOpen(true))}
      onNew={newOrder}
    />
  );
}

function ReceiptDialog({
  receipt,
  onClose,
  onEdit,
  onNew,
}: {
  receipt: NonNullable<ReturnType<typeof useCart>["receipt"]>;
  onClose: () => void;
  onEdit: () => void;
  onNew: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const printTime = reduce ? 0 : 1.5;
      sound.printer(printTime);
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .from(q(".receipt__backdrop"), { autoAlpha: 0, duration: 0.4 }, 0)
        .from(q(".receipt__slot"), { y: -40, autoAlpha: 0, duration: 0.5, ease: "back.out(2)" }, 0)
        // The paper feeds out of the slot in small jerks, like a thermal printer.
        .from(q(".receipt__paper"), { yPercent: -100, duration: printTime, ease: "steps(14)" }, 0.35)
        .fromTo(q(".receipt__paper"), { rotation: 0 }, { rotation: 1.2, duration: 0.25, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0.35 + printTime)
        .from(q(".receipt__actions > *"), { y: 20, autoAlpha: 0, stagger: 0.06, duration: 0.5 }, 0.45 + printTime)
        .call(() => sound.chime(), [], 0.4 + printTime);
    },
    { scope: root },
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="receipt" ref={root} role="dialog" aria-modal="true" aria-label={`فاتورة الطلب رقم ${receipt.code}`}>
      <div className="receipt__backdrop" onClick={onClose} />
      <div className="receipt__stage">
        <button className="modal__close receipt__x" onClick={onClose} aria-label="إغلاق">
          <Close width={20} height={20} />
        </button>
        <div className="receipt__slot" aria-hidden />
        <div className="receipt__clip" data-lenis-prevent>
          <article className="receipt__paper">
            <header className="receipt__head">
              <img src="/brand/logo.png" alt="أشطوطة" />
              <p>{site.address}</p>
            </header>

            <div className="receipt__code">
              <small>رقم الطلب</small>
              <b dir="ltr">#{ar.format(Number(receipt.code))}</b>
            </div>

            <div className="receipt__meta">
              <span>{when.format(receipt.createdAt)}</span>
              <span>{new Intl.NumberFormat("ar-SY").format(receipt.count)} قطعة</span>
            </div>

            <hr />

            <ul className="receipt__items">
              {receipt.items.map((i) => (
                <li key={i.key}>
                  <span className="receipt__qty">×{new Intl.NumberFormat("ar-SY").format(i.qty)}</span>
                  <div>
                    <b>{i.name}</b>
                    <small>
                      {i.size} · {formatPrice(i.unit)} للقطعة
                    </small>
                  </div>
                  <span className="receipt__line">{formatPrice(i.total)}</span>
                </li>
              ))}
            </ul>

            <hr />

            <div className="receipt__total">
              <span>المجموع</span>
              <b>{formatPrice(receipt.total)}</b>
            </div>

            <div className="receipt__note">
              <b>فرجي هالفاتورة للموظف عند الكاشير</b>
              <span>وهو بيسجّل طلبك فوراً، بدون ما تعيد ولا كلمة.</span>
            </div>

            <p className="receipt__thanks">صحتين وعافية!</p>
          </article>
        </div>

        <div className="receipt__actions">
          <button className="btn" onClick={() => (sound.tick(), window.print())}>
            طباعة / حفظ PDF
          </button>
          <button className="btn btn--ghost" onClick={() => (sound.tick(), onEdit())}>
            تعديل الطلب
          </button>
          <button className="btn btn--ghost" onClick={() => (sound.pop(), onNew())}>
            طلب جديد
          </button>
        </div>
      </div>
    </div>
  );
}
