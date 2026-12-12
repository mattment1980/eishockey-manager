# Arbeitsstand – wer arbeitet gerade woran

Jeder Chat (oder Matthias) trägt sich **zu Beginn eines Arbeitsschritts** hier ein und bringt das sofort nach `main`; am Ende des Schritts wieder austragen. **Vor jedem Start zuerst diese Datei lesen.**

- Höchstens **eine** Zeile mit Art „Spiellogik“ (= ein aktives Paket bzw. eine laufende Kalibrierung am Code). Doku, Bilder, Sounds dürfen parallel laufen.
- Eintrag älter als 24 Stunden gilt als vergessen: nicht überschreiben, sondern Matthias fragen.
- Kennung aus `docs/backlog.csv` (P, K, T …).

| Chat / Gerät | Art | Kennung | Arbeitsschritt | Zweig | seit |
|---|---|---|---|---|---|
| Claude (Chat „P-22“) | Doku | P-22 | Konzept fertig; Testprotokoll abstimmen. Bau übernimmt ein eigener Chat (trägt sich als „Spiellogik“ ein) | – | 12.12.2026 08:30 |
| Claude (Chat „P-22 Bau“) | Doku | P-22 | T-2 zurückgenommen (Commit 66708e3); pausiert, Schritt 9 nach Lauf 3 | `p22-engine-feinschliff` | 12.12.2026 19:50 |
| Claude (Chat „P-22 Test“) | Spiellogik | P-22 | Test Läufe 1–3; T-2 zurückgenommen (Übergabe Abschnitt 10), weiter mit Lauf 2e (Z7, `YOUNG.LINE_COST`) und Lauf 3 | `p22-engine-feinschliff` | 12.12.2026 19:50 |
