# T-14 Schicht 2a – Nacht 1b (P-29): Sturm, Ist gegen Wirkungskarte gegen Soll

Stand `t14-runde` a7a4afe (P-29, Schalter an) · Laptop 18.12.2026 06:30–08:17 (`hm-t14s2b-a7a4afe`, Log `t14-nacht1b.log`) · Labor neutral, Liga 1 Spieltag 39, 4 Welten, je Variante 10.000 Spiele gepaart · nur Teil L2a (Sturm, 152 Varianten) nach E2.9; L2b, L3a, L3b ohne Varianten. Rohdaten `phase3-l2a.jsonl.gz`.

**Spalten:** *Wirkung* = halbe Spanne +1/−1 Streuung, Punkte Siegchance, mit 95-%-Spanne · *Anteil* = Anteil an der Summe der Position (E2.7: groß ≥ 10 %, klein 3,3–10 %, kein darunter) · *alt* = Nacht 1 vom 17.12. (vor P-29) · *Karte* = Anteil laut `wirkungskarte.md` (+20 Punkte) · *Anteil ×2* = Anteil aus der Stufe ×2 (genauer, weil größere Änderung).

| Wert | Soll | alt: Wirkung (Anteil) | neu: Wirkung (Anteil) | Klasse neu | Anteil ×2 | Karte |
|---|---|---|---|---|---|---|
| Stellungsspiel | klein | +1.3 (6 %) | +2.2 ± 0.8 (14 %) | groß ↑ | 11.4 % | 10.5 % |
| Puckführung | groß | +2.8 (12 %) | +1.8 ± 0.7 (12 %) | groß | 13.2 % | 12.7 % |
| Beweglichkeit | klein | +2.5 (11 %) | +1.5 ± 0.7 (10 %) | klein | 11.1 % | 10.7 % |
| Nervenstärke | klein | +1.2 (5 %) | +1.3 ± 0.5 (8 %) | klein | 6.8 % | 7.3 % |
| Schussgenauigkeit | groß | +3.4 (14 %) | +1.2 ± 0.6 (8 %) | klein ↓ | 10.4 % | 9.0 % |
| Spielintelligenz | groß | +0.9 (4 %) | +1.2 ± 0.8 (8 %) | klein ↓ | 7.5 % | 10.3 % |
| Stockcheck | klein | +0.9 (4 %) | +1.2 ± 0.7 (8 %) | klein | 6.1 % | 7.4 % |
| Antizipation | klein | +0.7 (3 %) | +1.0 ± 0.7 (6 %) | klein | 5.8 % | 6.5 % |
| Disziplin | klein | +0.6 (3 %) | +0.8 ± 0.4 (5 %) | klein | 6.1 % | 0.0 % |
| Schusskraft | klein | +0.3 (1 %) | +0.7 ± 0.3 (4 %) | klein | 4.2 % | 4.2 % |
| Kraft | klein | +0.9 (4 %) | +0.6 ± 0.7 (4 %) | klein | 3.3 % | 4.0 % |
| Laufen | groß | +2.2 (9 %) | +0.6 ± 0.8 (4 %) | klein ↓ | 4.4 % | 8.3 % |
| Körpercheck | klein | +0.7 (3 %) | +0.5 ± 0.6 (3 %) | kein ↓ | 2.4 % | 1.7 % |
| Passen | groß | +0.4 (2 %) | +0.4 ± 0.7 (3 %) | kein ↓ | 2.9 % | 2.7 % |
| Einsatz | klein | +3.8 (16 %) | +0.4 ± 0.7 (3 %) | kein ↓ | 3.1 % | 3.6 % |
| Bully | groß | +0.5 (2 %) | +0.3 ± 0.6 (2 %) | kein ↓ | 0.0 % | 0.8 % |
| Schüsse blocken | klein | -0.2 (1 %) | +0.1 ± 0.2 (1 %) | kein ↓ | 1.2 % | 0.3 % |
| Führung | kein | +0.0 (0 %) | +0.0 ± 0.0 (0 %) | kein | 0.0 % | 0.0 % |
| Ausdauer | klein | -0.2 (1 %) | -0.0 ± 0.3 (0 %) | kein ↓ | 0.2 % | 0.0 % |

Summe der Wirkungen Sturm: neu 15,7 Punkte (alt 23,6). Kleiner, weil die Stärkekurve mit P-29 flacher ist (+1 Stärkepunkt 65,7 % statt 75,2 %).

## Befunde

1. **Die Wirkungskarte taugt als Werkzeug zum Einstellen.** Anteile Messung gegen Karte: Korrelation 0,88 (Stufe ±1 Streuung) bzw. 0,89 (Stufe ×2); 15 von 19 Klassen gleich; größte Abweichung im Anteil 5 Punkte. Die Stufe ±1 Streuung ist mit P-29 verrauscht (Spanne ± 0,6–0,8 Punkte bei Wirkungen von 0,5–2); die Stufe ×2 bestätigt das Bild.
2. **Wo die Karte daneben liegt:** Disziplin fehlt in der Karte (wirkt über Strafen, gemessen 6 %); Laufen überschätzt (Karte 8 %, gemessen 4 %), Spielintelligenz überschätzt (10 % gegen 7,5 %). → O-75.
3. **Gegen das Soll:** 9 von 19 Klassen stimmen (vorher 5). Einsatz ist nicht mehr überstark (16 % → 3 %). Zu schwach: Passen (3 %), Bully (≈ 0), Laufen (4 %), Schussgenauigkeit (8 %), Spielintelligenz (8 %) – alle Soll groß. Zu stark: Stellungsspiel im Sturm (11–14 %, Soll klein).
4. **Ursache für die Rangfolge (aus der Karte):** Ein gewonnenes Duell im Drittel ist ≈ 0,05 Tore wert; die Bedrängnis beim Schuss wirkt dagegen direkt auf die Torchance (Faktor `K_G`) und ist je Ereignis rund 15-mal so viel wert. Wer in der Bedrängnis steht (Schütze: Puckführung, Beweglichkeit; Deckender: Stellungsspiel, Stockcheck), bekommt viel Wirkung; Passen kommt nur in Pass-Duellen vor. Probe mit der Karte: Verschieben von `K_G` nach `K` (K 0,05/K_G 0,06 bzw. 0,07/0,05) hebt vor allem Spielintelligenz und Laufen, Passen nur auf ≈ 4 %.

## Weiter

Schnelle Schleife (E2.9): Abweichungen einzeln mit Matthias, je Änderung Wirkungskarte; große Messung erst zum Einfrieren.
