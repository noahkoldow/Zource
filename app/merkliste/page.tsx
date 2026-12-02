import { Shell } from "@/components/Chrome";
import { Wishlist } from "@/components/Wishlist";

export const metadata = { title: "Merkliste – Zource" };

export default function Page() {
  return (
    <Shell>
      <section className="px-5 pt-8 pb-5 border-b border-ink"><h1 className="text-5xl md:text-7xl leading-none">Merkliste</h1></section>
      <Wishlist />
    </Shell>
  );
}
