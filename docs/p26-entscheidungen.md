# P-26 Entscheidungen beim Bau

Stand: laufend, Zweig `p26-engine-korrekturen` · Grundlage `docs/p26-bauanleitung.md`, Aktionsliste `docs/engine-vollpruefung-aktionen.md`.

Matthias hat am 14.12.2026 um 23:34 freigegeben: Claude baut P-26 über Nacht und entscheidet offene Punkte selbst, so wie Matthias entscheiden würde, und prüft dabei streng gegen die Architekturregeln. **Kein Deploy.** Matthias liest die Doku vorher.

Kennzeichnung: **[M]** = Matthias hat entschieden · **[C]** = Claude hat entschieden (bitte prüfen). Jede [C]-Entscheidung hat einen eigenen Commit oder eine eigene Stelle, damit sie sich einzeln zurücknehmen lässt.

## Übersicht

| Nr. | Schritt | Thema | Wer | Kurz |
|---|---|---|---|---|
| E1 | 0 | Psychologen auf dem Staffmarkt zu schwach | [M] | Motivation ist beim Psychologen Hauptwert; neue Basis für den Fingerabdruck vor Schritt 1 |
| E2 | 1 | B17 Heimvorteil | [M] | Variante (b): `HOME_K` ist der einzige Umrechner, `C.HOME` der Rückfall |
| E3 | 1 | B4 `AST_VIS` | [C] | Schalter bleibt stehen, nur `AST_FILL` entfällt |
| E4 | 1 | B9 Tank nie unter 0 | [C] | eine Regel `tankOf` in `team.ts`; der Durchschnitt für den Kommentar in `mood.ts` bleibt unverändert |
| E5 | 1 | B7 Verlängerung aus dem Ligaformat | [C] | 3 gegen 3 oder volle Besetzung; ohne Penaltyschießen weitere Abschnitte bis zum Tor |
| E6 | 1 | B10 Stempel der Würfeltabelle | [C] | alle Spiele des 1. Spieltags aller Ligen, je als Hauptrunden- und Playoffspiel, statt nur einem Einzelspiel |
| E7 | 1 | B11 Doku-Lücken | [C] | nur die neu sichtbaren Tabellen nachgezogen (Spanne und `parameter.md`); die 98 älteren Lücken bleiben in der Inventur |

## Einzelheiten

### E1 Psychologen auf dem Staffmarkt [M]
- **Situation:** Seit P-12 stehen Psychologen auf dem Staffmarkt, allerdings mit Motivation 2–4 (Anzeige) für 1.000 € im Jahr. Bei Trainern liegt der Markt bei 6–12.
- **Complication:** In `data/generator.ts staffMember` war Motivation nur bei Trainern und beim Athletiktrainer Hauptwert. Ein Psychologe bekam immer den Nebenwert (≈ 30 ± 10).
- **Solution / Recommendation:** Motivation zählt beim Psychologen als Hauptwert (eine Zeile). Der Markt liegt danach bei 7 / 9 / 11 / 12 für 11.000–92.000 €.
- **Folge:** Der Fingerabdruck ändert sich, die Kennzahlen bleiben alle ±0. Gegenprobe: ohne die Zeile gleich der alten Basis. Matthias wollte die neue Basis vor Schritt 1 (Variante a). Commits `f2bafe5` und `40ca89a`.

### E2 B17 Heimvorteil [M]
Variante (b): `Game.homeEdge()` ist der eine Ort für den Heimvorteil der Partie (`input.homeEdge ?? C.HOME`). `K08.HOME_K` ist der einzige Umrechner in den Zuschlag im Duell. `C.HOME` ist klar als Rückfall benannt, als Bezug für den Zug „Diva“ und als Grundlage der Testspiele. Anzeige und `season` bleiben unberührt, der Fingerabdruck ist gleich.

### E3 B4: `AST_VIS` bleibt [C]
- **Situation:** `AST_FILL` füllte Vorlagen nur auf, wenn `AST_VIS` aus ist. `AST_VIS` steht auf an, also war der Code tot.
- **Complication:** Ohne `AST_FILL` wird auch der Pfad „`AST_VIS` aus“ zu einem alten Prototyp-Rest. Entschieden war aber nur `AST_FILL`.
- **Recommendation:** Nur das streichen, was entschieden ist. `AST_VIS` bleibt und steht als Hinweis für die Aufräumliste unten. Begründung: Bei Aufräumen über die Entscheidung hinaus fragt Matthias sonst gern vorher. Der Schalter kostet nichts.

