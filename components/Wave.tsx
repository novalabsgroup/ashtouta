"use client";

// Milk-splash style wave used to blend one section into the next, echoing the box print.

export default function Wave({ color, position = "bottom" }: { color: string; position?: "top" | "bottom" }) {
  return (
    <svg className={`wave wave--${position}`} viewBox="0 0 1440 140" preserveAspectRatio="none" style={{ color }} aria-hidden>
      <path d="M0 140V62c60 18 118 46 190 40 92-8 108-74 196-80 80-5 110 56 196 60 74 3 104-40 170-44 70-4 106 50 178 56 86 7 120-62 214-64 86-2 116 48 190 46 50-1 78-16 106-28v152z" />
      <circle cx="318" cy="30" r="9" />
      <circle cx="1062" cy="18" r="7" />
      <circle cx="742" cy="10" r="5" />
    </svg>
  );
}
