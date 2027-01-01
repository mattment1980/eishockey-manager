# T-14 Laufplan – Test- und Kalibrierrunde

Stand 17.12.2026 (Rechenzeiten nach L1 neu geschätzt, O-69) · Konzept: `docs/t14-testkonzept.md`

## Regeln für alle Läufe

- **Rechenort:** Laptop (Windows, 8 Kerne) nach `laptop-rechnen.md` (Claude-Projekt). Je Code-Stand ein eigener Ordner `hm-t14-<sha>`, nie zwei Läufe gleichzeitig.
- **Dauer:** **höchstens 2 Stunden je Lauf**. Größere Messungen werden geteilt.
- **Freigabe:** Vor jedem Lauf kurz Matthias fragen.
- **Recheneinheit (gemessen in L1, 17.12.2026):** Spiel-Labor ≈ **13.600 Spiele je Minute** (10.000 Spiele in 44 s; Plan war 25.000). Welt-Lauf ≈ **5 min je Welt-Saison und Kern** (8 Welten laufen parallel: 8 × N Saisons ≈ N × 5 min; Plan war 30 s). Beim ersten Lauf je Code-Stand rechnet `simlab` die Basis zusätzlich (Zeit × 2). Ursache der langsamen Welt-Läufe (Dauerprüfungen T-10, `--sichern`?) offen → O-49, Schicht 11.
- **Wechselwirkungs-Check Q** nach jeder Freigabe einer Schicht: 8 × 6, Ampel aller Kennzahlen gegen den Stand vor der Schicht, ≈ 1 h (Stand vorher + Stand nachher je ≈ 30 min).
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
| **L2a/b** | 2a | Spielerwerte Sturm + Torhüter, in 2 Teilen | ≈ 175 × 10.000 | je ≈ 65 min | 2a, 8 |
| **L3a/b** | 2a/8 | Spielerwerte Abwehr + Plätze (M8a), in 2 Teilen | ≈ 170 × 10.000 | je ≈ 65 min | 2a, 8 |
| **H2a** | | Tabelle der Werte; vorher Soll je Wert von Matthias (E2.3) | | | |
| **L4a/b** | 2b | Taktik-Matrizen, 1. Hälfte, in 2 Teilen | ≈ 2,2 Mio. | je ≈ 80 min | 2b |
| **L5a/b** | 2b | Taktik-Matrizen, 2. Hälfte, mit Deckel-Variante B24, in 2 Teilen | ≈ 2,2 Mio. | je ≈ 80 min | 2b |
| **L6** | 2b | Einstellrunden Taktik (1 Runde je Lauf, bei Bedarf weitere Läufe) | je ≈ 1 Mio. | je ≈ 75 min | 2b |
| **H2b** | | Taktik-Vorschlag | | | |
| – | 2d | DEL-Recherche, drei Hauptrunden, ohne Rechnung | – | – | 2d, 3, 4 |
| **L7** | 2c/2d | Raster Stärkekurve und Torniveau (neutral), danach Kontrolle 3 Ligen | 20–40 Einstellungen × 20.000 × 4 Welten | ≈ 1 h 25 | 2c, 2d |
| **H2cd** | | Einstellung zur Freigabe | | | |
| – | 8 | Anzeige gegen Wirkung und Preis je Typ (Cloud, aus L2/L3 und den Standbildern aus L1) | – | Minuten | 8 |
| **L8** | 8 | Gegenprobe Stärkekurve mit neuen Anzeige-Gewichten | p1/p3 im Labor | ≈ 40 min | 8, 2c |
| **H8**, **Q** | | Freigabe 2 + 8, Wechselwirkungs-Check; **neutraler Prüf-Chat**; **Deploy 1** | | ≈ 1 h | |
| **L9** | 3 | Labor Größe, Welt 8 × 6, ohne P-12, ohne Zustand, ohne Steuerung, Würfeltabelle | ≈ 17 × 20.000 + ≈ 120 WS + Eichung | ≈ 1 h 45 (knapp) | 3, 8 Teil 2 |
| **H3-1** | | Befund; Entscheidungen O-61, A-54, Abbau P-12 | | | |
| **L10** | 3 | Einstellrunden (höchstens 2 Varianten × 8 × 6 je Lauf), bei Bedarf 2c nachstellen | | ≈ 2 h | 3 |
| **H3**, **Q** | | Freigabe 3; P12.ON abbauen (reiner Umbau) | | ≈ 1 h | |
| – | – | **eingeschoben (Matthias 19.12.2026):** A-69 Vereinslogos als Daten im Import (Schema-Feld `crest`, `crestImage()`), `check:full --umbau` | keine Rechnung | Minuten | – |
| **L11a/b** | 4 | a: Welt 8 × 10 · b: Varianten Spreizung (2–3 × 4 × 4), Einstellrunde | | je ≈ 1 h | 4 (Vorschau auf 5–7) |
| **H4**, **Q** | | Freigabe 4; **Deploy 2** | | ≈ 1 h | |
| – | 5 | **Fahrplan ab 27.12.2026 (Matthias), gilt für alle T-14-Chats:** | | | |
| **K22-B** | 5 | K-22 fertig bauen (Sammelbau 3: Schulden L81, L82, B-51, ggf. O-124), Wirkungsprüfung, Bestätigungslauf, `check:full` (`docs/k22-auftrag-deploy.md`) | 4 × 12 (Welten 2026–2029) | ≈ 1 h | 5 |
| **R-K22** | 5 | Review-Chat prüft K-22 (neutral, liest nur); Befunde anpassen | keine Rechnung | – | 5 |
| **H-K22** | | **Deploy K-22** (vorher `release/vX`). Verschiebungen gegen Schicht 4 gehen bewusst offen online (Entscheidung Matthias, Klärung in H5-R) | | | |
| – | 5 | **Plan für den Rest von Schicht 5** (Vorschlag 27.12.2026): `docs/t14-schicht5-plan.md` | | – | 5 |
| – | 5 | Fehlende Themen von Schicht 5 sammeln (Abdeckungsliste: nicht abgedeckt, rot, offen) und bauen | je nach Thema | – | 5 |
| **H5-R** | 4, 5 | Regression gegen Schicht 4 ansehen und justieren; Wiedervorlage der neun vorläufig akzeptierten Werte spätestens vor dem Endlauf (`k22-werte-entscheidungen.md`); Matthias entscheidet je Zeile: neue Basis oder zurück | aus vorhandenen Läufen, Einstellrunden nach Bedarf | – | 4, 5 |
| – | 5 | **Abnahme planen:** alle Prüfungen der Abnahme durchsehen (Zielzeilen Abdeckungsliste und `analyse.ts`, Dauerprüfungen: behalten, anpassen, streichen); Basen Schicht 2 und 3 nachziehen (A-89); Gegenprüfung durch zweiten Chat, „Nicht geprüft“; Laufumfang und Budget festlegen | keine Rechnung (Basen ggf. ein Lauf) | – | 5 |
| **L12** | 5 | **Abnahmelauf Schicht 5** mit voller Abdeckungsliste und Regression gegen alle Basen darunter | festlegen in der Planung (Richtwert 8 × 11) | ≈ 1 h | 5 |
| **H5** | | Freigabe 5, Basis einfrieren (`docs/t14-daten/basen/`) | | | |
| – | 6, 7 | **Schicht 6 und 7 neu planen** (nach K-22; vor Schicht 6 vollständige Code-Analyse, Testkonzept Schicht 6); Läufe L13, L14 und Haltepunkte H6, H7 werden dabei neu festgelegt | keine Rechnung | – | 6, 7 |
| – | 9 | parallel ab P-23: Bildschirmfotos, Befundliste, Korrekturen | keine Rechnung | – | 9 |
| – | 11 | neutraler Prüf-Chat Architektur; Korrekturen als reiner Umbau | `check:full --umbau` | Minuten | 11 |
| **H-Freeze** | | Freigabe T-14 = **Engine Freeze** (Fingerabdruck = Freeze-Basis), Deploy; Ende von T-14 (Matthias 01.01.2027) | | | |
| – | R-1 | P-16, P-15 mit P-31, P-24, A-93 – je Paket `check:full --umbau` (Freeze-Regel) | | | |
| – | R-1 | **Testreihe T-17** (Spielgefühl, frühere Schicht 10; Karriere T-16; Affentest; KI-Tester; Matthias) | keine Rechnung außer Karriere | – | alle |
| **L15** | R-1 | **langer Lauf** 16 × 25, alle Messfühler, **parallel zur Testreihe** (nach Freeze-Brüchen wiederholen) | 400 WS | ≈ 4 h 20 (über Nacht; einzige Ausnahme von der 2-Stunden-Grenze) | alle |
| **H-Ende** | | finale Abnahme R-1: Bericht L15, Regression gegen Freeze-Basis, Nachkontrolle Architektur, Freigabe, **Deploy R-1** | | | |

