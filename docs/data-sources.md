# Datenquellen

## Open Food Facts (OFF)
- Zugriff: `GET https://world.openfoodfacts.org/api/v2/product/<code>.json` (Scan-Flow, `lib/scan/off.ts`), mit eigenem User-Agent.
- Lizenz: Datenbank ODbL 1.0 (Share-Alike, Namensnennung), Inhalte DbCL. Zource veröffentlicht die eigene Datenbank daher als Open Data (Export folgt in Phase 6). **Juristisch prüfen lassen.**
- Gespeichert wird je Datensatz `source = open_food_facts` und `updatedAt`.
- Umrechnung: OFF liefert Werte pro 100 g. Zource rechnet mit `serving_quantity` auf die Portion um. Fehlt Portions- oder Packungsgröße, gilt der Eintrag als unvollständig.

## Abdeckungsprüfung (2026-12-02, Stichprobe, Filter Deutschland)
30 Produkte per Kategoriesuche, bewertet nach vorhandenen Feldern (nicht nach Richtigkeit):

| Merkmal | Treffer |
|---|---|
| Kalorien, Kohlenhydrate, Zucker, Protein, Fett, Natrium/Salz | 30/30 |
| Zutatenliste | 30/30 |
| Portionsgröße | 26/30 |
| Packungsgröße | 29/30 |
| Koffein (Feld nur gesetzt, wenn Koffein enthalten) | 3/30 |
| Herkunft der Zutaten | 4/30 |

Nach Kategorie (OFF-Tags): Riegel 175 Treffer, Proteinpulver 817, Sportgetränke 27, Elektrolyte 0, Gels 0 über `energy-gels`; über `energy-gel` 12.
Marken-Stichprobe Gels/Elektrolyte: SiS, Maurten, PowerBar, Isostar, nuun sind vorhanden, aber mit niedriger Vollständigkeit (OFF `completeness` 0,3–0,6, bei Maurten 0,3–0,475) und teils widersprüchlichen Mehrfacheinträgen (z. B. SiS Beta Fuel).
Die Such-API drosselt stark (`Page temporarily unavailable`); Einzelabrufe per Code funktionieren zuverlässig.

## Weitere Quellen
- GS1 Germany: Produktdaten nur über Geschäftspartner-Dienste (kostenpflichtig, Vertrag nötig). Nicht angebunden.
- Kein zentrales öffentliches Produktregister gefunden.
