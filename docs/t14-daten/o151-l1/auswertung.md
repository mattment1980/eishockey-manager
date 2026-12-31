# Lauf o151-l1: Positionen (B-66) und Bietregel (O-151)

31.12.2026 · Laptop · Stand `d2640fe9` · 4 Welten (2026–2029) × 12 Saisons × 4 Stände: `vorher`, `nur-positionen`, `nur-bietregel`, beides (= Basis des Laufs).
Alle Zeilen der vier Stände: `vergleich.csv`. Zahlen zu Abschlüssen und Kadern aus den Rohdaten nachgerechnet.

## Wirkung (Rohdaten, alle Ligen)

| | vorher | nur Positionen | nur Bietregel | beides |
|---|---|---|---|---|
| Vereine mit höchstens 2 Spielern auf einer Feldposition | 34,7 % | 5,2 % | 36,7 % | 5,0 % |
| davon höchstens 1 (Fälle von 2.592) | 237 | 5 | 225 | 7 |
| Plätze mit fremder Position | 14,6 % | 4,2 % | 15,0 % | 4,2 % |
| Zusagen über 2× Marktpreis | 0,74 % | 0,95 % | 0,24 % | 0,18 % |
| Zusagen über 4× (Fälle) | 38 von 38.049 | 53 von 37.500 | 16 von 38.145 | 8 von 37.662 |
| höchste Zusage | 11,9× | 13,5× | 12,5× | 6,5× |

Die 5,0 % enthalten die Startwelt, die immer 0 ist. Nach dem Maß des Ziels (ab Saison 2) sind es in Liga 1 / 2 / 3 **5,5 / 5,0 / 5,7 %, alle gelb**. Fremde Plätze in Liga 1: 6,8 %, rot.

Überwachte Zeilen ohne die neuen Kennzahlen: vorher 220 grün, 12 gelb, 2 rot; beides 219 grün, 14 gelb, 1 rot. Insgesamt also kein Gewinn. Dauer- und Regelprüfungen ohne Befund.

*Berichtigt am 31.12.2026 nach der Gegenprüfung (`docs/o151-b66-pruefbericht.md`, Abschnitt 6).*

## Verschlechtert

| Kennzahl | Ziel | vorher | beides | Ursache |
|---|---|---|---|---|
| Preis Stärke 9 gegen Spielerbudget (L1/L2/L3) | 0,85–1,2 | 1,03 / 0,98 / 1,00 | 0,83 / 0,80 / 0,84 | Budgets wachsen, und der Basispreis selbst **fällt**: Saison 3 → 12 bei Stärke 9 um 8 bis 10 %, bei Stärke 10 um 13 bis 14 %; ab 11 stabil. Eine Abwärtsspirale ist nicht ausgeschlossen. Ursache `docs/o151-b66-preise-ursache.md` |
| Geld ohne Verwendung am 1. September, Liga 1 | Richtwert bis 5 % | 4,5 | 7,6 | Bietregel (allein 7,6): eingesparter Aufpreis |
| Spielerbudget genutzt, Liga 1 / Liga 3 | 92–100 % | 95,1 / 96,0 | 92,1 / 92,8 | wie oben |
| Konto am Saisonende gegen den erwarteten Stand (L1/L2/L3) | ±1 % | 0,7 / 1,2 / 0,8 | 1,4 / 1,6 / 1,7 | wie oben |
| Weltschnitt der Stärke, letzte minus erste Saison | ±0,3 | 0,29 | 0,42 | kommt vor allem von der Bietregel (0,38); Liga 1 bleibt gleich, Liga 2 und 3 werden stärker. nach der Gegenprüfung rund +0,07 aus besserer Entwicklung (jüngere Kader), +0,04 aus dem Austausch schwächerer Spieler |
| Stärke-Drift Liga 2 | ±0,3 | 0,08 | 0,33 | wie oben |
| Spieler ab Stärke 13, letzte Saison ÷ Saison 3 | 0,85–1,15 | 1,11 | 1,23 | nicht sicher unterscheidbar |
| Eigengewächse Liga 3 | 1–3 | 1,05 | 0,93 | nicht sicher unterscheidbar; gegen Schicht 5 und 6 gesunken |
| Neuzugänge ab 12 mit zwei Bietern, Liga 1 | ab 50 % | 50,7 | 46,9 | nicht sicher unterscheidbar |
| Konto der vier Reichsten, Liga 1 | 5–20 % | 20,4 | 22,8 | Bietregel allein 26,0; nicht sicher unterscheidbar |

Weitere Ampelwechsel (Aufsteiger Liga 2, Schlusslicht und Etat-Spreizung Liga 1, Spiele mit 3+ Toren Liga 3) liegen in der Messungenauigkeit. Vollständig in `vergleich.csv`.

## Restliche Ausreißer
Alle 8 Zusagen über 4× betreffen Vereine der Liga 1 und Spieler bis 22 Jahre; über 2× sind es 55 von 69. Vermutung: Der Zuschlag für offene U23-Pflichtplätze macht einen jungen Spieler wertvoll, wenn im Juli kaum andere frei sind. Nicht belegt.

## Nicht geprüft
- U20-Spieler beim Manager und Schutz vor Doppelkauf: nur Tests
- mehrere eigene Gebote mit demselben Plan B
- DEL-Werte für die neuen Kennzahlen
- vier Welten: kleine Unterschiede sind nicht sicher
- Gegenprüfung durch einen zweiten Chat
