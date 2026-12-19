# T-14 Schicht 2 – Ergebnistabelle gemeinsamer Lauf (19.12.2026)

Welt-Lauf 4 Welten × 4 Saisons, Basis + 8 Varianten (gepaart), Stand `t14-runde` f8e3e40 (E2.34–E2.40); Spiel-Labor neutral Tag 39.
Rohdaten: `ziele.csv` (Basis), `varianten.txt` (alle Varianten je Kennzahl, `*` = echt unterscheidbar), `lauf.log`, `spiel-labor.log`.
Ampel: 🟢 im Band, 🟡 knapp daneben, 🔴 deutlich daneben. Werte vorher = Standardbericht S2std.

## A Spielbild und Ausgeglichenheit
| Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|
| Tore je Spiel | 5,7–6,4 | 6,05 🟢 | 6,08 🟢 | 6,00 🟢 | halten |
| Spiele mit 10+ Toren | ≤ 10 % | 9,7 🟢 | 10,2 🟡 | 8,9 🟢 | beobachten; `thr2` treibt auf 11,5 (L2) → `thr` verwerfen |
| Verlängerung | 20–25 % | 20,4 🟢 | 21,1 🟢 | 20,7 🟢 | halten |
| Heimsiege | 55–60 / 54–60 / 54–60 % | 55,9 🟢 | 56,0 🟢 | 55,8 🟢 | halten |
| 1 Tor / 3+ Tore Unterschied | 41–47 / 33–39 % | 44,7 / 34,6 🟢 | 43,7 / 34,4 🟢 | 44,9 / 33,6 🟢 | halten |
| 6+ Gegentore · Torhüterwechsel | 4–10 · 6–12 % | 8,1 · 12,0 🟢 | 8,1 · 11,2 🟢 | 7,6 · 10,4 🟢 | beobachten (Wechsel L1 am Rand) |
| Fangquote | 90,2–91 % | 89,6 🟡 | 89,5 🟡 | 89,5 🟡 | schlechter als vorher (90,1); mit Schussquote lösen (B) |
| Siegchance +1 / +3 Punkte (Welt) | 64–66 / 85–88 % | 64,3 / 85,4 🟢 | 63,2 / 83,4 🟡 | 65,7 / 87,5 🟢 | ✓ E2.35 wirkt (Labor L1 65,6 / L3 64,1); `k120` nicht nötig |
| Top 4 gegen Bottom 4 | 74–80 % | 80,7 🟡 | 76,4 🟢 | 77,8 🟢 | beobachten; `k120` senkt es nicht |
| Verschiedene Meister | ≥ 4 in 10 Saisons | 3,0 (in 4 Saisons) | 4,0 | 4,0 | bei 4 Saisons nicht vergleichbar (höchstens 4 möglich); im nächsten 6-Saisons-Lauf prüfen |

## B Schuss-Kette
| Prüfkriterium | Soll | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|
| Schussversuche je Team | 50–54 | 52,6 🟢 | 52,4 🟢 | 51,8 🟢 | ✓ E2.36 (vorher 48/46/47) |
| Anteil aufs Tor | 53–57 % | 53,3 🟢 | 52,9 🟡 | 53,3 🟢 | ✓ (vorher 59–60) |
| Geblockte Schüsse je Team | 9–10,5 | 9,0 🟢 | 9,1 🟢 | 8,5 🟡 | ✓ weitgehend (vorher 8,4/7,4/7,7) |
| Schüsse aufs Tor je Team | 28–30 / 30–32 / 30–32 | 28,0 🟢 | 27,7 🔴 | 27,6 🔴 | `thr1/thr2` nur +0,5–0,8 und 10+ steigt → verwerfen; Entscheidung nötig |
| Schussquote | 9,5–10,5 / 9–10,5 | 10,9 🟡 | 11,0 🟡 | 10,9 🟡 | gleiche Ursache wie Fangquote: zu wenige Schüsse aufs Tor je Tor |

## C Strafen und Überzahl
| Prüfkriterium | Soll | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|
| Kleine Strafen je Team | 3,4–4,0 / 3,6–4,0 | 3,07 🟡 | 3,01 🔴 | 3,44 🟡 | `pen` +0,1–0,3, reicht nicht; bleibt bis I-61 (gleichzeitige Strafen) |
| Überzahl-Gelegenheiten | 2,8–3,3 / 3,1–3,3 | 3,04 🟢 | 2,98 🟡 | 3,41 🟡 | `pen` treibt L3 auf 3,52 → `PEN` bleiben lassen |
| Überzahlquote | 18–22 / 19–22 % | 20,3 🟢 | 20,4 🟢 | 19,8 🟢 | ✓ E2.40 |
| Anteil Überzahltore | 20–23 % | 20,3 🟢 | 20,0 🟡 | 22,4 🟢 | ✓ E2.40 |

