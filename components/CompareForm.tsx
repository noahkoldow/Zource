"use client";

import { useState } from "react";

type Item = { id: string; name: string; right: string };

/** Auswahl 2–4 Produkte. Funktioniert auch ohne JavaScript (normales GET-Formular). */
export function CompareForm({ category, items, preselect = [] }: { category: string; items: Item[]; preselect?: string[] }) {
  const [sel, setSel] = useState<string[]>(preselect);
  const toggle = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length < 4 ? [...s, id] : s));
  const ready = sel.length >= 2;
  return (
    <form action="/vergleich" method="get" className="flex-1 flex flex-col">
      <input type="hidden" name="c" value={category} />
      <fieldset className="flex-1">
        <legend className="px-5 py-3 text-xs w-full border-b border-ink">Wähle 2 bis 4 Produkte · <span className="num">{sel.length}/4 gewählt</span></legend>
        {items.map((p) => {
          const on = sel.includes(p.id);
          const blocked = !on && sel.length >= 4;
          return (
            <label key={p.id} className={`flex items-center gap-4 px-5 min-h-16 border-b border-ink ${blocked ? "opacity-50" : "cursor-pointer"} ${on ? "bg-ink text-bone" : ""}`}>
              <input type="checkbox" name="p" value={p.id} checked={on} disabled={blocked} onChange={() => toggle(p.id)} className="size-5 accent-[#5b2ee0]" />
              <span className="serif text-2xl flex-1">{p.name}</span>
              <span className="num text-xs">{p.right}</span>
            </label>
          );
        })}
      </fieldset>
      <div className="p-5 border-b border-ink flex items-center gap-4 flex-wrap">
        <button type="submit" className="btn-primary disabled:opacity-40" disabled={!ready}>Vergleichen</button>
        {!ready && <p className="text-xs" role="status">{sel.length === 0 ? "Wähle mindestens 2 Produkte." : "Noch 1 Produkt wählen."}</p>}
      </div>
    </form>
  );
}
