import type { Metadata, Viewport } from "next";
import { Lalezar, IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";

const display = Lalezar({
  weight: "400",
  subsets: ["arabic", "latin"],
  variable: "--font-display",
  display: "swap",
});

const body = IBM_Plex_Sans_Arabic({
  weight: ["300", "400", "500", "700"],
  subsets: ["arabic", "latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "أشطوطة | كيكة الحليب الأصلية",
  description: "أشطوطة — كيكة حليب طرية مشبّعة بالحليب الطازة مع قشطة بلدية وفستق حلبي وصوصات بتدوب بالتمّ.",
  icons: { icon: "/brand/logo.png" },
  openGraph: {
    title: "أشطوطة | كيكة الحليب الأصلية",
    description: "طريّة… ومشبّعة حليب. اكتشف طبقات أشطوطة واطلب علبتك.",
    images: ["/menu/mix.webp"],
    locale: "ar_SY",
  },
};

export const viewport: Viewport = {
  themeColor: "#111A5E",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${display.variable} ${body.variable}`}>
      {/* Browser extensions (e.g. ColorZilla) inject attributes on <body> before React loads. */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
