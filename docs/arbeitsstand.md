# Arbeitsstand – wer arbeitet gerade woran

Jeder Chat (oder Matthias) trägt sich **zu Beginn eines Arbeitsschritts** hier ein und bringt das sofort nach `main`; am Ende des Schritts wieder austragen. **Vor jedem Start zuerst diese Datei lesen.**

- Höchstens **eine** Zeile mit Art „Spiellogik“ (= ein aktives Paket bzw. eine laufende Kalibrierung am Code). Doku, Bilder, Sounds dürfen parallel laufen.
- Eintrag älter als 24 Stunden gilt als vergessen: nicht überschreiben, sondern Matthias fragen.
- Kennung aus `docs/backlog.csv` (P, K, T …).

| Chat / Gerät | Art | Kennung | Arbeitsschritt | Zweig | seit |
|---|---|---|---|---|---|
| Chat Meisterfeier | Oberfläche | P-31 (I-63) | Fragen geklärt, Bilderliste fertig; Umfärbe-Test mit 3 Probebildern bestanden; Fenster und Folien bauen; Pakete 57–60 erzeugt Matthias (kein Code in `core`/`data`/`schema`) | `i63-meisterfeier` | 23.12.2026, 09:35 |
| Runde-Chat T-14 | pausiert (Matthias 23.12.2026, bis K-22 fertig ist) | T-14 (Schicht 5) | Kader und Markt: Schritt 1 Abdeckungsliste, dazu Geldfluss-Analyse und Monatsbuch der KI-Vereine (A-87, Code nur auf dem Zweig, noch kein Lauf) | `t14-runde` | 23.12.2026, 12:35 |
| Chat KI-Überarbeitung | Spiellogik | K-22, T-14 (Schicht 5) | Leitfaden `docs/ki-ueberarbeitung-leitfaden.md`; Schritte 1 bis 4 auf dem Zweig gebaut (L1–L27), nicht online, nicht simuliert; Abdeckungsliste Schicht 5 angepasst, wartet auf Freigabe der Bänder, dann Messfühler und Lauf S5-L1 | `k22-ki` | 24.12.2026, 07:20 |
| Prüf-Chat K-22 | Doku | K-22 | Unabhängige Prüfung der KI-Überarbeitung (Stand `ce3aa5e6`), Bericht `docs/ki-ueberarbeitung-pruefbericht.md`; kein Code | – | 24.12.2026, 07:35 |