### E4 B9: Tank nie unter 0 [C]
- **Situation:** Der Tank wurde an drei Stellen gleich gerechnet (`tank.ts tankOf`, `team.ts refreshSkater`, `mood.ts bigMoments`).
- **Complication:** Eine gemeinsame Regel in `team.ts` könnte `mood.ts` nicht nutzen, ohne einen Import-Kreis zu bilden (`team` importiert `mood`). Der Architekturtest verbietet das.
- **Solution:** (a) eine neue Datei nur für `tankOf`; (b) `tankOf` in `team.ts` für Spielstärke und Ausgabe, `mood.ts` bleibt wie es ist; (c) die Grenze in `mood.ts` kopieren.
- **Recommendation:** (b). Die Grenze wirkt dort, wo der Tank die Stärke bestimmt und ausgegeben wird. In `mood.ts` geht der Tank nur als Durchschnitt in den Kommentar ein, und im Spiel fällt er ohnehin nicht unter 0 (Fitness ≥ 40). (c) wäre eine Kopie, (a) eine Datei mit nur einer Zeile.

### E5 B7: Verlängerung aus dem Ligaformat [C]
- **Situation:** Das Ligaformat beschreibt die Verlängerung (`regularOvertime`: Spieler, Minuten, Penaltyschießen; `playoffOvertime`: Spieler, Minuten, bis entschieden). Die Engine las das nicht, sondern nutzte `K08.OT_MIN` und feste 1200 s.
- **Complication:** Die Engine kennt nur 3 gegen 3 (`overtime3`) und volle Besetzung (`play`). Das Format erlaubt aber jede Zahl und auch „kein Penaltyschießen“.
- **Solution / Recommendation:** `otPeriods(Spieler, Minuten, Anzahl)`: Bei höchstens 3 Spielern 3 gegen 3, sonst volle Besetzung mit Sudden Death. Ohne Penaltyschießen folgen weitere Abschnitte bis zum Tor, sonst gäbe es Spiele ohne Sieger. Playoffs ohne „bis entschieden“: ein Drittel, dann Penaltyschießen. Höchstzahl der Abschnitte ist benannt: `K08.OT_PERIODS_MAX` 12 (vorher die feste 16 als Drittel 4–15).
- **Folge:** Alle Ligen nutzen heute dasselbe Format (5 Minuten 3 gegen 3, Penaltyschießen; Playoffs 20 Minuten 5 gegen 5 bis entschieden), deshalb bleibt alles bitgleich. 4 gegen 4 gibt es in der Engine nicht: Das würde unter „volle Besetzung“ laufen. Das ist genannt, aber nicht gebaut.

### E6 B10: Stempel aus dem Spielverhalten [C]
- **Situation:** Entschieden war (b): Der Stempel kommt aus dem Einzelspiel-Fingerabdruck von `check:full`.
- **Complication:** Ein einzelnes Hauptrundenspiel geht nie in die Playoff-Verlängerung und trifft nur wenige Züge und Taktiken. Eine Änderung genau dort bliebe unbemerkt.
- **Recommendation:** Gleiches Prinzip, aber breiter: Prüfsumme über alle Spiele des 1. Spieltags aller Ligen der Kennzahlen-Welt, je als Hauptrunden- und als Playoffspiel. Das dauert etwa 2 s. Geprüft: Mit `THR` 0,71 ändert er sich, nach den reinen Umbauten nicht. Der Stempel in `calibration.json` ist einmal auf den neuen Wert gesetzt (gleiche Engine wie bei der Eichung, Fingerabdruck unverändert).

### E7 B11: Umfang der Doku-Lücken [C]
Die Inventur zählt jetzt 1.708 Stellschrauben (+31 Tabellen, +7 Schalter). Nachgezogen habe ich die neu sichtbaren Tabellen: Spanne im Kommentar (17 Tabellen) und ein Abschnitt in `parameter.md`. Danach ist die Zahl ohne Doku von 118 auf 98 gesunken (vor B11 waren es 100). Die übrigen 98 älteren Lücken stehen in `docs/stellschrauben-inventur.md`. Sie haben mit T-12 nichts zu tun und gehören eher in die Pflege.

## Hinweise für später (nicht gebaut)
- `K08.AST_VIS` (Schalter, immer an) als Rest des Prototyps abbauen (E3).
- Im Staff gibt es für den Sportdirektor keine Sortierung (B-24 im Backlog, P-24).
