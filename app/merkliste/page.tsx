import { Shell } from "@/components/Chrome";
import { FigureCanvas } from "@/components/hero/FigureCanvas";
import { Wishlist } from "@/components/Wishlist";

export const metadata = { title: "Merkliste – Zource" };

export default function Page() {
  return (
    <Shell>
      <section className="relative overflow-hidden px-5 pt-8 pb-5 border-b border-ink min-h-36">
        <FigureCanvas kind="bottle" color="violet" />
        <div className="relative z-10 pointer-events-none"><h1 className="text-5xl md:text-7xl leading-none">Merkliste</h1></div>
      </section>
      <Wishlist />
    </Shell>
  );
}
