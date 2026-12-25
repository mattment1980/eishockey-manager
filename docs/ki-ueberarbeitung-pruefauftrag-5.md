# K-22 KI-Überarbeitung – fünfter Prüfauftrag (Test-Check durch Sabotage)

Startprompt für einen **frischen Chat**, der weder am Bau noch an den bisherigen Prüfungen beteiligt war. Stand: Zweig `k22-ki`, `435930c0` (Regeln L1–L69).

## Die eine Frage

**Würden unsere Tests und Kennzahlen es merken, wenn der Code falsch ist?** (Matthias 25.12.2026)

Alle Tests sind grün. Das beweist wenig: Bau und Tests stammen vom selben Chat, und die Prüfung davor fand fünf Fehler, obwohl alles grün war. Deine Aufgabe ist, das Netz zu zerreißen: **Baue Fehler absichtlich ein und zeige, welche niemand bemerkt.** Ein grüner Test ist für dich ein Verdächtiger, kein Beleg.

Nicht Teil des Auftrags: ob Zahlenwerte zu hoch oder zu niedrig sind, neue Regeln, eine weitere Gesamtprüfung der Logik.

## Einstieg

1. `main` und `k22-ki` ausdrücklich fetchen; `CLAUDE.md` und `docs/arbeitsstand.md` lesen, eintragen (Art „Doku/Prüfung“, K-22).
2. Auf `k22-ki` den Leitfaden `docs/ki-ueberarbeitung-leitfaden.md` lesen (Regeln), dann die Tests `tests/k22-*.test.ts`, `tests/regression.test.ts`, `tests/sim.test.ts`.
3. **Sabotiert wird in einer eigenen Kopie** unter `/tmp` mit eigenem `pnpm install`. Keine verlinkten `node_modules`: Sonst laufen die Tests still gegen den unveränderten Code. Beweise zuerst mit einem groben Fehler, dass deine Kopie wirklich rot werden kann.
4. Erst ein grüner Lauf ohne Eingriff, dann die Eingriffe.

## Schritt 1: Die Tests lesen wie ein Gegner

Für jeden Test in den K-22-Dateien eine Zeile: Regel · prüft er **Verhalten** oder nur, dass etwas da ist? · Urteil `scharf` / `schwach` / `leer`. Suche gezielt nach:

- **Leeren Prüfungen:** Schleifen oder Filter, die null Fälle treffen; `if`, das die Prüfung überspringt; Grenzen, die immer erfüllt sind (`toBeGreaterThan(0)`, „höchstens 22 %“).
- **Zirkelschlüssen:** Der Test rechnet den Sollwert mit derselben Funktion aus, die er prüft. Das gilt auch für Kennzahlen im Labor.
- **Nachträglich gelockerten Tests:** `git log -p origin/main..origin/k22-ki -- tests` – jede geänderte Grenze und jeden geänderten Aufbau. War der Test unbequem oder wirklich falsch?
- **Zufall:** Tests, die nur wegen der einen Testwelt grün sind. Mit anderen Startwerten der Startwelt gegenprüfen.
- **Fehlenden Regeln:** Regeln L2–L69 ohne eigenen Test.

## Schritt 2: Sabotage

**Je Eingriff genau ein Fehler**, klein und glaubwürdig, so wie er beim Umbauen wirklich passiert (Vorzeichen, Grenze um eins, falsche Saison, Monat statt Jahr, Sozialabgaben vergessen, Feld nicht zurückgesetzt, Zwischenspeicher veraltet, falscher Verein). Danach die passenden Testdateien laufen lassen, am Ende den Eingriff zurücknehmen.

**Pflichtliste:**

| Nr. | Bereich | Eingriff |
|---|---|---|
| 1 | Plan | Sozialabgaben beim Umrechnen in Gehälter weglassen (`moneyPlan`) |
| 2 | Plan | Rücklage L68 doppelt abziehen; danach: gar nicht abziehen |
| 3 | Plan | Untergrenze ignorieren, wenn das Konto die Lücke deckt (`coverGap`, L59) |
| 4 | Plan | Playoff-Heimspiele um eine Runde zu hoch (L65) |
| 5 | Plan | Mäzen zahlt immer seinen Höchstbetrag (L21, L31) |
| 6 | Plan | Überschuss zweimal verteilen, im Mai und im August (L44, L53) |
| 7 | Personal | Co-Trainer wieder streichbar, nur im Plan oder nur beim Saisonwechsel (L69) |
| 8 | Nachwuchs | Lücke wieder gegen die Mitte der Spannen messen (L54) |
| 9 | Ziel | Verkündetes Ziel eine Stufe über der geplanten Stärke (L55, L59) |
| 10 | Kader | Platzplan nimmt einen Spieler für zwei Plätze oder einen, der nicht zu haben ist (L52) |
| 11 | Markt | Höchstgebot ignorieren (L47); hitzige Bieter ohne Grenze (L41) |
| 12 | Markt | Zusage vor der ersten gemeinsamen Marktrunde (L48); neuer Verein in der letzten Runde (L49) |
| 13 | Markt | Vertrag wird aufgehoben, obwohl der Ersatz absagt (L30) |
| 14 | Preise | Abgänge ohne Angebot senken den Basispreis nicht mehr (L5); Rabatte zählen mit |
| 15 | Preise | Nachschub kommt auch bei vollem Markt (L4) |
| 16 | Abstieg | Verfallene Vorverträge zählen wieder, je einzeln an den vier Stellen (L28) |
| 17 | Abstieg | Gefahr endet mit der Hauptrunde (L29); Klausel wirkt trotz `moveKnown` (L58) |
| 18 | Speicher | Schlüssel von `clubsKey` oder `movesKey` weglassen; ein gemerkter Wert bleibt einen Tag zu lang |
| 19 | Saisonwechsel | `lead.asked`, `plan.staffCut`, `moveKnown`, `finals` nicht zurücksetzen oder verlieren |
| 20 | Manager | Regel gilt nur für die KI oder nur für den Manager (Aufhebung L26, Talente L27, Budget) |
| 21 | Messung | in sechs Zielzeilen deiner Wahl aus „Budget und Geld“ und „Kader und Markt“: falsche Saison, falsche Liga, Zähler und Nenner vertauscht |
| 22 | Vergleich | Einen Wert aus `k22-aus` entfernen; Regressionsbasis um eine Saison verschieben |

