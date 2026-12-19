# T-14 Schicht 2 – Ergebnistabelle Standardbericht (19.12.2026)

Welt-Lauf 4 Welten × 6 Saisons, Spiel-Labor liga1–3 `--neutral --tag 39`, Live-Abgleich 200 Spiele; Stand `t14-runde` a3cf9b1
(Schicht 8 Teil 1, E2.34). Rohdaten: `ziele.csv`, `bericht.md`, `lauf.log`, `live-abgleich.txt`. Ampel: 🟢 im Band, 🟡 knapp daneben, 🔴 deutlich daneben.

## A Spielbild und Ausgeglichenheit

| Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|
| Tore je Spiel | 5,7–6,4 | 5,94 🟢 | 5,91 🟢 | 5,95 🟢 | halten (Anker) |
| Spiele mit 10+ Toren | ≤ 10 % | 8,8 🟢 | 8,9 🟢 | 9,1 🟢 | halten |
| Verlängerung | 20–25 % (L3 18–25) | 20,8 🟢 | 21,2 🟢 | 20,4 🟢 | halten |
| Heimsiege | 55–60 / 54–60 / 54–60 % | 56,0 🟢 | 56,2 🟢 | 55,3 🟢 | halten |
| 1 Tor Unterschied | 41–47 % | 44,0 🟢 | 44,1 🟢 | 43,4 🟢 | halten |
| 3+ Tore Unterschied | 33–39 % | 33,9 🟢 | 33,7 🟢 | 34,6 🟢 | halten |
| Torhüter mit 6+ Gegentoren | 4–10 % | 6,6 🟢 | 6,8 🟢 | 7,0 🟢 | halten |
| Torhüterwechsel | 6–12 % | 10,1 🟢 | 10,2 🟢 | 10,8 🟢 | halten |
| Fangquote | 90,2–91 % | 90,1 🟡 | 89,7 🟡 | 89,8 🟡 | mit der Schuss-Kette (B), nicht einzeln |
| Siegchance +1 Stärkepunkt | 64–66 % | 61,1 🟡 | 60,0 🔴 | 61,9 🟡 | Schicht 8 (Anzeige, E2.27) |
| Siegchance +3 Stärkepunkte | 85–88 % | 79,4 🔴 | 77,2 🔴 | 81,1 🟡 | Schicht 8 |
| Top 4 gegen Bottom 4 | 74–80 % | 75,3 🟢 | 72,9 🟡 | 75,6 🟢 | beobachten |
| Verschiedene Meister | ≥ 4 | 4,2 🟢 | 5,8 🟢 | 6,0 🟢 | halten |
| Punkte/Spiel Erster − Letzter | 0,9–1,6 | 1,2 🟢 | 1,0 🟢 | 1,5 🟢 | halten |

## B Schuss-Kette

| Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|
| Schussversuche je Team | 50–54 | 48,1 🟡 | 46,1 🔴 | 47,1 🔴 | zuerst: `BLOCK` (0,12) und `MISS` (0,37) anheben – Versuche steigen, Schüsse aufs Tor bleiben |
| Schüsse aufs Tor je Team | 28–30 / 30–32 / 30–32 | 28,6 🟢 | 27,5 🔴 | 28,1 🔴 | Ursache im Code prüfen, warum L2/3 weniger schießen; bei gleichen Toren sinkt dann ihre Schussquote |
| Anteil aufs Tor | 53–57 % | 59,4 🟡 | 59,6 🟡 | 59,7 🟡 | folgt aus Block/Vorbei |
| Geblockte Schüsse je Team | 9–10,5 | 8,4 🔴 | 7,4 🔴 | 7,7 🔴 | `BLOCK` mit den Versuchen |
| Schussquote | 9,5–10,5 / 9–10,5 / 9–10,5 % | 10,4 🟢 | 10,8 🟡 | 10,6 🟡 | folgt aus mehr Schüssen L2/3 |

## C Strafen und Überzahl

| Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|
| Kleine Strafen je Team | 3,4–4,0 / 3,6–4,0 / 3,6–4,0 | 2,95 🟡 | 3,23 🟡 | 3,27 🟡 | erst Code: DEL hat ≈ 0,6 Strafen mehr als Überzahl (gleichzeitige Strafen, 4 gegen 4); fehlt das, als Mechanik vorschlagen, nicht `PEN` heben |
| Überzahl-Gelegenheiten je Team | 2,8–3,3 / 3,1–3,3 / 3,1–3,3 | 2,93 🟢 | 3,20 🟢 | 3,24 🟢 | halten |
| Überzahlquote | 18–22 / 19–22 / 19–22 % | 18,4 🟢 | 18,0 🟡 | 18,1 🟡 | Überzahl etwas stärker (`PP_ADV`/`PP_Q`) |
| Anteil Überzahltore | 20–23 % | 18,2 🔴 | 19,4 🟡 | 19,6 🟡 | wie Überzahlquote; Tore gesamt halten |

## D Punkte-Kette (Scorer)

| Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|
| Tore der Verteidiger | 15–19 / 14–16 / 14–16 % | 22,5 🔴 | 20,8 🔴 | 21,6 🔴 | zweiter Schritt: Schützenwahl (`SHOOT_EXP3`, `PASSER_SHOOT`, Schüsse von der Linie); mehr Blocks von der Linie helfen schon |
| Vorlagen je Tor | 1,65–1,8 / 1,65–1,75 / 1,65–1,75 | 1,55 🟡 | 1,56 🟡 | 1,57 🟡 | `AST1`/`AST2` leicht anheben (+≈ 5 % Punkte) |
| Topscorer | 55–75 / 65–80 / 65–80 | 72,1 🟢 | 74,0 🟢 | 73,4 🟢 | L1 wenig Luft bei mehr Vorlagen |
| Ø Punkte Top 10 | 47–57 / 57–64 / 57–64 | 58,3 🟡 | 58,1 🟢 | 55,6 🟡 | folgt |
| 50+ Punkte | 3–10 / 8–19 / 8–19 | 11,7 🟡 | 10,5 🟢 | 8,3 🟢 | folgt; L1 hängt an Eiszeit Top-Spieler (E) |
| 40+ Punkte | 20–30 / 28–33 / 28–33 | 28,0 🟢 | 26,6 🟡 | 23,1 🔴 | folgt aus mehr Vorlagen |
| Torjäger | 27–37 / 35–38 / 35–38 | 31,1 🟢 | 33,8 🟡 | 31,7 🔴 | folgt aus weniger Toren der Verteidiger |
| 20+ Tore | 12–19 / 18–22 / 18–22 | 14,9 🟢 | 15,9 🔴 | 13,6 🔴 | wie Torjäger |
| Bester Verteidiger | 45–50 / 44–56 / 44–56 | 49,2 🟢 | 43,8 🟡 | 44,8 🟢 | beobachten, darf nicht fallen |

## E Eiszeit

| Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|
| Stürmer Ø Top 3 | 20–22 / 22–24 / 22–24 min | 24,1 🔴 | 24,3 🟡 | 24,0 🟢 | Top-Reihe/Überzahl-Zeit der Top-Spieler senken (`SHIFT_F`, PP-Besetzung) |
| Stürmer Median | 16–16,5 / 17–18 / 17–18 min | 15,2 🔴 | 15,1 🔴 | 15,1 🔴 | erst Messung/Kaderzahl prüfen (12 Stürmer ≈ 15 min rechnerisch; DEL oft 13 F/7 D) |
| Verteidiger Ø Top 3 | 24–26 / 24–28 / 24–28 min | 26,5 🟡 | 26,7 🟢 | 26,5 🟢 | halten |
| Verteidiger Median | 18,5–19,5 min | 21,2 🔴 | 21,0 🔴 | 20,9 🔴 | wie Stürmer-Median (6 D ≈ 20 min rechnerisch) |

## F Spieluhr und Spielende

| Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|
| Bullys je Spiel | 57–60 | 51,4 🔴 | 50,1 🔴 | 51,3 🔴 | mehr Unterbrechungen (`PUCK_STOP`, `FREEZE`, `ICING`); vorher Code prüfen; kostet Spielzeit → Tore halten |
| Penaltyschießen | 6–11 / 7–10 / 7–10 % | 9,2 🟢 | 9,9 🟢 | 9,5 🟢 | halten |
| Zu-null-Spiele | 5–6 / 5–7 / 5–7 % | 6,2 🟡 | 6,3 🟢 | 6,4 🟢 | beobachten |

## G Ohne Band (Plausibilität)

| Prüfkriterium | Liga 1 / 2 / 3 | Vorschlag |
|---|---|---|
| Summenregeln | 0 Verstöße (8.736 / 8.736 / 15.072 Spiele) | ok |
| Momentum: Treffer binnen 2 min nach Tor, gleiches Team / Gegner / Erwartung | 8,8 / 8,8 / 9,5 % (alle Ligen gleich) | ok, keine Torserie (E-A2) |
| Tore je Drittel 1/2/3/Verlängerung | 31 / 30 / 37 / 2 % | plausibel |
| Tore je Reihe 1/2/3/4 | 39 / 30 / 20 / 11 % | plausibel |
| Tore ins leere Tor je Spiel | 0,30 | plausibel |
| Trefferquote Penaltyschießen | 35 % | plausibel (NHL ≈ 30–35 %) |
| Checks · Puckverluste je Team | 15–16 · 41 | plausibel |
| Siege nach 2+ Toren Rückstand | 12 % | plausibel |
| Auszeiten je Spiel | 0,64 | plausibel |
| Live-Anzeige gegen Engine | Eintritte −23 %, Puckverluste +3 %, Strafminuten −4 % | A-66 (Schicht 9) |

## Nicht geprüft

- Taktik-Kreuztabelle mit diesem Stand (Wert aus dem letzten gebündelten Lauf).
- Wirkung von B-34 (`K_G`), kommt mit Schicht 8 Teil 2.

## Nächste Schritte

Ursachen am Code: 1. Schuss-Kette (B), 2. Tore der Verteidiger und Vorlagen (D), 3. Bullys (F), 4. Eiszeit – zuerst Messung (E), 5. Strafen – zuerst Code (C). Je Kette Ursache und Optionen an Matthias, danach einmal gemeinsam rechnen.
