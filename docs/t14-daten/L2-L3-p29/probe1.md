# T-14 Schicht 2a – Probe 1 nach E2.10–E2.14 (18.12.2026)

Stand `t14-runde` de0c7c1 (P-29 + E2.10 Pass öffnet den Schuss, E2.11 Laufen in der Bedrängnis, E2.12 Körpercheck in der Bedrängnis, E2.13 Block und E2.14 Abpraller im Maßstab `K_G`, Torhüter-Beweglichkeit leichter).

## A · Kurzmessung Cloud (Spiel-Labor)

`pnpm simlab spiel liga1 --neutral --tag 39 --n 2000 --kerne 2` (4 Welten), 156 s.

| Kennzahl | Wert | Ziel |
|---|---|---|
| +1 Stärkepunkt | 66,7 % | 64–66 (gelb) |
| +3 Stärkepunkte | 89,0 % | 85–88 (gelb) |
| Tore je Spiel | 6,63 | 5,6–6 (rot, Schicht 2d) |
| Verlängerung | 16,7 % | 20–25 (rot) |
| 1 Tor Unterschied | 35,2 % | 41–47 (rot) |
| 3+ Tore Unterschied | 43,6 % | 33–39 (rot) |
| 10+ Tore | 14,1 % | ≤ 7 (rot) |
| Heimsiege | 56,4 % | 55–60 |

Die Stärkekurve ist mit den neuen `K_G`-Kanälen etwas steiler geworden (P-29-Messung des Bau-Chats: 65,7 / 87,5 %, dort ohne `--neutral`). Torniveau und Ergebnisabstände gehören zu Schicht 2c/2d.

## B · Probe Laptop (8 Werte, je 10.000 Spiele gepaart)

`kette.ts phase3-p1 --neutral --kerne 8` (`hm-t14s2c-de0c7c1`, Log `t14-probe1.log`), 20 min. Basis: +1 Stärkepunkt 66,1 %, Tore 6,73. Rohdaten `phase3-p1.jsonl.gz`.

| Wert | Nacht 1b ±1 Streuung | jetzt ±1 Streuung | jetzt ×2 | Nacht 1b ×2 | Karte jetzt (Anteil) | Karte in Punkten* |
|---|---|---|---|---|---|---|
| Sturm Puckführung | +1,8 | +1,6 ± 0,7 | +5,5 ± 1,1 | +7,2 | 9,7 % | 2,4 |
| Sturm Schussgenauigkeit | +1,2 | +1,6 ± 0,6 | +6,2 ± 1,1 | +5,7 | 8,9 % | 2,2 |
| Sturm Passen | +0,4 | +1,4 ± 0,7 | +3,6 ± 1,1 | +1,6 | 5,7 % | 1,4 |
| Abwehr Spielintelligenz | – | +1,1 ± 0,7 | +2,9 ± 1,1 | – | 8,3 % | 0,9 |
| Abwehr Körpercheck | – | +0,7 ± 0,5 | +2,0 ± 1,0 | – | 8,3 % | 0,9 |
| Abwehr Passen | – | +1,3 ± 0,7 | +2,9 ± 1,1 | – | 6,1 % | 0,7 |
| Abwehr Schussgenauigkeit | – | +0,0 ± 0,3 | +1,8 ± 0,9 | – | 6,8 % | 0,8 |
| Abwehr Schüsse blocken | – | +0,3 ± 0,5 | +1,1 ± 0,9 | – | 1,4 % | 0,2 |

\* Tore je Spiel bei +20 aus der Karte × 18,6 (Umrechnung aus der Gegenprobe des Bau-Chats).

## Befunde

1. **Passen wirkt jetzt wirklich:** Sturm ×2 +1,6 → +3,6 Punkte, ±1 Streuung +0,4 → +1,4 (E2.10 greift wie von der Karte vorhergesagt).
2. **Karte und Messung** liegen bei allen 8 Werten innerhalb ≈ 0,8 Punkte (Rauschen der Stufe ±1 Streuung ≈ ± 0,7). Die Karte überschätzt Puckführung und Schussgenauigkeit im Sturm leicht, unterschätzt Abwehr-Passen.
3. **Grenze der Messung:** Mit 10.000 Spielen je Variante lassen sich Klassen um die Schwelle (8–10 %) nicht sicher trennen; dafür bleibt die Karte das Werkzeug, die Messung prüft Größenordnung und Rangfolge.
4. **Stärkekurve** leicht über dem Ziel (66,1–66,7 % statt ≤ 66) → in Schicht 2c über `K_G`/`K` nachstellen.
