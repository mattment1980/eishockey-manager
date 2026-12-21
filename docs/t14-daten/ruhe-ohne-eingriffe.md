# Ruhe im Verein – Laborvariante „ohne Eingriffe“ (T-14 S3 Punkt 5, 21.12.2026)

Code `t14-runde` c3d4615. Aufruf: `pnpm tsx scripts/t14/ruhe-zerlegung.ts <welt> <saisons> p7-fans-vorstand ohne-eingriffe`.

## Grundsatz (Matthias 21.12.2026)
In einer ungesteuerten Zufallswelt liegt **jeder Teil der Ruhe für sich** im Schnitt bei ±0 (nicht nur die Summe). Eine Regel, die dort nicht 0 ergibt, ist einseitig gebaut.

## Ablauf (Matthias 21.12.2026, 21:48; ersetzt den Plan im Start-Briefing)
1. **Lauf 1 ohne Eingriffe** mit vollem Bericht (8 Welten × 4 Saisons, Basis = `p7-fans-vorstand`) und Zerlegung (Welten 11–14)
2. **Vorlage 1 Grundlinie:** Gegenstücke (bringen den Schnitt je Wert auf ±0; Negatives nicht abschwächen, sonst sterben Spiralen) und Dämpfer an den Rändern (2 Niederlagen in der Euphorie wiegen schwerer, 2 Siege in der Krise bringen mehr – Stoß, kein Reset; Struktur entscheidet mit) → bauen → **Lauf 2** (±0 je Wert **und** weiter Kipp-Phasen in allen Ligen)
3. **Vorlage 2 Führung:** KI-Eingriffe, Gehälter (O-86), Belastungssteuerung nachmessen (A23), Staff-Skala (A24, O-61) → bauen → **Lauf 3** mit KI
4. Überarbeitung (einmal), **Bestätigungslauf**, Gegenprüfung durch zweiten Chat, Freigabe. Abgeschlossen = jede Zeile grün oder bewusst akzeptiert

Lauf 1: `pnpm simlab --welten 8 --saisons 4 --kerne 8 --basis p7-fans-vorstand --name t14-ruhe-l1 p7-fans-vorstand+ohne-eingriffe`; dazu die Zerlegung je Welt 11, 12, 13, 14.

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
