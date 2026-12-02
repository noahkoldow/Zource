/** Entscheidet im Browser, ob 3D gezeigt wird. Spart Daten und Akku, wo es nicht passt. */
export function canUse3D(): boolean {
  try {
    const c = document.createElement("canvas");
    if (!(c.getContext("webgl2") || c.getContext("webgl"))) return false;
  } catch { return false; }
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } };
  if ((nav.hardwareConcurrency ?? 8) <= 2 || (nav.deviceMemory ?? 8) <= 2) return false;
  if (nav.connection?.saveData || /^(slow-2g|2g|3g)$/.test(nav.connection?.effectiveType ?? "")) return false;
  return true;
}

/** Führt fn aus, sobald der Browser Leerlauf hat (erst nach dem ersten Inhalt). */
export function whenIdle(fn: () => void): () => void {
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
  if (w.requestIdleCallback) { const id = w.requestIdleCallback(fn, { timeout: 1500 }); return () => w.cancelIdleCallback?.(id); }
  const id = window.setTimeout(fn, 400);
  return () => clearTimeout(id);
}
