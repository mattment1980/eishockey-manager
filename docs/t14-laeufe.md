# T-14 Laufprotokoll

Je Lauf eine Zeile. Nummern aus `docs/t14-laufplan.md`. Laptop: `C:\Users\regis\Documents\phm` (Projekt `laptop-rechnen.md`); Ergebnisse dort unter `<Ordner>\sim-ergebnisse\<Lauf>\` bzw. `<Ordner>\<aus>\`.

| Lauf | Datum | Code-Stand | Größe | Dauer | Laptop-Ordner / Log | Ergebnis (ein Satz) | Bericht |
|---|---|---|---|---|---|---|---|
| 1a | 17.12.2026 | `main` 8b0ed89 | Affentest 4 × 60 Schritte eine Liga + 1 × 20 Schritte alle Ligen (Cloud) | ≈ 3 min | – | 3 Abstürze (setStadiumOptions, setBrake, setBusiness), 14 Eingaben schreiben Ungültiges in den Spielstand, NaN in Finanzen/Saisonplan/Spielern, einmal Ausländergrenze überschritten (B-29), rund 35 Eingaben ohne Meldung | Cloud, nicht im Repo; Befunde B-26–B-30, A-57 |
| L1 | 17.12.2026, Start 00:06 | `main` 8b0ed89 | M2 Welt 8 × 3 `--sichern 1,2` + M1 Prüfkette Phase 1 (≈ 0,5 Mio. Spiele, mit Stärkekurve und Würfeltabelle) | M2 16 min; M1 läuft (≈ 2 h, O-69) | `hm-t14-8b0ed89` / `t14-l1.log` | M2: Dauerprüfungen ohne Befund in 24 Welt-Saisons, kein Absturz, Spielstände ≈ 8 MB; Rechenzeit Labor ≈ 40–45 s je 10.000 Spiele (O-69) | `sim-ergebnisse/t14-l1-welt/`, `t14-l1/phase1/` |
| 1b/1c | 17.12.2026 | Zweig `t14-runde` 3d597d6 | Reparatur + Affentest: 30 Läufe (Startwerte 1–46, 60–300 Schritte, eine Liga und alle Ligen), `check:full --umbau` und `--save` (Cloud) | ≈ 2 h | – | vorher 9 Abstürze und 34 kaputte Spielstände in 5 Läufen; Nachweis (6 Läufe, ≈ 5.600 Eingaben): 0 Abstürze, kein Format- oder NaN-Fehler, nur noch Muster O-68; Tests grün, Fingerabdruck nur „Manager Folge“ geändert (Ursache B-29, nachgewiesen) → neue Basis | CHANGELOG „T-14 Schicht 1 – Eingaben robust“ |
