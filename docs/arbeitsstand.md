# Arbeitsstand – wer arbeitet gerade woran

Jeder Chat (oder Matthias) trägt sich **zu Beginn eines Arbeitsschritts** hier ein und bringt das sofort nach `main`; am Ende des Schritts wieder austragen. **Vor jedem Start zuerst diese Datei lesen.**

- Höchstens **eine** Zeile mit Art „Spiellogik“ (= ein aktives Paket bzw. eine laufende Kalibrierung am Code). Doku, Bilder, Sounds dürfen parallel laufen.
- Eintrag älter als 24 Stunden gilt als vergessen: nicht überschreiben, sondern Matthias fragen.
- Kennung aus `docs/backlog.csv` (P, K, T …).

| Chat / Gerät | Art | Kennung | Arbeitsschritt | Zweig | seit |
|---|---|---|---|---|---|
| Claude (Chat „P-22“) | Doku | P-22 | Konzept fertig; Testprotokoll abstimmen. Bau übernimmt ein eigener Chat (trägt sich als „Spiellogik“ ein) | – | 12.12.2026 08:30 |
| Claude (Chat „P-22 Bau“) | Doku | P-22 | Bau Schritte 1–8 fertig, pausiert für den Test (Übergabe `docs/p22-uebergabe-test.md`); Schritt 9 nach Lauf 3. Der Test-Chat trägt sich als „Spiellogik“ ein | `p22-engine-feinschliff` | 12.12.2026 11:40 |
| Claude (Chat „P-22 Test“) | Spiellogik | P-22 | Test Läufe 1–3 nach `docs/p22-uebergabe-test.md` (nur Startwerte); danach Rückmeldung `docs/p22-rueckmeldung-lauf3.md` und austragen | `p22-engine-feinschliff` | 12.12.2026 11:30 |
| Claude (Chat „P-12 Konzept“) | Doku | P-12 | Konzept-Runde Ruhe im Verein, Baustein 1 Charakter (`docs/ruhe-im-verein.md`); Backlog-Zuschnitt in 4 Bausteine, I-48 → P-25 | – | 12.12.2026 12:00 |
