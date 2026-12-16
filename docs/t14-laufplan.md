# T-14 Laufplan – Test- und Kalibrierrunde

Stand 16.12.2026 · Konzept: `docs/t14-testkonzept.md`

## Regeln für alle Läufe

- **Rechenort:** Laptop (Windows, 8 Kerne) nach `laptop-rechnen.md` (Claude-Projekt). Je Code-Stand ein eigener Ordner `hm-t14-<sha>`, nie zwei Läufe gleichzeitig.
- **Dauer:** **höchstens 2 Stunden je Lauf**. Größere Messungen werden geteilt.
- **Freigabe:** Vor jedem Lauf kurz Matthias fragen.
- **Recheneinheit:** 1 Welt-Saison (WS) ≈ 30 s je Kern. 8 Welten × 15 Saisons laufen in ≈ 10 min. Im Spiel-Labor gilt ≈ 25.000 Spiele je Minute.
- **Wechselwirkungs-Check Q** nach jeder Freigabe einer Schicht: 8 × 6, Ampel aller Kennzahlen gegen den Stand vor der Schicht, ≈ 10 min.
- **Haltepunkt (H)** = Ergebnis an Matthias; die nächste Schicht beginnt erst nach seiner Freigabe.

## Vorher

| Lauf | Zweck | Größe | Dauer |
|---|---|---|---|
| L0 | Messung P-27 (Bau-Chat): `check:full`, `simlab spiel` 3 Ligen, `eichen`, Welt 4 × 3 | – | **erledigt 16.12.2026** (Dauerprüfungen ohne Befund) |

## Reihenfolge

| Lauf | Schicht | Zweck | Größe | Dauer | Liest |
|---|---|---|---|---|---|
| **L1** | 1 | Engine-Fundament (T-12 1.1–1.3, 1.5), Rauchlauf Welt 8 × 3 mit `--sichern 1,2`, Affentest 4 × 3 | ≈ 0,5 Mio. Spiele + 36 WS | ≈ 45 min | 1, Standbilder für 4, 5, 8 |
| | | Cloud: Exploit-Sonden, Plattform (Speichern/Laden läuft seit P-27 in `check:full`) | | Minuten | 1 |
| | | **vorher:** B-26, B-27, B-28, A-57 beheben, danach Affentest erneut (≈ 10 min); L2 ff. dürfen parallel laufen | | | 1 |
| **H1** | | Freigabe Fundament | | | |
| **L2** | 2a | Spielerwerte Sturm + Torhüter | ≈ 175 × 10.000 | ≈ 1 h 15 | 2a, 8 |
| **L3** | 2a/8 | Spielerwerte Abwehr + Plätze (M8a) | ≈ 170 × 10.000 | ≈ 1 h 15 | 2a, 8 |
| **H2a** | | Tabelle der Werte; vorher Soll je Wert von Matthias (E2.3) | | | |
| **L4** | 2b | Taktik-Matrizen, 1. Hälfte | ≈ 2,2 Mio. | ≈ 1 h 30 | 2b |
| **L5** | 2b | Taktik-Matrizen, 2. Hälfte, mit Deckel-Variante B24 | ≈ 2,2 Mio. | ≈ 1 h 30 | 2b |
| **L6** | 2b | Einstellrunden Taktik (2 je Lauf, bei Bedarf ein zweiter Lauf) | je ≈ 1 Mio. | ≈ 1 h 20 | 2b |
| **H2b** | | Taktik-Vorschlag | | | |
| – | 2d | DEL-Recherche, drei Hauptrunden, ohne Rechnung | – | – | 2d, 3, 4 |
| **L7** | 2c/2d | Raster Stärkekurve und Torniveau (neutral), danach Kontrolle 3 Ligen | 20–40 Einstellungen × 20.000 × 4 Welten | ≈ 45 min | 2c, 2d |
| **H2cd** | | Einstellung zur Freigabe | | | |
| – | 8 | Anzeige gegen Wirkung und Preis je Typ (Cloud, aus L2/L3 und den Standbildern aus L1) | – | Minuten | 8 |
| **L8** | 8 | Gegenprobe Stärkekurve mit neuen Anzeige-Gewichten | p1/p3 im Labor | ≈ 20 min | 8, 2c |
| **H8**, **Q** | | Freigabe 2 + 8, Wechselwirkungs-Check; **neutraler Prüf-Chat**; **Deploy 1** | | ≈ 10 min | |
| **L9** | 3 | Labor Größe, Welt 8 × 6, ohne P-12, ohne Zustand, ohne Steuerung, Würfeltabelle | ≈ 17 × 20.000 + ≈ 120 WS + Eichung | ≈ 50 min | 3, 8 Teil 2 |
| **H3-1** | | Befund; Entscheidungen O-61, A-54, Abbau P-12 | | | |
| **L10** | 3 | Einstellrunden (2–3 × 8 × 6), bei Bedarf 2c nachstellen | | ≈ 40 min | 3 |
| **H3**, **Q** | | Freigabe 3; P12.ON abbauen (reiner Umbau) | | ≈ 10 min | |
| **L11** | 4 | Welt 8 × 10, Varianten Spreizung (2–3 × 4 × 4), Einstellrunde | | ≈ 40 min | 4 (Vorschau auf 5–7) |
| **H4**, **Q** | | Freigabe 4; **Deploy 2** | | ≈ 10 min | |
| **L12** | 5 | Welt 8 × 10, Strategie-Lauf 3 × 8, Rahmen +15 %, Einstellrunde; Cloud: Wertansatz der KI am Standbild | | ≈ 45 min | 5 |
| **H5**, **Q** | | Freigabe 5 | | ≈ 10 min | |
| **L13** | 6 | Welt mit/ohne P-23, je 8 × 15 (T-15), Einstellrunde 8 × 10 | | ≈ 30 min | 6, Vorschau 7 |
| **H6**, **Q** | | Freigabe 6; P23.ON abbauen (A-56, reiner Umbau) | | ≈ 10 min | |
| **L14** | 7 | Welt 8 × 15, Ursachen der Drift (3 × 4 × 15), Einstellrunde | | ≈ 40 min | 7 |
| **H7**, **Q** | | Freigabe 7 (Q hier mit 8 × 15); **Deploy 3** | | ≈ 10 min | |
| – | 9 | parallel ab P-23: Bildschirmfotos, Befundliste, Korrekturen | keine Rechnung | – | 9 |
| – | 10 | Matthias spielt Saison und Sommer | keine Rechnung | – | 10 |
| – | 11 | neutraler Prüf-Chat Architektur; Korrekturen als reiner Umbau | `check:full --umbau` | Minuten | 11 |
| **L15** | Abschluss | **langer Lauf** 16 × 25, alle Messfühler | 400 WS | ≈ 1 h | alle |
| **H-Ende** | | Freigabe, neue Grundlage `baseline/r1`, **Deploy R-1** | | | |

