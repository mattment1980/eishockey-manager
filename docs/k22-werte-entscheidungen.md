# K-22: Entscheidungen zu roten und verschlechterten Werten (Matthias 27.12.2026)

Grundlage: Lauf S5-L5, 4 Welten × 12 Saisons. Enthalten sind alle roten Werte (Zieltabelle und `schicht3.md`) und alle 28 Werte mit schlechterer Ampel gegen Schicht 4. Nummern wie in der Auswahlliste. Einzelheiten: `t14-daten/S5-L5/auswertung.md`, `regression.md`.

## Akzeptiert, Ziel angepasst (A-123, `200f1197`, nur Messung)

| Nr. | Wert | Gemessen | Ziel bisher | Ziel neu |
|---|---|---|---|---|
| 7 | Aufgestellte mit Frische im roten Bereich, Liga 3 | 7,6 % | höchstens 5 | höchstens 8 |
| 19 | Tore von Verteidigern, Liga 2 / 3 | 16,5 / 17,1 % | 14–16 | 14–17,5 |
| 23 | Überzahl-Gelegenheiten, Liga 1 / 2 / 3 | 3,3 / 3,4 / 3,5 | bis 3,3 | bis 3,5 |
| 25 | Spieltage mit vier und mehr Verletzten, Liga 3 | 12,4 % | höchstens 12 | höchstens 13 |
| 26 | Bester Torjäger, Liga 3 | 34 | 35–38 | 33–38 |
| 27 | Überzahlquote / Fangquote, Liga 3 | 18,5 / 90,1 % | ab 19 / ab 90,2 | ab 18 / ab 90 |
| 30 | Fitness Liga 2 / Frische Liga 3 | 67,7 / 87,8 % | ab 68 / ab 88 | ab 67,5 / ab 87,5 |

Folge: Die Ziele für Liga 2 und 3 bei 19, 23, 26 und 27 liegen damit weiter weg von den bisherigen Vorgaben.

## Vorläufig akzeptiert, Wiedervorlage vor dem Endlauf (T-14)

| Nr. | Wert | Gemessen | Ziel |
|---|---|---|---|
| 1 | Euphorie-Phasen ab 60 Spielwochen (L1 / 2 / 3) | 12,9 / 6,8 / 6,8 % | höchstens 5 |
| 2 | Euphorie-Phasen ab 40 Spielwochen (L1 / 2 / 3) | 21,6 / 14,6 / 11,5 % | höchstens 10 |
| 4 | Vereine mit Moral-Phase ab 75, Liga 2 / 3 | 1,3 / 0,6 | 2–3 |
| 8 | Ausreißer-Serie, Liga 1 | 13,6 % | höchstens 10 |
| 12 | Gekippte Vereine ohne neue Krise, Liga 3 | 54,5 % | mindestens 70 |
| 14 | Vereine mit Verlust (L1 / 2 / 3) | 55,5 / 50,5 / 57,4 % | höchstens 50 |
| 18 | Schlusslicht ab 0,7 Punkten je Spiel, Liga 1 | 63,6 % | mindestens 70 |
| 20 | Spieler mit 40+ Punkten, Liga 3 | 26,2 | 28–33 |
| 21 | Auslastung, Liga 2 / 3 | 87,1 / 79,2 % | 74–82 / 68–76 |

## Nicht akzeptiert, an den Testchat

Auftrag: `k22-testauftrag-was-fehlt.md`, Teil 4.

| Finding | Nr. | Werte |
|---|---|---|
| O-128 Tore und Punkte in Liga 1 | 5, 10, 11, 13, 16, 17, 22, 24, 28, 29 | 50+ Punkte 16,3 (Ziel 3–10); 40+ Punkte 37,4 (20–30); 20+ Tore 23,6 (12–19); Spiele mit 10+ Toren 12,0 % (≤ 10); Fangquote 89,6 % (90,2–91); Top 10 im Schnitt 62 (47–57); bester Verteidiger 52 (45–50); Schussquote 10,9 %, Liga 2 10,7 % (bis 10,5); Torhüterwechsel 12,3 % (≤ 12); Topscorer 76 (55–75) |
| O-127 Schere in Liga 1 | 3, 6 | Etats +21 %, Spielergehälter +15 % (je ≤ 10) |
| O-129 schwache Kader in Liga 2 | 9 | 1,3 von 14 Vereinen unter dem Klassenerhalt (≤ 1) |
| O-122 Liga 3 macht Verlust | 15 | −0,8 % vom Umsatz (0–2) |

## Nachtrag vor dem Deploy: 18 Werte mit schlechterer Ampel in S5-L6 (Matthias 27.12.2026)

15 davon stehen oben. Neu entschieden, keiner hält den Deploy auf:

| Wert | Schicht 4 → S5-L6 (11 Saisons) | Ziel | Entscheidung |
|---|---|---|---|
| Spiele mit 10+ Toren, Liga 3 | 8,1 → 10,4 % (15 Saisons 10,2) | höchstens 10 | Schicht 5, mit O-128 |
| Siegchance bei +3 Stärke, Liga 3 | 88,0 → 88,6 % (15 Saisons 87,6, grün) | 85–88 | akzeptiert |
| Pre-Playoffs, Sieg des schlechter Platzierten, Liga 1 | 46 → 39 % | 40–60 | vorläufig akzeptiert, im nächsten Lauf ansehen |

**Lücke in dieser Vorlage (gefunden 27.12.2026 nach dem Deploy):** Die 18 Werte stammen aus der Regressionsprüfung, und die enthält die Zeilen aus `schicht3.md` nicht. Nicht vorgelegt wurden deshalb: gekippte Vereine ohne neue Krise in Liga 1 und 2 (S5-L6: 54 und 59 %, Ziel ab 70; bei der Freigabe von Schicht 3 je 77 %). Offen als O-117, Klärung in Schicht 5.
