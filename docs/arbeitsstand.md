# Arbeitsstand – wer arbeitet gerade woran

Jeder Chat (oder Matthias) trägt sich **zu Beginn eines Arbeitsschritts** hier ein und bringt das sofort nach `main`; am Ende des Schritts wieder austragen. **Vor jedem Start zuerst diese Datei lesen.**

- Höchstens **eine** Zeile mit Art „Spiellogik“ (= ein aktives Paket bzw. eine laufende Kalibrierung am Code). Doku, Bilder, Sounds dürfen parallel laufen.
- Eintrag älter als 24 Stunden gilt als vergessen: nicht überschreiben, sondern Matthias fragen.
- Kennung aus `docs/backlog.csv` (P, K, T …).

| Chat / Gerät | Art | Kennung | Arbeitsschritt | Zweig | seit |
|---|---|---|---|---|---|
| Chat Meisterfeier | Oberfläche | P-31 (I-63) | Fragen geklärt, Bilderliste fertig; Umfärbe-Test mit 3 Probebildern bestanden; Fenster und Folien bauen; Pakete 57–60 erzeugt Matthias (kein Code in `core`/`data`/`schema`) | `i63-meisterfeier` | 23.12.2026, 09:35 |
| Runde-Chat T-14 | pausiert (Matthias 23.12.2026, bis K-22 fertig ist) | T-14 (Schicht 5) | Kader und Markt: Schritt 1 Abdeckungsliste, dazu Geldfluss-Analyse und Monatsbuch der KI-Vereine (A-87, Code nur auf dem Zweig, noch kein Lauf) | `t14-runde` | 23.12.2026, 12:35 |
| Bau-Chat K-22 (neu, übernimmt vom Bau-Chat Schulden) | Spiellogik | K-22, T-14 (Schicht 5) | A-124 bis A-129 gebaut und getestet (`k22-ki`, Wirkungstabelle `docs/k22-wirkungstabelle-a124-a129.md`). Lauf S5-L6 ausgewertet (`docs/t14-daten/S5-L6/auswertung.md`): A-124 und A-125 wirken. A-126 ohne Ziel (Matthias). Browser geprüft; B-55 und Fenster beim Ausgleich gebaut (`71339c47`); `check:full` grün, neue Basen und Würfeltabelle (`51c1647a`). Wartet auf den Review-Chat (`docs/k22-review-auftrag.md`) (`docs/k22-reste.md`, Abschnitt 6). Kein Lauf, kein Code nach `main` und kein Deploy ohne Matthias’ Ja | `k22-ki` | 27.12.2026, 17:25 |
| Review-Chat K-22 | Prüfung (liest nur) | K-22 | Review `main` → `k22-ki` (`51c1647a`) nach `docs/k22-review-auftrag.md`; kein Code, kein Lauf. Ergebnis kommt nach `docs/k22-review.md` | – | 27.12.2026, 20:55 |
