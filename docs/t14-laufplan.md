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
| – | 5–7 | **ab 27.12.2026 ersetzt durch den Fahrplan unten (Zeilen L12 bis H7 nur noch Stand vorher)** | | | |
| **L12a/b** | 5 | a: Welt 8 × 10 · b: Strategie-Lauf 3 × 8, Rahmen +15 %, Einstellrunde; Cloud: Wertansatz der KI am Standbild | | je ≈ 1 h | 5 |
| **H5**, **Q** | | Freigabe 5 | | ≈ 1 h | |
| **L13a/b/c** | 6 | a: Welt mit P-23 8 × 15 · b: ohne P-23 8 × 15 (T-15) · c: Einstellrunde 8 × 10 | | je ≈ 1 h 15, c ≈ 50 min | 6, Vorschau 7 |
| **H6**, **Q** | | Freigabe 6; P23.ON abbauen (A-56, reiner Umbau) | | ≈ 1 h | |
| **L14a/b/c** | 7 | a: Welt 8 × 15 · b, c: Ursachen der Drift (3 × 4 × 15, auf zwei Läufe), danach Einstellrunde | | je ≈ 1 h 15 | 7 |
| **H7**, **Q** | | Freigabe 7 (Q hier mit 8 × 15); **Deploy 3** | | ≈ 1 h | |
| – | 9 | parallel ab P-23: Bildschirmfotos, Befundliste, Korrekturen | keine Rechnung | – | 9 |
| – | 10 | Matthias spielt Saison und Sommer | keine Rechnung | – | 10 |
| – | 11 | neutraler Prüf-Chat Architektur; Korrekturen als reiner Umbau | `check:full --umbau` | Minuten | 11 |
| **L15** | Abschluss | **langer Lauf** 16 × 25, alle Messfühler | 400 WS | ≈ 4 h 20 (über Nacht; einzige Ausnahme von der 2-Stunden-Grenze) | alle |
| **H-Ende** | | Freigabe, neue Grundlage `baseline/r1`, **Deploy R-1** | | | |

### Fahrplan ab 27.12.2026 (Matthias) – gilt für alle T-14-Chats; ersetzt in der Tabelle oben die Zeilen L12 bis H7

Stand: Schicht 1, 2, 8 (Teil 1), 3, 4 freigegeben und online, 9 erledigt. Schicht 5 läuft über K-22. Reihenfolge ab jetzt:

1. **K-22 fertig bauen** (Bau-Chat K-22, `docs/k22-auftrag-deploy.md`).
2. **Review-Chat** prüft K-22 (neutral, liest nur).
3. **Befunde anpassen**, dann **K-22 deployen** (auf Matthias’ „Deploy“, vorher `release/vX`). Die Verschiebungen gegen Schicht 4 gehen bewusst offen online (Entscheidung Matthias zur Regressionsregel: „verschoben, Klärung in Schritt 6“).
4. **Schicht 5: fehlende Themen sammeln** – was die Abdeckungsliste Schicht 5 noch nicht abdeckt oder was rot/offen ist.
5. **Diese Themen bauen.**
6. **Regression gegen Schicht 4 ansehen und justieren**, wo nötig (`regression.md` des letzten Laufs; Matthias entscheidet je Zeile: neue Basis oder zurück).
7. **Abnahme Schicht 5 planen:**
   - alle Prüfungen der Abnahme durchsehen (Zielzeilen der Abdeckungsliste und von `analyse.ts`, Dauerprüfungen): jede behalten, anpassen oder streichen – einige sind nicht mehr sinnvoll (Matthias);
   - Basen für Schicht 2 und 3 nachziehen (A-89), damit die Regression alle Schichten darunter abdeckt;
   - Gegenprüfung der Abdeckungsliste durch einen zweiten Chat („Was fehlt?“), Abschnitt „Nicht geprüft“;
   - Laufumfang und Laufbudget festlegen.
8. **Abnahmelauf Schicht 5**, Bericht, Freigabe durch Matthias, Basis einfrieren (`docs/t14-daten/basen/`).
9. **Schicht 6 und 7 neu planen** (nach K-22; vor Schicht 6 vollständige Code-Analyse, siehe Testkonzept Schicht 6).

Danach wie geplant: 6 → 7 → 10 → 11 → Abschluss R-1.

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
