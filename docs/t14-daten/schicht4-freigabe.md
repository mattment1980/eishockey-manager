# T-14 Schicht 4 „Saison und Liga“ – Freigabevorlage

**Freigegeben und online** (Matthias, 23.12.2026, 11:19).

Stand 23.12.2026, Zweig `t14-runde`. Grundlage: Abdeckungsliste (`abdeckung-schicht4.md`, Gegenprüfung `abdeckung-schicht4-pruefung.md`), Lauf 1 (`S4-l1/`), Bestätigungslauf (`S4-l2/`), Entscheidungen E4.1–E4.27.

## 1 Was sich im Spiel ändert

| Kennung | Änderung | Wert vorher → jetzt | Entscheidung |
|---|---|---|---|
| S4-01 | Playoff-Erfolg zählt nach gespielter Runde (Achtelfinale der Liga 3 zählt); Nachrücker: Meister, zweiter Finalist, dann Punkte, der erste mit Lizenz | `LEAGUE_T14` aus → an | E4.11, E4.16 |
| S4-02 | Startwelt ausgeglichener: 14 Hallengrößen | reichster zu ärmstem Gehaltsrahmen 3,9 / 3,5 / 5,2 → 3,2 / 3,2 / 3,5 | E4.14, E4.15 |
| S4-03 | Strengere Saisonziele nach Kaderrang | Halbfinale 3–4 → 3–5, Viertelfinale 5–6 → 6–8, Pre-Playoffs 7–10 → 9–11 | E4.21 |
| S4-04 | Zielplätze passend dazu | Halbfinale 3 → 4, Viertelfinale 6 → 8 | E4.22 |
| S4-05 | Größere Hallen für Neulinge aus der Regionalliga | 1.500–2.300 → 2.000–2.800 Plätze | E4.23 |
| S4-06 | Prämientabelle und Aufstiegschance nach Messung; Staffeln teilen sich einen Titel | Titel Rang 1 36 → 30 %, Liga 3 15 % | E4.24 |
| S4-07 | Klassenerhalt ohne Lizenz-Aufsteiger richtig (B-36), Nachrücker nach Zwangsabstieg (A-80), 72 Städte (A-81), Tabelle robust (O-64) | – | E4.16, E4.17 |
| S4-08 | Transferfenster-Meldungen (A-72), Karte Aufstiegslizenz (A-82), Zielnamen (B-37), alle Absteiger (B-38) | – | E4.11, E4.17 |
| S4-09 | Saisonziel knapp verfehlt kostet weniger Vertrauen | 7 → 3 | E4.25 |

## 2 Zeilen der Abdeckungsliste, die nicht grün sind

| Zeile | Wert (Lauf 2) | Ziel | Wohin |
|---|---|---|---|
| A4 Schlusslicht Liga 1 ab 0,7 Punkten | 60 % (Ø fünf Stände 69 %) | ab 70 | Zufall an der Grenze; Endlauf |
| A7 Siegchance +1 / +3 | 62,6 / 63,1 / 66,2 · 82,4 / 83,4 / 88,2 % | 64–66 · 85–88 | Schicht 2, eingefroren; Endlauf |
| A8 Playoff-Überraschungen | 31 / 37 / 33 % | 30 / 34 / 34 | Schicht 5 (O-58) |
| A9 Pre-Playoffs Liga 2, 3 | 38 / 37 % | 40–60 | knapp; Endlauf |
| A14 Stärke-Drift Liga 2, 3 | 0,76 / 0,81 | ≤ 0,5 | Schicht 7 (O-66) |
| A15 Scorer-Spitze | Top 10 58 / 61 / 56; 20+ Tore Liga 3 15 | 47–57 / 57–64; 18–22 | Schicht 5 (O-83) |
| A26 Jobgefahr Liga 2, 3 | 26 / 30 %, danach E4.25 | 10–25 | nachmessen im ersten Lauf der Schicht 5 |

Übrige Zeilen des Vollberichts außerhalb des Ziels haben sich gegenüber dem Vorgängerstand höchstens geringfügig verändert (z. B. Vereine mit Verlust Liga 3 50 → 51 %) und gehören zu anderen Schichten: Wirtschaft und Auslastung (6), Gehaltsrahmen und Personalkosten (5), Spielstatistik (2), Frische und Zuspitzen in Liga 2 und 3 (3).

## 3 Nicht geprüft

- **Jobgefahr nach E4.25:** nur gerechnet (14 / 25 / 28–29 %), kein Welt-Lauf danach.
- **Gekippte Vereine ohne neue Krise, Liga 3:** 68 → 51 % (Ziel ab 70). Wenige Fälle; möglicherweise Folge der strengeren Ziele. Nachmessen in Schicht 5.
- **Zwangsabstieg mit Nachrücker:** kein Fall in den Läufen, nur Tests.
- **Spiele mit Manager über mehrere Saisons:** Läufe nur mit KI-Vereinen. Lizenzkarte, Zielnamen, Öffnung des Transferfensters und beide Absteiger der Liga 3 im Browser gesehen; Vorwarnung und Wechselschluss nur per Test.
- **Neulinge und Städte** über mehr als 11 Saisons.
- **Playoff-Einnahmen im Etat** bleiben zu vorsichtig (A-84, Schicht 6).
- **Endlauf-Toleranz 5 Punkte** der Prämientabelle (E4.12): erst im langen Endlauf.

## 4 Einfrieren und Deploy

`check:full --save` (neue Fingerabdruck- und Kennzahlen-Basis), Git-Tag nicht gesetzt (Zugang gesperrt), Kennung steht im CHANGELOG, Rücksprungzweig auf den Stand davor. Gesperrt für die nächsten Schichten: `PLAN.GOAL_RANKS`, `PLAN.GOAL_PLACE`, `BOARD.NEAR_MISS`, `NEWCOMER_HALL`, Hallen der Startwelt. Ausnahme: `FINE.*_CHANCE` und `OUTLOOK` werden nach Schicht 5 nachgezogen.
