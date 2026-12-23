# T-14 Schicht 4, Lauf 1 – Auswertung

Lauf `t14-s4-l1` (Laptop, 22./23.12.2026), Code `t14-runde` bc550e6, 8 Welten × 11 Saisons, vier Stände, jeder mit seinem direkten Vorgänger verglichen (gleiche Startwerte, gepaart über die Welten). Dauerprüfungen in allen Ständen ohne Befund. Zeilen je Stand: `schicht4.md`. Rohdaten: Laptop `phm\hm-t14s4-bc550e6\sim-ergebnisse\t14-s4-l1` (`detail/` = Spiele, Wochen, Spieler, Geld, Endwelt).

## Wirkung je Stand

| Stand gegen Vorgänger | Zeilen über der Zufallsgrenze (|t| > 3,5; durch Zufall etwa 4) | Was sich ändert |
|---|---|---|
| `s4-regeln` gegen online | 3 | Liga 3: Saisonziel erreicht 53,7 → 67,4 % (Achtelfinale zählt jetzt), Jobgefahr 26,3 → 21,3 % (jetzt im Ziel) |
| + `s4-startwelt` | 14 | Startwelt: Schwächster 1,72 / 1,36 / 1,79 → 1,46 / 1,22 / 1,02; Rahmen 3,85 / 3,52 / 5,20 → 3,21 / 3,18 / 3,51 zu 1; Stärke-Drift Liga 3 0,98 → 0,79 |
| + `s4-favoriten` (`MOOD.REACT_UP` 19 → 12) | 16 | Liga 1 mehr Tore (+0,13), mehr 40+-Punkte-Spieler (+2,4), mehr Torhüterwechsel (+1,1); Siegchance +1 Stärkepunkt +0,6 bis +1,5 Punkte (nur Liga 3 klar über dem Rauschen). **Kein** Gewinn bei Playoff-Überraschungen und Titelchance |

## Über alle Stände (4 × 80 Saisons)

- **Playoff-Serien des schlechter Platzierten:** 32,6 / 36,2 / 33,7 % (Ziel 20–30 / 22–34 / 22–34). Ein einzelner Stand streut um etwa ± 4 Punkte; Unterschiede zwischen den Ständen sind Zufall.
- **Playoff-Spiele folgen der Stärke** ähnlich wie Hauptrundenspiele (+1 Punkt: 62–65 % Liga 1, 61–65 % Liga 2, 67–68 % Liga 3; Hauptrunde 63–66 %). Die Ursache liegt im Kader: Zwischen den Gegnern einer Serie liegen im Mittel nur 0,3–0,4 Stärkepunkte zugunsten des besser Platzierten, in etwa 30 % der Serien ist der schlechter Platzierte nominell der Stärkere.
- **Liga 1, Rahmen nach Etat-Rang** (Stand mit neuer Startwelt): Rang 1 nutzt 55 %, Rang 2 62 %, Rang 3 69 %, Rang 14 91 %. Kontostand Rang 1 im Mittel 23,5 Mio. €. Stärke Rang 1 13,25, Rang 5 12,86. Bekannt als O-58 und O-27 (Schicht 5).
- **Saisonziel je Zielart** (nach `s4-regeln`): Titel 31–42 %, Halbfinale 41–52 %, Viertelfinale 71–78 %, Pre-Playoffs 69–80 %, Klassenerhalt 71–84 %. Bei zwei bis vier Vereinen je Zielart ergibt das zwangsläufig rund 66 % im Mittel.
- **Schlusslicht Liga 3 unter 0,7 Punkten:** in 83 % der Fälle ein Neuling aus der Regionalliga. 640 Neulinge: Das schwächste Fünftel hat 27 % des mittleren Gehaltsrahmens, liegt 3,4 Stärkepunkte unter dem Schnitt und holt 0,45 Punkte je Spiel; das stärkste Fünftel hat 60 % und holt 1,04.
- **Titelchance des Stärksten:** Liga 1 und 2 27–29 % (Tabelle 36), Liga 3 16–17 % (zwei Staffeln, ein Titel).
- **Stärke-Drift** Liga 2 +0,7 bis +0,8, Liga 3 +0,8 bis +1,0 in zehn Saisons (Ziel ≤ 0,5) → O-66, Schicht 7.

## Nicht geprüft

- Ob mehr genutzter Rahmen an der Spitze die Playoff-Überraschungen senkt (Schicht 5).
- Zwangsabstieg mit Nachrücker ohne Lizenz (A-80), kam im Lauf nicht gezielt vor.
- `REACT_UP`-Zwischenwerte (nur 19 und 12 gerechnet).