## D Punkte-Kette
| Prüfkriterium | Soll | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|
| Tore der Verteidiger | 15–19 / 14–16 / 14–16 % | 15,5 🟢 | 16,5 🟡 | 15,0 🟢 | ✓ E2.37 `D_SHOOT_IN` 0,3 (`dschuss04` → 18,6–19,2 🔴) |
| Vorlagen je Tor | 1,65–1,8 | 1,57 🟡 | 1,57 🟡 | 1,57 🟡 | `ENTRY_CHAIN` wirkt kaum (`kette1` 1,55) → andere Ursache suchen |
| Topscorer | 55–75 / 65–80 / 65–80 | 79,8 🟡 | 75,6 🟢 | 76,8 🟢 | **neues Problem:** Tore wandern zu den Top-Stürmern |
| Ø Punkte Top 10 | 47–57 / 57–64 / 57–64 | 62,3 🔴 | 61,2 🟢 | 58,4 🟢 | wie Topscorer |
| 50+ Punkte | 3–10 / 8–19 / 8–19 | 14,2 🔴 | 13,3 🟢 | 10,5 🟢 | wie Topscorer |
| 40+ Punkte | 20–30 / 28–33 / 28–33 | 32,1 🟡 | 29,9 🟢 | 26,5 🟡 | wie Topscorer |
| Torjäger | 27–37 / 35–38 / 35–38 | 36,9 🟢 | 37,6 🟢 | 37,8 🟢 | ✓ (vorher 31/34/32) |
| 20+ Tore | 12–19 / 18–22 / 18–22 | 21,9 🔴 | 20,8 🟢 | 19,4 🟢 | L1 zu viele |
| Bester Verteidiger | 45–50 / 44–56 / 44–56 | 50,4 🟡 | 52,3 🟢 | 44,5 🟢 | halten |

## E Eiszeit
| Prüfkriterium | Soll | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|
| Stürmer Ø Top 3 | 20–22 / 22–24 / 22–24 min | 22,4 🟡 | 22,7 🟢 | 22,8 🟢 | ✓ E2.39 (vorher 24,1) |
| Verteidiger Ø Top 3 | 24–26 / 24–28 / 24–28 min | 26,6 🟡 | 26,4 🟢 | 26,7 🟢 | `dpaare` → 25,6–25,7 🟢 übernehmen |
| Mediane Stürmer / Verteidiger | ohne Ziel (strukturell) | 15,1 / 21,3 | 15,3 / 21,0 | 15,0 / 20,9 | Info (I-62) |

## F Spieluhr und Spielende
| Prüfkriterium | Soll | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|
| Bullys je Spiel | 57–60 | 55,5 🟡 | 55,6 🟡 | 55,4 🟡 | `puck` → 59,5 / 58,5 / 59,4 🟢 übernehmen (Tore gleich) |
| Penaltyschießen | 6–11 / 7–10 / 7–10 % | 8,5 🟢 | 9,7 🟢 | 9,2 🟢 | halten |
| Zu-null-Spiele | 5–6 / 5–7 / 5–7 % | 6,2 🟡 | 6,1 🟢 | 5,9 🟢 | beobachten |

## G Ohne Band
| Prüfkriterium | Liga 1 | Vorschlag |
|---|---|---|
| Summenregeln | 0 Verstöße (5.824 / 5.824 / 10.048 Spiele) | ok |
| Momentum gleiches Team / Gegner / Erwartung | 8,9 / 8,9 / 9,7 % | ok (E-A2) |
| Tore je Drittel · je Reihe | 31/31/36 % · 38/30/20/13 % | plausibel |
| Leeres Tor · Penalty-Trefferquote · Checks | 0,26 · 36 % · 16 | plausibel |

## Nicht geprüft
- Verschiedene Meister über 10 Saisons (Lauf hatte 4).
- Taktik-Kreuztabelle mit neuem Stand.
- Wirkung B-34 (`K_G` Anzeige, Schicht 8 Teil 2).
