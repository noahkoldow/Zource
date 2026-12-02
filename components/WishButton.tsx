"use client";

import { useEffect, useState } from "react";
import { addToWishlist, readWishlist, removeFromWishlist } from "@/lib/wishlist";

export function WishButton({ id, price = null }: { id: string; price?: number | null }) {
  const [on, setOn] = useState(false);
  useEffect(() => setOn(readWishlist().some((x) => x.id === id)), [id]);
  return (
    <button type="button" className={on ? "btn-ghost" : "btn-primary"} aria-pressed={on}
      onClick={() => { if (on) removeFromWishlist(id); else addToWishlist(id, price); setOn(!on); }}>
      {on ? "Gemerkt · entfernen" : "Zur Merkliste"}
    </button>
  );
}
