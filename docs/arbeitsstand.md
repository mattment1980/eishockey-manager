# Arbeitsstand – wer arbeitet gerade woran

Jeder Chat (oder Matthias) trägt sich **zu Beginn eines Arbeitsschritts** hier ein und bringt das sofort nach `main`; am Ende des Schritts wieder austragen. **Vor jedem Start zuerst diese Datei lesen.**

- Höchstens **eine** Zeile mit Art „Spiellogik“ (= ein aktives Paket bzw. eine laufende Kalibrierung am Code). Doku, Bilder, Sounds dürfen parallel laufen.
- Eintrag älter als 24 Stunden gilt als vergessen: nicht überschreiben, sondern Matthias fragen.
- Kennung aus `docs/backlog.csv` (P, K, T …).

| Chat / Gerät | Art | Kennung | Arbeitsschritt | Zweig | seit |
|---|---|---|---|---|---|
| Claude UI-Chat (Cloud) | Oberfläche | T-14 (Schicht 9) | Befunde `docs/t14-ui-befunde.md` beheben – Block 1–4, Handy-Leiste und zweiter Durchgang fertig (61 Befunde, alle gebaut); wartet auf Deploy nach H2 | `t14-ui-fix` | 17.12.2026 11:40 |
| Claude Runde-Chat T-14 | Spiellogik | T-14 (Schicht 2) | Bündellauf Schicht 2 läuft auf dem Laptop (19.12. ab 00:40, ≈ 2 h 20: Taktik einzeln, Kreuztabelle, B21 + Kopfspieler, alle Positionen ±1, drei Ligen Tag 0/39); danach Auswertung, Einfrieren mit `simlab eichen` + `check:full --save` | `t14-runde` afef02d | 19.12.2026 00:45 |
