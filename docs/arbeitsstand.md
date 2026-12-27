# Arbeitsstand – wer arbeitet gerade woran

Jeder Chat (oder Matthias) trägt sich **zu Beginn eines Arbeitsschritts** hier ein und bringt das sofort nach `main`; am Ende des Schritts wieder austragen. **Vor jedem Start zuerst diese Datei lesen.**

- Höchstens **eine** Zeile mit Art „Spiellogik“ (= ein aktives Paket bzw. eine laufende Kalibrierung am Code). Doku, Bilder, Sounds dürfen parallel laufen.
- Eintrag älter als 24 Stunden gilt als vergessen: nicht überschreiben, sondern Matthias fragen.
- Kennung aus `docs/backlog.csv` (P, K, T …).

| Chat / Gerät | Art | Kennung | Arbeitsschritt | Zweig | seit |
|---|---|---|---|---|---|
| Chat Meisterfeier | Oberfläche | P-31 (I-63) | Fragen geklärt, Bilderliste fertig; Umfärbe-Test mit 3 Probebildern bestanden; Fenster und Folien bauen; Pakete 57–60 erzeugt Matthias (kein Code in `core`/`data`/`schema`) | `i63-meisterfeier` | 23.12.2026, 09:35 |
| Runde-Chat T-14 | pausiert (Matthias 23.12.2026, bis K-22 fertig ist) | T-14 (Schicht 5) | Kader und Markt: Schritt 1 Abdeckungsliste, dazu Geldfluss-Analyse und Monatsbuch der KI-Vereine (A-87, Code nur auf dem Zweig, noch kein Lauf) | `t14-runde` | 23.12.2026, 12:35 |
| Bau-Chat K-22 (Schulden) | Spiellogik | K-22, T-14 (Schicht 5) | Ursache der langen Schulden geklärt (`docs/t14-daten/S5-L3/schulden-ursache.md`), Entscheidungen getroffen (L81, L82, B-51; Bau im nächsten Sammelbau). Auftrag 2: Punkte 1–4 entschieden (A-114, A-117, A-118; Topscorer O-83 und Aufsteiger O-126 in Schicht 5 und 6), Gehaltsschere Liga 3 entschieden (A-119), ältere rote Werte entschieden (A-120), alle Punkte entschieden. Wirkungstabelle für den Sammelbau liegt vor (`docs/t14-daten/S5-L3/wirkungstabelle-sammelbau.md`), Gebaut auf `k22-ki` (c8464ce5), volle Testsuite grün. S5-L4 wertlos (B-53). Lauf S5-L5 auf dem Laptop seit 27.12., 11:56 (Probe 1 × 8, dann 4 × 12; `hm-k22-c8464ce5`, Protokoll `k22-l5.log`), danach Auswertung gegen S5-L3 und Schicht 4. Kein Deploy. Alles Offene in `docs/k22-reste.md`. Kein Deploy. Kein Lauf, kein Code nach `main` ohne Matthias’ Ja | `k22-ki` | 27.12.2026, 07:00 |