## Nachtläufe (Matthias 16.12.2026)

Läufe ohne Entscheidung dazwischen dürfen als eine Startdatei über Nacht laufen:

| Nacht | Läufe | Dauer |
|---|---|---|
| 1 | L1 (Labor-Teile und Welt-Rauchlauf) + L2 + L3 Spielerwerte | ≈ 3,5 h |
| 2 | L4 + L5 Taktik-Matrizen | ≈ 3,5 h |

Das Soll je Spielwert (E2.3) braucht es erst zur Auswertung von L2/L3, nicht zum Rechnen. Alle späteren Läufe sind kurz und laufen tagsüber; L15 (Abschluss, ≈ 1 h) auch abends.

## Summe

- Etwa **15–17 Läufe auf dem Laptop**, keiner länger als 2 Stunden. Zusammen grob 16–18 Stunden Rechenzeit.
- Davon die Hälfte in Schicht 2 (Spielerwerte und Taktik sind die großen Matrizen).
- Die Welt-Läufe der Schichten 3–7 sind kurz (je 10–50 min) und eignen sich für schnelle Ursache-Wirkungs-Tests.

## Parallel zur Runde

- **P-24 Oberfläche** (B-16 … B-24, A-52; Pflicht vor Schicht 10) in einem eigenen Chat, ab sofort.
- **Schicht 9** (UI-Chat) ab sofort.

## Offene Messpunkte (Zahlen, die erst die Runde liefert)

- Abstand nominell/real (K3.6) → endgültiges Labor-Ziel der Stärkekurve.
- DEL-Bänder für 10+, Ein-Tor, 3+, Verlängerung, längste Serie, Playoff-Überraschungen.
- Rechenzeit der Welt mit P-23 und P-25 (in L1 gemessen; der Plan passt sich an).
