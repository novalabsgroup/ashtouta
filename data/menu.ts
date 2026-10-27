// All menu items, prices and sizes live here. Prices are in Syrian pounds (ل.س).
// Edit this file to change the menu — the rest of the site reads from it.

export type Category = "all" | "classic" | "nuts" | "chocolate" | "fruit";

export type Size = { id: string; label: string; note: string; multiplier: number };

export type MenuItem = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  price: number;
  category: Exclude<Category, "all">;
  image: string;
  accent: string;
  layers: string[];
  badge?: string;
};

export const categories: { id: Category; label: string }[] = [
  { id: "all", label: "الكل" },
  { id: "classic", label: "الكلاسيكيات" },
  { id: "nuts", label: "المكسرات" },
  { id: "chocolate", label: "الشوكولا" },
  { id: "fruit", label: "الفواكه" },
];

export const sizes: Size[] = [
  { id: "s", label: "صغير", note: "لشخص واحد", multiplier: 1 },
  { id: "m", label: "وسط", note: "لشخصين", multiplier: 1.7 },
  { id: "l", label: "عائلي", note: "٤ – ٥ أشخاص", multiplier: 3.2 },
];

export const menu: MenuItem[] = [
  {
    id: "mix",
    name: "أشطوطة المكس",
    tagline: "كل شي بتحبه… بعلبة وحدة",
    description:
      "كيكة الحليب الأصلية مغطاية بصوص الشوكولا وكريمة الفستق الحلبي، فوقها فستق مجروش وبسكويت كراميل مقرمش.",
    price: 45000,
    category: "nuts",
    image: "/menu/mix.webp",
    accent: "#C8D62E",
    layers: ["إسفنج بالحليب", "قشطة", "شوكولا", "فستق حلبي", "بسكويت كراميل"],
    badge: "الأكثر طلباً",
  },
  {
    id: "classic",
    name: "أشطوطة الأصلية",
    tagline: "الطعمة اللي بلّشت الحكاية",
    description:
      "إسفنج ذهبي مشبّع بثلاث أنواع حليب، قشطة بلدية طازة، رشّة قطر خفيفة وفستق مطحون وورد جوري.",
    price: 28000,
    category: "classic",
    image: "/menu/classic.webp",
    accent: "#F3E9D8",
    layers: ["إسفنج بالحليب", "قشطة بلدية", "قطر", "ورد جوري"],
  },
  {
    id: "pistachio",
    name: "أشطوطة فستق حلبي",
    tagline: "للي قلبه أخضر",
    description:
      "طبقة غنية من كريمة الفستق الحلبي الحقيقي فوق كيكة الحليب، ومغمورة بفستق حلبي مجروش.",
    price: 42000,
    category: "nuts",
    image: "/menu/pistachio.webp",
    accent: "#A8C256",
    layers: ["إسفنج بالحليب", "قشطة", "كريمة فستق", "فستق مجروش"],
    badge: "جديد",
  },
  {
    id: "chocolate",
    name: "أشطوطة شوكولا",
    tagline: "دوبل شوكولا… بلا تفكير",
    description:
      "كيكة حليب بالكاكاو، غاناش شوكولا داكنة لمّاعة، رقائق شوكولا وكرات مقرمشة.",
    price: 36000,
    category: "chocolate",
    image: "/menu/chocolate.webp",
    accent: "#7A4A2E",
    layers: ["إسفنج كاكاو بالحليب", "غاناش داكن", "رقائق شوكولا"],
  },
  {
    id: "caramel",
    name: "أشطوطة كراميل بسكويت",
    tagline: "مقرمشة من فوق، طرية من جوّا",
    description:
      "صوص بسكويت الكراميل الذهبي فوق كيكة الحليب، مع فتات بسكويت محمّص وقطعة بسكويت كاملة.",
    price: 38000,
    category: "classic",
    image: "/menu/caramel.webp",
    accent: "#D9944A",
    layers: ["إسفنج بالحليب", "قشطة", "صوص كراميل", "فتات بسكويت"],
  },
  {
    id: "strawberry",
    name: "أشطوطة فريز",
    tagline: "خفيفة ومنعشة متل أول الصيف",
    description:
      "كيكة الحليب مع قشطة طازة، صوص فريز لمّاع وحبّات فريز طازة مقطّعة.",
    price: 34000,
    category: "fruit",
    image: "/menu/strawberry.webp",
    accent: "#E2505C",
    layers: ["إسفنج بالحليب", "قشطة", "صوص فريز", "فريز طازة"],
  },
];

const syp = new Intl.NumberFormat("ar-SY", { maximumFractionDigits: 0 });

/** Rounds to the nearest 500 so sized prices stay tidy, then formats with Arabic digits. */
export function formatPrice(value: number) {
  return `${syp.format(Math.round(value / 500) * 500)} ل.س`;
}

export function priceFor(item: MenuItem, sizeId: string) {
  const size = sizes.find((s) => s.id === sizeId) ?? sizes[0];
  return Math.round((item.price * size.multiplier) / 500) * 500;
}
