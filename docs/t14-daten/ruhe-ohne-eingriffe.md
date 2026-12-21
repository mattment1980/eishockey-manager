# Ruhe im Verein – Laborvariante „ohne Eingriffe“ (T-14 S3 Punkt 5, 21.12.2026)

Code `t14-runde` c3d4615. Aufruf: `pnpm tsx scripts/t14/ruhe-zerlegung.ts <welt> <saisons> p7-fans-vorstand ohne-eingriffe`.

## Grundsatz (Matthias 21.12.2026)
In einer ungesteuerten Zufallswelt liegt **jeder Teil der Ruhe für sich** im Schnitt bei ±0 (nicht nur die Summe). Eine Regel, die dort nicht 0 ergibt, ist einseitig gebaut.

## Ablauf (Matthias 21.12.2026, ersetzt den Plan im Start-Briefing)
1. Schalter und Variante bauen (erledigt)
2. Lauf 1 ohne Eingriffe (Welten 11, 12 × 4 Saisons), Vergleich mit P8 (mit KI)
3. Gesamtvorlage 1 Grundlinie → Entscheidung → bauen
4. Lauf 2 ohne Eingriffe: Nachweis ±0 je Teil
5. Gesamtvorlage 2 Eingriffe (Wirkung, Preis, Gegenmittel bei Kippern) → Entscheidung → bauen
6. Lauf 3 mit KI: Kipper 1–2, zurück 70 %, Euphorie
7. voller Lauf, Freigabevorlage

## Aus
| Eingriff | Schalter |
|---|---|
| Rat Psychologe/Co-Trainer | `EVT.AI_P12.ASK_CALM`, `ASK_CALM_COACH` −101 |
| Pressekonferenz, Mäzen-Abend | `EVT.AI_P12.PRESS_BELOW`, `BACKER_BELOW` 0 |
| Termin ohne Anlass | `EVT.AI_TERMIN_CHANCE` 0 |
| Besprechung, Teamabend, Autogrammstunde aus der Lage | `EVT.AI_TERMINE` (neu) |
| Lichtshow, Fan-Tag | `ST.AI_ACTIONS` (neu) |
| Trainerwechsel | `COACH_FIRE.TRUST` 0 |
| Unruhestifter: Auflösung, Freigabe, keine Verlängerung | `TROUBLE_RELEASE.CABIN` −101, `ON_WISH`, `NO_RENEWAL` (neu) |
| Psychologe | `PSYCH_STAFF.AI_SHARE` 0 |
| Sommerlager, Kurz-Trainingslager | `CAMP.AI_ON` aus, `LOAD.AI_CAMPS` 0 |
| Fanbetreuung | `DEGRESSIVE.FANCARE_*` wie „normal“ |
| Preisschritt im Sommer | `PRICE_SEASON.STEP` 0 |
| Neuer Vorstand | `LEAD.RESET_MONTHS` 999 |

## An (bewusst)
Werbedreh und Sponsorenabend (verpasster Pflichttermin kostet 30 Zufriedenheit), Krisengeld ab Stufe 2 (Geldgeber, Spenden, Notprogramm), Antworten auf Anlässe und Playoff-Prämie, Bau der Heimkabine.

## Funktionsprobe (Welt 11, erste Saison, keine Messung)
Mit KI je Verein: Fan-Tag 2,0, Lichtshow 1,0, Autogrammstunde 1,2, Fanclub-Besuch 0,9, offenes Training 0,9, Teamabend 2,4, Gespräch 1,7, Besprechung 1,3. Ohne Eingriffe: alle 0, nur Werbedreh und Sponsorenabend.
Fingerabdruck mit Vorgaben gleich dem Stand davor.
