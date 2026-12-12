# Arbeitsstand – wer arbeitet gerade woran

Jeder Chat (oder Matthias) trägt sich **zu Beginn eines Arbeitsschritts** hier ein und bringt das sofort nach `main`; am Ende des Schritts wieder austragen. **Vor jedem Start zuerst diese Datei lesen.**

- Höchstens **eine** Zeile mit Art „Spiellogik“ (= ein aktives Paket bzw. eine laufende Kalibrierung am Code). Doku, Bilder, Sounds dürfen parallel laufen.
- Eintrag älter als 24 Stunden gilt als vergessen: nicht überschreiben, sondern Matthias fragen.
- Kennung aus `docs/backlog.csv` (P, K, T …).

| Chat / Gerät | Art | Kennung | Arbeitsschritt | Zweig | seit |
|---|---|---|---|---|---|
| Claude (Chat „P-22“) | Doku | P-22 | Konzept fertig; Testprotokoll abstimmen. Bau übernimmt ein eigener Chat (trägt sich als „Spiellogik“ ein) | – | 12.12.2026 08:30 |
| Claude (Chat „P-22 Bau“) | Spiellogik | P-22 | T-5 Spielstand-Effekt (Nachtrag 8 Rückmeldung Lauf 3); danach zurück an den Test | `p22-engine-feinschliff` | 12.12.2026 22:55 |
| Claude (Chat „P-22 Test“) | Doku | P-22 | Wiederholung Lauf 3 fertig (Nachtrag 8 in `docs/p22-rueckmeldung-lauf3.md`); Spiellogik frei für den Bau (T-5 Spielstand-Effekt). Danach Kalibrierung und Lauf 3 erneut im Test-Chat | `p22-engine-feinschliff` | 12.12.2026 22:50 |
