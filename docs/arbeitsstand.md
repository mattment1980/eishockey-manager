# Arbeitsstand – wer arbeitet gerade woran

Jeder Chat (oder Matthias) trägt sich **zu Beginn eines Arbeitsschritts** hier ein und bringt das sofort nach `main`; am Ende des Schritts wieder austragen. **Vor jedem Start zuerst diese Datei lesen.**

- Höchstens **eine** Zeile mit Art „Spiellogik“ (= ein aktives Paket bzw. eine laufende Kalibrierung am Code). Doku, Bilder, Sounds dürfen parallel laufen.
- Eintrag älter als 24 Stunden gilt als vergessen: nicht überschreiben, sondern Matthias fragen.
- Kennung aus `docs/backlog.csv` (P, K, T …).

| Chat / Gerät | Art | Kennung | Arbeitsschritt | Zweig | seit |
|---|---|---|---|---|---|
| Claude (Chat „P-22“) | Doku | P-22 | Konzept fertig; Testprotokoll abstimmen. Bau übernimmt ein eigener Chat (trägt sich als „Spiellogik“ ein) | – | 12.12.2026 08:30 |
| Claude (Chat „P-22 Bau“) | Doku | P-22 | T-7 gebaut (c46b8b8, kein Deploy); Spiellogik zurück an den Test (Bestätigung T-7, Übergabe Abschnitt 10). Wartet auf Befunde | `p22-engine-feinschliff` | 13.12.2026 06:45 |
| Claude (Chat „P-22 Test“) | Spiellogik | P-22 | Abschluss-Test (`docs/p22-testprotokoll-abschluss.md`, Teile A–F) | `p22-engine-feinschliff` | 13.12.2026 08:50 |
