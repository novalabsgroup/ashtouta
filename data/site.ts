// Site-wide copy and contact details. Replace the placeholders with the real ones.

export const site = {
  name: "أشطوطة",
  latin: "ASHTOTA",
  // International format without "+" or spaces, used for the WhatsApp order link.
  whatsapp: "963933702626",
  phoneTel: "+963933702626",
  phoneDisplay: "0933 702 626",
  address: "حلب — الموكامبو، الفرع الأول، أمام جامع الروضة",
  credit: { name: "Nova Labs Group", url: "https://novalabsgroup.art/" },
  hours: "كل يوم من ١٢ الظهر لـ ١٢ بالليل",
  instagram: "https://instagram.com/",
  facebook: "https://facebook.com/",
};

export const hero = {
  eyebrow: "كيكة الحليب الأصلية • من قلب حلب",
  titleLines: ["طريّة…", "ومشبّعة حليب"],
  lead: "إسفنج ذهبي بينقع بالحليب الطازة، قشطة بلدية، وصوصات بتدوب بالتمّ. علبة وحدة… وألف سبب لتبتسم.",
  primaryCta: "شوف المنيو",
  secondaryCta: "اكتشف الطبقات",
};

// The three boxes that turn in the hero ring, front first. The last one must stay "mix":
// it is the box that opens and comes apart, and its layers are the mix's layers.
export const heroFlavors = ["pistachio", "chocolate", "mix"] as const;

// Captions shown while the box comes apart on scroll.
export const explodeSteps = [
  { kicker: "٠١", title: "فتحنا العلبة…", text: "وخلّينا الطيبة تطلع لحالها." },
  { kicker: "٠٢", title: "ست طبقات من الطيبة", text: "كل طبقة إلها دور، وكلها مع بعض بتعمل السحر." },
  { kicker: "٠٣", title: "وكلها… بعلبة وحدة", text: "مسكّرة بإيدينا، ومستنياك تفتحها." },
];

export const layerLabels = {
  sponge: { title: "إسفنج بالحليب", text: "منقوع ١٢ ساعة" },
  cream: { title: "قشطة بلدية", text: "طازة كل يوم" },
  choco: { title: "صوص شوكولا", text: "لمّاع وغني" },
  pistachioSauce: { title: "كريمة فستق", text: "فستق حلبي حقيقي" },
  pistachio: { title: "فستق مجروش", text: "محمّص على خفيف" },
  crumbs: { title: "بسكويت كراميل", text: "للقرمشة" },
};

export const marquee = ["طازة كل يوم", "حليب طبيعي ١٠٠٪", "فستق حلبي", "قشطة بلدية", "بلا مواد حافظة", "معمولة بحب"];

export const story = {
  kicker: "الحكاية",
  title: "اسمها أشطوطة… لأنها طالعة من قلب القشطة",
  paragraphs: [
    "بلّشنا من فكرة بسيطة: كيكة حليب متل اللي كانت تعملها ستّي بالعيد، بس بلمسة اليوم.",
    "إسفنج خفيف بينقع بثلاث أنواع حليب لحتى يصير متل الغيمة، فوقه قشطة بلدية بتنعمل كل صبح، ومنتركلك أنت تختار الطبقة الأخيرة.",
  ],
  stats: [
    { value: 3, suffix: "", label: "أنواع حليب" },
    { value: 12, suffix: "", label: "ساعة نقع" },
    { value: 100, suffix: "٪", label: "مكونات طبيعية" },
    { value: 6, suffix: "", label: "نكهات" },
  ],
};

export const ingredients = [
  { n: "٠١", img: "/layers/sponge.webp", title: "إسفنج الحليب", text: "كيكة إسفنجية ذهبية بتشرب الحليب لآخر نقطة، طرية لدرجة بتدوب لحالها." },
  { n: "٠٢", img: "/layers/cream.webp", title: "القشطة البلدية", text: "قشطة بيضا تقيلة بتنعمل كل صبح من حليب طازة، هي قلب الأشطوطة." },
  { n: "٠٣", img: "/layers/choco-sauce.webp", title: "صوص الشوكولا", text: "شوكولا بالحليب لمّاعة وغنية، بتنسكب سخنة وبتغلّف كل لقمة." },
  { n: "٠٤", img: "/layers/pistachio-sauce.webp", title: "كريمة الفستق", text: "فستق حلبي حقيقي مطحون لحد ما يصير كريمة ناعمة وخضرا." },
  { n: "٠٥", img: "/layers/pistachio-crush.webp", title: "فستق مجروش", text: "فستق حلبي محمّص على خفيف ومجروش بالإيد، للقرمشة والطعمة." },
  { n: "٠٦", img: "/layers/crumbs.webp", title: "بسكويت الكراميل", text: "فتات بسكويت محمّص بطعمة الكراميل والقرفة، اللمسة الأخيرة." },
];

export const quote = {
  text: "الطيبة ما بتنوصف…",
  accent: "بتنداق.",
};

export const finalCta = {
  kicker: "جاهز؟",
  title: "علبتك عم تستناك",
  text: "اختار نكهاتك من المنيو، وخلّي الفاتورة تحكي عنك عند الكاشير. طلبك بيكون جاهز قبل ما تقعد.",
  button: "جهّز طلبك",
};
