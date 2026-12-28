# Prüfauftrag: Gegenprüfung der Abdeckungsliste Schicht 6 „Wirtschaft“ (T-14)

Für einen **frisch gestarteten Chat**, der an Schicht 6 nicht mitgearbeitet hat. Leitfrage: **„Was fehlt?“**, nicht „Stimmt das?“.

## Einstieg

1. `main` von `mattment1980/eishockey-manager` holen, `CLAUDE.md` und `docs/arbeitsstand.md` lesen, dich eintragen (Art „Doku/Prüfung“, T-14) und sofort nach `main`.
2. Ganz lesen: `docs/t14-daten/abdeckung-schicht6.md` (die Liste, Entscheidungen in Abschnitt E) und `docs/t14-daten/wirtschaft-codeanalyse.md`.
3. Zum Nachschlagen: `docs/t14-daten/wirtschaft-stellschrauben.csv`, `docs/t14-messgroessen.md`, `docs/t14-daten/basen/schicht5.csv`, `docs/t14-daten/S5-L8/`.
4. Code auf `main`. `t14-runde` ist gleich.

## Was du prüfst

1. **Fehlende Mechanismen:** jede Geldbewegung (`bookExpense`, `book(` in `packages/core/src` und `packages/data/src`) und jede Entscheidung der KI über Geld. Hat jede eine Zeile?
2. **Einzelne Stellschrauben:** Die Liste wurde nur je **Gruppe** abgeglichen. Welcher wirksame Schlüssel in `economy.ts`, `lead.ts`, `stadium.ts`, `sponsors.ts`, `venue.ts`, `business.ts`, `grounds.ts`, `youthFund.ts`, `board.ts` hat eine Folge im Spiel, die keine Zeile sieht? Feste Zahlen in der Logik mitnehmen.
3. **Zahlen, die der Spieler sieht:** `apps/web/src/views/club/`, `views/offseason/`, Meldungen (`config/news.ts`), Spielbericht, Handy-Ansicht. Fehlt eine Geld- oder Zuschauerzahl in Teil B?
4. **Kann ein Fehler grün aussehen?** Mittelwerte, die einzelne Vereine verdecken; zu weite Bänder; Fälle, die still herausfallen (Neulinge, Abgänger in die Regionalliga, Ligawechsel, Verein des Managers).
5. **Messweg:** Ist „R“ wirklich aus den vorhandenen Rohdaten ableitbar (Felder in `lab/run.ts`, `money.ts`, `detail.ts`, `probe.ts`)? Welche Zeile hat bei 4 Welten × 12 Saisons zu wenige Fälle? Besonders A22, A47 (viertes Jahr), A59, A60, A62.
6. **Regression (Teil C):** Fehlt in C3 ein Weg vom Geld zu einer fremden Größe? Steht etwas in C4, das doch am Geld hängt? Passt die Regel in C6?
7. **Wechselwirkungen der Entscheidungen E1–E7:** Beispiel: E2 (weniger Bremse in Stufe 1) und E3 (mehr Kredite) erhöhen beide das Risiko fürs Konto. Welche Zeilen müssen zusammen gelesen werden?

## Grenzen

Keine Simulation, keine Code-Änderung, kein Deploy. Ziele nicht neu bewerten, nur ob sie da und messbar sind. Doku darf nach `main`.

## Ergebnis

`docs/t14-daten/abdeckung-schicht6-pruefung.md` nach `main`:
- **Funde** nach Gewicht: Fundstelle (Datei, Zeile), was fehlt, Beispiel, Vorschlag für Kennzahl und Ziel oder „ohne Ziel“
- **Entscheidungen für Matthias:** Situation → Complication → Solution → Recommendation, je Punkt einzeln
- **Nicht geprüft**, mit Grund
- **Fazit in einem Satz:** bereit für die Auswertung der Rohdaten oder nicht?

Danach aus dem Arbeitsstand austragen und Matthias kurz berichten (Deutsch, knapp, mit Beispiel).
