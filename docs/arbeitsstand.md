# Arbeitsstand – wer arbeitet gerade woran

Jeder Chat (oder Matthias) trägt sich **zu Beginn eines Arbeitsschritts** hier ein und bringt das sofort nach `main`; am Ende des Schritts wieder austragen. **Vor jedem Start zuerst diese Datei lesen.**

- Höchstens **eine** Zeile mit Art „Spiellogik“ (= ein aktives Paket bzw. eine laufende Kalibrierung am Code). Doku, Bilder, Sounds dürfen parallel laufen.
- Eintrag älter als 24 Stunden gilt als vergessen: nicht überschreiben, sondern Matthias fragen.
- Kennung aus `docs/backlog.csv` (P, K, T …).

| Chat / Gerät | Art | Kennung | Arbeitsschritt | Zweig | seit |
|---|---|---|---|---|---|
| Chat Meisterfeier | Oberfläche | P-31 (I-63) | Fragen geklärt, Bilderliste fertig; Umfärbe-Test mit 3 Probebildern bestanden; Fenster und Folien bauen; Pakete 57–60 erzeugt Matthias (kein Code in `core`/`data`/`schema`) | `i63-meisterfeier` | 23.12.2026, 09:35 |
| Runde-Chat T-14 | pausiert (Matthias 23.12.2026, bis K-22 fertig ist) | T-14 (Schicht 5) | Kader und Markt: Schritt 1 Abdeckungsliste, dazu Geldfluss-Analyse und Monatsbuch der KI-Vereine (A-87, Code nur auf dem Zweig, noch kein Lauf) | `t14-runde` | 23.12.2026, 12:35 |
| Chat K-22 / Schicht 5 | Spiellogik | T-14 (Schicht 5) | Punkte 1–5 der Gegenprüfung (`docs/t14-daten/S5-L7-pruefung.md`) gebaut, `check:full --umbau` grün (788835c3); Lauf S5-L7 fertig (10:30) und ausgewertet (`docs/t14-daten/S5-L7/auswertung.md`); A-142 gebaut, Lauf S5-L8 fertig (12:20) und ausgewertet (`docs/t14-daten/S5-L8/auswertung.md`), O-117 geschlossen (28.12.); `check:full` grün, Schicht 5 von Matthias freigegeben (12:53), wartet auf „Deploy“: `docs/t14-schicht5-freigabe.md` | `t14-s5` | 28.12.2026, 09:15 |
