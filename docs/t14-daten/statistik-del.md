# T-14 – Statistik-Abgleich mit der DEL (O-81)

Stand 19.12.2026, Begleit-Chat. Reine Messung, kein Code. Quelle: penny-del.org, Statistik je Saison, Hauptrunde
(Teamstats „Schüsse“, „Team Play“, „Defensive“, „Strafen“, „Special Teams“; Playerstats „Basis“). Werte je **Team und Spiel**,
sofern nicht anders angegeben. 2022/23 mit 15 Teams und 56 Spielen, sonst 14 Teams und 52 Spiele.

## 1 DEL-Referenz

| Kennzahl | 2022/23 | 2023/24 | 2024/25 | 2025/26 | Band (Vorschlag) |
|---|---|---|---|---|---|
| Schussversuche gesamt (S+) | 53,0 | 52,5 | 52,1 | 51,5 | 50–54 |
| Schüsse aufs Tor (SOG) | 29,4 | 28,6 | 28,9 | 28,5 | 28–30 |
| Anteil aufs Tor an allen Versuchen | 55,5 % | 54,5 % | 55,5 % | 55,3 % | 53–57 % |
| Corsi bei 5 gegen 5 (CF) | 41,4 | 40,2 | 40,7 | 40,4 | Info |
| Geblockte Schüsse (eigene Blocks) | 9,2 | 10,1 | 9,5 | 9,4 | 9–10,5 |
| Kleine Strafen (2 Min.) | 3,38 | 3,97 | 3,64 | 3,63 | 3,4–4,0 |
| Strafminuten gesamt (inkl. 5/10/20 Min.) | 8,5 | 9,6 | 9,7 | 9,4 | Info |
| Überzahl-Gelegenheiten | 2,81 | 3,29 | 2,99 | 2,95 | 2,8–3,3 |
| Überzahlquote (Liga) | 21,4 % | 18,3 % | 21,7 % | 21,4 % | 18–22 % |
| Vorlagen je Tor | 1,71 | 1,69 | 1,72 | 1,74 | 1,65–1,8 |

Schussquote und Fangquote folgen daraus: rund 6,0 Tore auf rund 57 Schüsse aufs Tor je Spiel ≈ 10 % Schussquote,
Fangquote ≈ 90 % (Ziel im Labor 90,2–91 %).

**Verteilung der Scorer (Hauptrunde, ganze Liga)**

| Kennzahl | 2022/23 (56 Sp.) | 2023/24 | 2024/25 | 2025/26 | Band (Vorschlag, 52 Sp.) |
|---|---|---|---|---|---|
| Topscorer, Punkte (Top 5) | 60, 60, 58, 56, 56 | 52, 50, 50, 48, 47 | 73, 71, 62, 52, 49 | 65, 63, 60, 58, 55 | Bester 55–75 |
| Ø Punkte der Top 10 | 56,3 | 47,5 | 54,6 | 55,5 | 47–57 |
| Spieler mit 50+ Punkten | 12 | 3 | 4 | 9 | 3–10 |
| Spieler mit 40+ Punkten | 35 | 20 | 27 | 27 | 20–30 |
| Torjäger, Tore (Top 5) | 31, 27, 27, 24, 24 | 27, 23, 23, 22, 21 | 37, 27, 27, 26, 26 | 32, 32, 27, 23, 23 | Bester 27–37 |
| Spieler mit 20+ Toren | 19 | 15 | 15 | 12 | 12–19 |
| Anteil der Tore von Verteidigern | 16,1 % | 16,3 % | 16,2 % | 18,1 % | 15–19 % |
| Bester Verteidiger, Punkte (Top 3) | 45, 45, 43 | 46, 43, 38 | 49, 48, 46 | 50, 50, 43 | Bester 45–50 |

## 2 Spiel heute (Labor Liga 1, `t14-daten/L2d/liga1-tag0.md`, Stand vor dem Einfrieren)

| Kennzahl | Spiel | DEL-Band | Lage |
|---|---|---|---|
| Schüsse aufs Tor je Team | 28,5 | 28–30 | passt |
| Überzahlquote | 18,5 % | 18–22 % | am unteren Rand |
| Strafminuten je Team | 6,8 | kleine Strafen 3,4–4,0 (≈ 6,8–8,0 Min.) | am unteren Rand |
| Tore ins leere Tor je Spiel | 0,31 | – | – |
| Schussversuche, Blocks, daneben, Vorlagen je Tor, Scorer-Verteilung | **nicht ausgewertet** | siehe oben | offen |

## 3 Nächster Schritt

Die Engine zeichnet alle Größen auf (`engine/k08/record.ts`: Versuche, aufs Tor, daneben, geblockt, Blocks, Checks,
Bullys; Tore und Vorlagen je Spieler). In den abgelegten Laufdaten (`L2d/*.jsonl.gz`, `Q2/`) stehen sie nicht.
Für Abschnitt 2 braucht es deshalb eine kleine Auswertung einer gespielten Saison (Vorschlag: eine Welt, eine Saison,
alle drei Ligen; nur lesen, kein Code nach `main`).