Dazu **mindestens zehn eigene Eingriffe** an Stellen, die dir beim Lesen am schwächsten abgesichert vorkommen.

**Ergebnis je Eingriff:** Welcher Test wird rot? · Welche Kennzahl würde sich im Lauf bewegen, und reicht das bis zur roten Ampel? · Urteil:

| Urteil | Bedeutung |
|---|---|
| **gefangen** | ein Test wird aus dem richtigen Grund rot |
| **nur im Lauf** | kein Test, aber eine Zielzeile würde deutlich rot |
| **blind** | weder Test noch Kennzahl |

„Rot“ zählt nur, wenn der Test wegen der verletzten Regel scheitert, nicht wegen eines Absturzes oder einer verschobenen Testwelt. Die Kennzahl ist ohne Lauf nur aus dem Code oder an Testwelten abschätzbar; Annahmen dazuschreiben.

## Schritt 3: Die neuesten Commits

`38fd1852..435930c0` (B-41 bis B-45, A-94) hat noch niemand außer dem Bau-Chat gesehen. Stimmen Korrektur **und** Test, auch zusammen mit den übrigen Regeln? Ist ein neuer Fehler dazugekommen?

Schwachstellen, die der Bau-Chat selbst kennt (Hinweise, keine Grenze):

- `tests/k22-plan.test.ts`: Grenze von 20 auf 22 % gelockert, weil Co-Trainer und Scout nicht mehr wegplanbar sind.
- `tests/k22-ablauf.test.ts` (L53): scheiterte an einer anders verlaufenen Testwelt, stellt das Geld jetzt selbst bereit.
- Gebote **von vor** der Abstiegsgefahr dürfen ohne Ligavertrag angenommen werden; die neue Kennzahl zählt nur neue Gebote.
- Liegt das Konto am 1. August im Minus, streicht der Verein Personal, das sein Plan noch bezahlt. Der Plan ist dann zu vorsichtig.
- O-112: Ein Spieler mit verfallenem Vorvertrag gilt bis zum 1. August als vergeben (bekannt, kein neuer Fund).

## Regeln

- **Keine Code-Änderung auf dem Zweig, kein Deploy. Keine Simulation ohne Ja von Matthias.** Erlaubt: Tests, Wegwerf-Tests, Rechnungen an Start- und Testwelten ohne ganze Saisons.
- Jede Behauptung mit Beleg: Eingriff als kurzer Diff, dazu die Ausgabe des Tests. „Sollte auffallen“ gilt nicht.
- Findest du nebenbei einen **echten** Fehler im unveränderten Code: sofort oben im Bericht, mit Datei, Beispiel in Zahlen und Umfang.
- Sprache knapp und einfach. Entscheidungen Matthias einzeln vorlegen (Situation, Complication, Solution, Recommendation).
- **Gegen das „rabbit hole“:** Schwache Tests ohne blinde Stelle kommen nur in die Tabelle. Zum Nachbauen höchstens **zehn** Tests vorschlagen, die mit dem größten Schaden zuerst.

## Ergebnis

`docs/ki-ueberarbeitung-pruefbericht-5.md` auf `main`, nach jedem Schritt ergänzt:

1. Urteil: **Reicht das Netz für den kurzen Lauf S5-L2a? ja / nein**
2. Echte Fehler im heutigen Code
3. Quote: gefangen / nur im Lauf / blind, mit der Tabelle aller Eingriffe
4. Höchstens zehn Tests zum Nachbauen: was er aufbaut, was er prüft, welchen Eingriff er fängt
5. Tabelle der schwachen und leeren Tests, Regeln ohne Test
6. Nicht geprüft

Danach im Arbeitsstand austragen. Weiter: Bau-Chat ergänzt die Tests, dann Vorbereitung (`check:full`, Probe auf dem Laptop), dann S5-L2a.
