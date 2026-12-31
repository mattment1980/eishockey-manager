# B-66 und O-151: Wirkungstabelle, Abdeckung und Bauentscheidungen

Stand 31.12.2026 · Zweig `o151-b66` · Entscheidungen von Matthias in `docs/entscheidungen.md`, Auftrag `docs/o151-b66-baubriefing.md`.

## Wirkungstabelle

| Änderung | Stelle | Folge im Spiel | Kennzahl |
|---|---|---|---|
| Vorrang der richtigen Position | `planMarket.ts` (`home`, `suits`) | ausgewogene Kader | KM-15 `ksFew` |
| | | Preise je Position verschieben sich | `ksPayC` … `ksPayRD` (ohne Ziel) |
| | | weniger Kandidaten je Platz | KM-02 belegte Plätze |
| Platzplan nach Position | `slotPlan.ts` `assignByPosition` | weniger Spieler auf fremden Plätzen | KM-16 `ksForeign` |
| gezielt geholt = Platz besetzt | `ClubPlan.seats` | kein Doppelkauf | Test `gebotsgrenzen` |
| Planstärke mit Abzug | `seatStrength` in `squadPlan`, `clubPlan`, `planMarket`; Messung `squads.ts` (`real`) | Ziel und Ausgaben | KM-01, `ksGoalDown` |
| Marktangebot je Platz | `seatSupply` | realistische Pläne | Kaderstärke gegen Plan |
| Ersatz und Auffüllen nach Position | `leavers.ts`, `marketAi.ts`, `squadMinimum.ts`, `transition.ts` | weniger Notlösungen | SP-16 Platzhalter |
| echte U20-Spieler beim Manager | `youth/plans.ts` `fillFromU20` | Lücke kostet ein eigenes Talent | Test `platzplan-positionen` |
| Bietgrenze aus Spielraum und Plan B | `bidLimit.ts` | keine Ausreißer | KM-07, KM-17 `ksOver4`, `ksTopRatio` |
| | | früherer Ausstieg, weniger Wettbewerb | KM-08 |
| Finanzkraft | `financialPower` | Abstand zwischen Reich und Arm | Schere, Dynastien, Meister |
| Auswahl nach freiem Geld | `planMarket.ts` `affordable` | einzelne Plätze teurer als geplant | `ksOver` |
| Talent zählt mit | `candidateValue` | Talente und Stars | `ksPayYoung`, `ksPayStar` (ohne Ziel) |
| Entschädigung zehrt am Aufpreis | `bidLimit` | nie unter Marktpreis | Test `bietregel` |

## Selbst entschieden (Claude, Auftrag Matthias 31.12.2026: „ohne weitere Rückfragen“)

1. **Notlösung im August:** Passt niemand auf den Platz, gilt der Vorrang der richtigen Position nur, solange deren Bester höchstens 0,5 Punkte (`RANGE`) schwächer ist als der Beste überhaupt.
2. **Lücken:** Fehlt einer Gruppe genau ein Spieler, gehört die Lücke der Position, der jemand fehlt, nicht der stärksten Reihe.
3. **Schutz vor Doppelkauf** steht als freiwilliges Feld `seats` am Kaderplan und gilt für die Saison dieses Plans.
4. **Marktpreis als Untergrenze:** Es zählt der volle Marktpreis, nicht die schon gesunkene Forderung. Die Ausbildungsentschädigung zehrt nur am Aufpreis.
5. **„Irgendwen zum kleinsten Preis“** zählt immer als Plan B (bei einem Austausch auch der alte Spieler). Sonst gäbe es ohne Kandidaten keine Grenze.
6. **Vergleichsvereine** nutzen die vorhandene Spanne `RANGE` (0,5), keine neue Zahl.
7. **Lange Verletzte:** Der Ersatz kommt auf der Position des Verletzten, nur unter der Mindestbesetzung zählt die am dünnsten besetzte.

## Nicht geprüft

- Der Manager-Teil (U20) kommt im Lauf nicht vor, nur im Test.
- Mehrere eigene Gebote können denselben Plan B zählen.
- Zieht der Verein im Mai neu Bilanz, sind Spieler mit noch offenem Gebot im neuen Plan nicht auf ihrem fremden Platz vermerkt; das nächste Kaufen setzt sie wieder dorthin.
- DEL-Werte für die neuen Kennzahlen sind nicht recherchiert; die Ziele stammen aus Startwelt und Falldaten.
