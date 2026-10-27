"use client";

import { useEffect, useState } from "react";
import { formatPrice, menu, priceFor, sizes } from "@/data/menu";
import { sound } from "@/lib/sound";
import { useCart } from "./Providers";
import { Close, Receipt as ReceiptIcon } from "./Icons";

const ar = new Intl.NumberFormat("ar-SY");

export function CartDrawer() {
  const { lines, total, open, setOpen, setQty, checkout, receipt, setReceiptOpen } = useCart();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setOpen]);

  return (
    <div className={`drawer ${open ? "is-open" : ""}`} aria-hidden={!open}>
      <div className="drawer__backdrop" onClick={() => setOpen(false)} />
      <aside className="drawer__panel" role="dialog" aria-label="سلة الطلبات">
        <div className="drawer__head">
          <h3 className="display">سلّتك</h3>
          <button className="modal__close" style={{ position: "static" }} onClick={() => setOpen(false)} aria-label="إغلاق السلة">
            <Close width={20} height={20} />
          </button>
        </div>

        <div className="drawer__list" data-lenis-prevent>
          {lines.length === 0 ? (
            <div className="drawer__empty">
              <img src="/layers/box-empty.webp" alt="" />
              <b style={{ color: "var(--navy)", fontSize: 20 }}>السلة فاضية… متل هالعلبة</b>
              <span>اختار نكهتك من المنيو وخلّينا نعبّيها.</span>
            </div>
          ) : (
            lines.map((l) => {
              const item = menu.find((m) => m.id === l.id);
              const size = sizes.find((s) => s.id === l.size);
              if (!item || !size) return null;
              return (
                <div className="citem" key={l.key}>
                  <img src={item.image} alt="" />
                  <div>
                    <b>{item.name}</b>
                    <small>
                      {size.label} · {formatPrice(priceFor(item, l.size) * l.qty)}
                    </small>
                  </div>
                  <div className="qty">
                    <button onClick={() => (sound.tick(), setQty(l.key, l.qty + 1))} aria-label="زيادة">
                      +
                    </button>
                    <span>{ar.format(l.qty)}</span>
                    <button onClick={() => (sound.tick(), setQty(l.key, l.qty - 1))} aria-label="إنقاص">
                      −
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="drawer__foot">
          <div className="drawer__total">
            <span>المجموع</span>
            <b>{formatPrice(total)}</b>
          </div>
          <button className="btn" disabled={!lines.length} onClick={() => (sound.whoosh(0.6), checkout())}>
            <ReceiptIcon width={22} height={22} />
            إتمام الطلب وعرض الفاتورة
          </button>
          {receipt && (
            <button className="drawer__last" onClick={() => (setOpen(false), setReceiptOpen(true))}>
              عرض آخر فاتورة <bdi dir="ltr">#{new Intl.NumberFormat("ar-SY", { useGrouping: false }).format(Number(receipt.code))}</bdi>
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}

export function CartToast() {
  const { lastAdded, setOpen, open } = useCart();
  const [visible, setVisible] = useState(false);
  const item = lastAdded ? menu.find((m) => m.id === lastAdded.id) : null;

  useEffect(() => {
    if (!lastAdded) return;
    setVisible(true);
    const t = setTimeout(() => setVisible(false), 3200);
    return () => clearTimeout(t);
  }, [lastAdded]);

  // The toast sits above the drawer, so get it out of the way of the checkout button.
  useEffect(() => {
    if (open) setVisible(false);
  }, [open]);

  return (
    <div className={`toast ${visible ? "is-on" : ""}`} role="status" aria-live="polite">
      {item && <img src={item.image} alt="" />}
      <span>انضافت {item?.name} للسلة</span>
      <button className="btn" onClick={() => (setVisible(false), setOpen(true))}>
        شوف السلة
      </button>
    </div>
  );
}
