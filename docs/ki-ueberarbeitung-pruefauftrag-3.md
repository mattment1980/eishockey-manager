# K-22 KI-Überarbeitung – dritter Prüfauftrag

Startprompt für einen **frischen Chat**, der weder am Bau noch an den ersten beiden Prüfungen beteiligt war. Erst starten, wenn die Playoff-Planung entschieden und gebaut ist (siehe `docs/arbeitsstand.md`). Stand: Zweig `k22-ki`.

## Die eine Frage

**Gibt es einen Fehler, der den großen Lauf S5-L2 (4 Welten × 12 Saisons) wertlos macht?** Alles andere ist nicht Teil des Auftrags (Matthias 25.12.2026).

Wertlos macht den Lauf zum Beispiel: Vereine rechnen mit Geld, das es nicht gibt; eine Regel L58–L64 wirkt anders als beschlossen; ein gemerkter Wert veraltet und verfälscht den Markt; eine Kennzahl misst das Falsche, sodass wir falsche Schlüsse ziehen; eine Kennzahl, die für die Freigabe nötig ist, fehlt.

## Einstieg

1. `main` und `k22-ki` holen, `CLAUDE.md` und `docs/arbeitsstand.md` lesen, dort eintragen (Art „Doku/Prüfung“, K-22).
2. `docs/t14-daten/S5-L1b/auswertung.md` und `geldanalyse.md`, dann `docs/ki-ueberarbeitung-leitfaden.md` (auf `k22-ki`) ab L58.
3. Code: `finance/forecast.ts`, `finance/moneyPlan.ts`, `club/clubPlan.ts`, `club/surplus.ts`, `club/bid.ts`, `base/update.ts` (`updatePlan`, `clubsKey`) und die Messung in `packages/data/src/lab/money.ts`.

## Regeln

- **Höchstens fünf Funde**, nur solche, die den Lauf wertlos machen. Jeder mit Datei, Beispiel in Zahlen und Vorschlag. Alles Übrige als Liste mit einer Zeile je Punkt fürs Backlog, ohne Ausarbeitung.
- Keine neuen Regeln vorschlagen. Verdacht getrennt von Belegtem.
- Keine Code-Änderung, kein Deploy. **Simulation nur nach Rückfrage bei Matthias, auf seinem Laptop.**

## Ergebnis

`docs/ki-ueberarbeitung-pruefbericht-3.md` auf `main`: Urteil „bereit für S5-L2: ja/nein“, Funde, Backlog-Liste, nicht geprüft. Danach im Arbeitsstand austragen.
