# Zource

Vergleichs-App für Sporternährung: Preis pro 25 g Carbs, Nährwerte, Herkunft. Next.js (App Router), TypeScript, React Three Fiber, GSAP.

## Start
```bash
npm install
npm run dev        # http://localhost:3000
npm test           # Berechnungen, Scan-Ablauf, Export, Datenspeicher
npm run build && npm start
```

## Konfiguration
| Variable | Wirkung |
|---|---|
| `ZOURCE_DATA_FILE` | Pfad einer JSON-Datei. Gescannte Produkte und Meldungen bleiben dann über Neustarts erhalten (Einzelinstanz). Ohne Variable: nur Arbeitsspeicher. |

Für Mehrinstanz-Betrieb fehlt noch ein Postgres-Adapter (Schnittstelle `Repository` in `lib/data/repository.ts`).
Ausgehende Verbindungen: `world.openfoodfacts.org` (Produkte), `images.openfoodfacts.org` (Fotos über `/api/img`).

## Aufbau
- `lib/calc` Kennzahlen (nie gespeichert, immer abgeleitet), `lib/scan` Scan-Ablauf (Datenbank, Open Food Facts, melden), `lib/export.ts` Open-Data-Dump.
- `components/stage` Vergleichsbühne (3D-Säulen, ScrollTrigger), `components/hero` dekorative 3D-Figuren.
- Seeds sind erfundene Demo-Daten (`source = demo`).

## Rechtliches (nicht von Juristen geprüft)
Impressum und Datenschutz sind Platzhalter. Zu prüfen: ODbL-Share-Alike beim Veröffentlichen der Datenbank, Nutzung der Produktfotos (CC-BY-SA), Affiliate-Kennzeichnung, Marken- und Wettbewerbsrecht bei Vergleichsaussagen.
Quellen und Abdeckung: `docs/data-sources.md`. Open Data: `/daten`.