**Nacht 1 vorbereitet (17.12.2026, Runde-Chat):** Werkzeug `scripts/t12/varianten-t14.ts` (Zweig `t14-runde` a469412), Wert nur bei einer Position geändert, Stufen ×0,9 · ×1,1 · ±1 Streuung · ÷2 · ×2 · Rand 1 · Rand 200, neutraler Zustand, Liga 1 Spieltag 39, 4 Welten, 10.000 Spiele je Variante (Plätze 20.000). Streuung je Wert und Position aus den Labor-Mannschaften von L1 (`scripts/t12/t14-streuung.json`, typisch ≈ 20 Punkte). Teile: **L2a** Sturm 152 Varianten (≈ 1 h 50) · **L2b** Torhüter 80 (≈ 1 h) · **L3a** Abwehr 152 (≈ 1 h 50) · **L3b** Plätze und Spezialisten 28 (≈ 35 min); zusammen ≈ 5 h 15, je Teil Zeitgrenze 115 min. Laptop `hm-t14s2-a469412`, Startdatei `_t14-nacht1.bat`, Log `t14-nacht1.log`, Ergebnisse `t14-nacht1/phase3-*-neutral/`.

## Nachtläufe (Matthias 16.12.2026)

Läufe ohne Entscheidung dazwischen dürfen als eine Startdatei über Nacht laufen:

