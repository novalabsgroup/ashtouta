import Providers from "@/components/Providers";
import Preloader from "@/components/Preloader";
import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import Story from "@/components/Story";
import Ingredients from "@/components/Ingredients";
import Menu from "@/components/Menu";
import { Quote, FinalCta, Footer } from "@/components/Closing";
import { CartDrawer, CartToast } from "@/components/Cart";
import ReceiptView from "@/components/Receipt";
import { Cursor, SoundPrompt } from "@/components/Cursor";

export default function Home() {
  return (
    <Providers>
      <Preloader />
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <Story />
        <Ingredients />
        <Menu />
        <Quote />
        <FinalCta />
      </main>
      <Footer />
      <CartDrawer />
      <CartToast />
      <ReceiptView />
      <SoundPrompt />
      <Cursor />
      <div className="grain" aria-hidden />
    </Providers>
  );
}
