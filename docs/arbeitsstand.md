# Arbeitsstand – wer arbeitet gerade woran

Jeder Chat (oder Matthias) trägt sich **zu Beginn eines Arbeitsschritts** hier ein und bringt das sofort nach `main`; am Ende des Schritts wieder austragen. **Vor jedem Start zuerst diese Datei lesen.**

- Höchstens **eine** Zeile mit Art „Spiellogik“ (= ein aktives Paket bzw. eine laufende Kalibrierung am Code). Doku, Bilder, Sounds dürfen parallel laufen.
- Eintrag älter als 24 Stunden gilt als vergessen: nicht überschreiben, sondern Matthias fragen.
- Kennung aus `docs/backlog.csv` (P, K, T …).

| Chat / Gerät | Art | Kennung | Arbeitsschritt | Zweig | seit |
|---|---|---|---|---|---|
| Claude (Chat „P-22“) | Doku | P-22 | Konzept fertig; Testprotokoll abstimmen. Bau übernimmt ein eigener Chat (trägt sich als „Spiellogik“ ein) | – | 12.12.2026 08:30 |
| Claude (Chat „P-22 Bau“) | Doku | P-22 | T-6 und Schritt 9 gebaut (Zweig, kein Deploy); Spiellogik zurück an den Test (Lauf 4, Übergabe Abschnitt 10). Wartet auf Befunde | `p22-engine-feinschliff` | 12.12.2026 23:59 |
| Claude (Chat „P-22 Test“) | Spiellogik | P-22 | Lauf 4 (Torniveau/O-42, Liga 3, Z9a, Saisonlauf, drei Reihen T-3/`LINE_COST`), danach Rückmeldung | `p22-engine-feinschliff` | 13.12.2026 00:05 |
