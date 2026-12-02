import * as THREE from "three";

/** Planare UVs (Vorderansicht), damit ein Frontfoto als Etikett auf Extrusionen liegt. */
export function planarUV(g: THREE.BufferGeometry) {
  g.computeBoundingBox();
  const b = g.boundingBox!;
  const pos = g.getAttribute("position");
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = (pos.getX(i) - b.min.x) / (b.max.x - b.min.x);
    uv[i * 2 + 1] = (pos.getY(i) - b.min.y) / (b.max.y - b.min.y);
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
}

export function pouchGeometry() {
  const w = 0.55, h = 1.25, teeth = 9, td = 0.07;
  const s = new THREE.Shape();
  s.moveTo(-w, -h);
  for (let i = 0; i <= teeth; i++) s.lineTo(-w + (2 * w * i) / teeth, -h + (i % 2 ? 0 : td));
  s.lineTo(w, h * 0.35); s.lineTo(w * 0.86, h * 0.28); s.lineTo(w, h * 0.2);
  s.lineTo(w, h - td);
  for (let i = teeth; i >= 0; i--) s.lineTo(-w + (2 * w * i) / teeth, h - (i % 2 ? 0 : td));
  s.lineTo(-w, -h);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.04, bevelSegments: 2 });
  g.center();
  return planarUV(g);
}

export function barGeometry() {
  const w = 1.3, h = 0.38, r = 0.08;
  const s = new THREE.Shape();
  s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r);
  s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h);
  s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 2 });
  g.center();
  return planarUV(g);
}

/** Stehende Flachverpackung (Riegel/Pack): Frontfläche im Seitenverhältnis eines Packungsfotos. */
export function packGeometry() {
  const w = 0.8, h = 1.05, r = 0.07;
  const s = new THREE.Shape();
  s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r);
  s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h);
  s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 2 });
  g.center();
  return planarUV(g);
}

export function bottleGeometry() {
  const pts = [[0, 0], [0.42, 0], [0.45, 0.06], [0.45, 1.5], [0.38, 1.75], [0.18, 1.95], [0.17, 2.1], [0, 2.1]].map(([x, y]) => new THREE.Vector2(x, y));
  const g = new THREE.LatheGeometry(pts, 24);
  g.translate(0, -1.05, 0);
  return g;
}

/** Dose für Pulver. */
export function jarGeometry() {
  const pts = [[0, 0], [0.7, 0], [0.74, 0.05], [0.74, 1.3], [0.7, 1.35], [0.7, 1.5], [0, 1.5]].map(([x, y]) => new THREE.Vector2(x, y));
  const g = new THREE.LatheGeometry(pts, 28);
  g.translate(0, -0.75, 0);
  return g;
}

export type Kind = "pouch" | "bar" | "bottle" | "jar";
export const kindFor = (category: string): Kind =>
  category === "gels" ? "pouch" : category === "riegel" ? "bar" : category === "pulver" ? "jar" : "bottle";
export function makeGeometry(kind: Kind): THREE.BufferGeometry {
  return { pouch: pouchGeometry, bar: packGeometry, bottle: bottleGeometry, jar: jarGeometry }[kind]();
}
/** Höhe des Modells, damit es auf dem Podest steht. */
export const KIND_HEIGHT: Record<Kind, number> = { pouch: 2.5, bar: 2.1, bottle: 2.1, jar: 1.5 };

/** Etikett-Textur für Produkte ohne Foto: Name auf Knochenweiß mit Violettband. */
export function labelTexture(name: string, brand: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#ece8df"; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#5b2ee0"; g.fillRect(0, 380, 512, 60);
  g.fillStyle = "#0e0e0c"; g.font = "italic 64px Georgia, serif";
  const words = name.split(" "); let line = "", y = 130;
  for (const w of words) { const t = line ? line + " " + w : w; if (g.measureText(t).width > 440 && line) { g.fillText(line, 36, y); line = w; y += 70; } else line = t; }
  g.fillText(line, 36, y);
  g.font = "28px monospace"; g.fillText(brand, 36, 480);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Harte 3-Stufen-Schattierung statt Verlauf. */
export function toonGradient(): THREE.DataTexture {
  const t = new THREE.DataTexture(new Uint8Array([90, 90, 90, 255, 170, 170, 170, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
}

/** Namensschild als Textur (kein DOM-Overlay nötig). */
export function nameTexture(name: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 200;
  const g = c.getContext("2d")!;
  g.fillStyle = "#ece8df"; g.fillRect(0, 0, 1024, 200);
  g.strokeStyle = "#0e0e0c"; g.lineWidth = 6; g.strokeRect(3, 3, 1018, 194);
  g.fillStyle = "#0e0e0c"; g.font = "56px monospace"; g.textBaseline = "middle"; g.textAlign = "center";
  let t = name;
  while (g.measureText(t).width > 960 && t.length > 4) t = t.slice(0, -2);
  g.fillText(t === name ? t : t + "…", 512, 104);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