| Nacht | Läufe | Dauer |
|---|---|---|
| 1 | L1 (Labor-Teile und Welt-Rauchlauf) + L2 + L3 Spielerwerte | L1 erledigt (≈ 2 h); L2 + L3 ≈ 4 h 20 |
| 2 | L4 + L5 Taktik-Matrizen | ≈ 5 h 20 |

Das Soll je Spielwert (E2.3) braucht es erst zur Auswertung von L2/L3, nicht zum Rechnen. Alle späteren Läufe sind kurz und laufen tagsüber; L15 (Abschluss, ≈ 4 h 20) über Nacht.

## Summe

- Etwa **25 Läufe auf dem Laptop**, keiner länger als 2 Stunden (außer L15). Zusammen grob **40 Stunden** Rechenzeit (Plan vor L1: 16–18 h; neu geschätzt 17.12.2026 nach den Messungen aus L1, O-69).
- Davon die Hälfte in Schicht 2 (Spielerwerte und Taktik sind die großen Matrizen).
- Die Welt-Läufe der Schichten 3–7 dauern je 50 min bis 1 h 15 (eine Welt-Saison ≈ 5 min); für schnelle Ursache-Wirkungs-Tests lieber 4 Welten × wenige Saisons.

## Parallel zur Runde

- **P-24 Oberfläche** (B-16 … B-24, A-52; Pflicht vor Schicht 10) in einem eigenen Chat, ab sofort.
- **Schicht 9** (UI-Chat) ab sofort.

## Offene Messpunkte (Zahlen, die erst die Runde liefert)

- Abstand nominell/real (K3.6) → endgültiges Labor-Ziel der Stärkekurve.
- DEL-Bänder für 10+, Ein-Tor, 3+, Verlängerung, längste Serie, Playoff-Überraschungen.
- Rechenzeit der Welt mit P-23 und P-25 (in L1 gemessen; der Plan passt sich an).
