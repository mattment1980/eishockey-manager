# Arbeitsstand – wer arbeitet gerade woran

Jeder Chat (oder Matthias) trägt sich **zu Beginn eines Arbeitsschritts** hier ein und bringt das sofort nach `main`; am Ende des Schritts wieder austragen. **Vor jedem Start zuerst diese Datei lesen.**

- Höchstens **eine** Zeile mit Art „Spiellogik“ (= ein aktives Paket bzw. eine laufende Kalibrierung am Code). Doku, Bilder, Sounds dürfen parallel laufen.
- Eintrag älter als 24 Stunden gilt als vergessen: nicht überschreiben, sondern Matthias fragen.
- Kennung aus `docs/backlog.csv` (P, K, T …).

| Chat / Gerät | Art | Kennung | Arbeitsschritt | Zweig | seit |
|---|---|---|---|---|---|
| Chat Meisterfeier | Oberfläche | P-31 (I-63) | Fragen geklärt, Bilderliste fertig; Umfärbe-Test mit 3 Probebildern bestanden; Fenster und Folien bauen; Pakete 57–60 erzeugt Matthias (kein Code in `core`/`data`/`schema`) | `i63-meisterfeier` | 23.12.2026, 09:35 |
| Runde-Chat T-14 | pausiert (Matthias 23.12.2026, bis K-22 fertig ist) | T-14 (Schicht 5) | Kader und Markt: Schritt 1 Abdeckungsliste, dazu Geldfluss-Analyse und Monatsbuch der KI-Vereine (A-87, Code nur auf dem Zweig, noch kein Lauf) | `t14-runde` | 23.12.2026, 12:35 |
| Chat KI-Überarbeitung | Spiellogik | K-22, T-14 (Schicht 5) | Leitfaden `docs/ki-ueberarbeitung-leitfaden.md`; Schritte 1 bis 4 und Funde 1 bis 3 des Prüfberichts auf dem Zweig gebaut (L1–L57), Prüfbericht Fund 1 bis 11 erledigt, zweite Prüfung liegt vor (`docs/ki-ueberarbeitung-pruefbericht-2.md`: noch nicht bereit für den Lauf, Entscheidungen 1 bis 3 getroffen, Fund 1, 2, 3, 5 und 6 gebaut (L54–L56), Fund 4 nur gemessen); Bänder Schicht 5 entschieden (E12 nach dem Lauf); Messfühler fertig (Abschnitt H der Abdeckungsliste), Gegenprüfung liegt vor (`docs/t14-daten/abdeckung-schicht5-pruefung.md`: Funde 1 bis 17, Entscheidungen 1 bis 6 und N1 bis N9 gebaut), Fingerabdruck nach dem Labor-Umbau gleich, S5-L1 gelaufen, sieben Entscheidungen dazu getroffen und gebaut (L58–L64, `docs/t14-daten/S5-L1/auswertung.md`), zweiter Probelauf S5-L1b ausgewertet (`docs/t14-daten/S5-L1b/auswertung.md`), Marktrunden beschleunigt (5eb5547c), Testsuite bestanden; Geldverlust zerlegt (`docs/t14-daten/S5-L1b/geldanalyse.md`), daraus L65–L67 entschieden und gebaut (4e2573ee, Tests bestanden); **wartet auf den dritten Prüf-Chat** (`docs/ki-ueberarbeitung-pruefauftrag-3.md`) | `k22-ki` | 25.12.2026, 12:15 |
| Prüf-Chat 3 K-22 | Doku/Prüfung | K-22 | Dritte Prüfung vor S5-L2 (`docs/ki-ueberarbeitung-pruefauftrag-3.md`), von Matthias erweitert um allgemeine Logik, Einfluss auf Schicht 4 und Ziele der Schicht 5; nur lesen, kein Code, keine Simulation | – | 25.12.2026, 13:50 |
