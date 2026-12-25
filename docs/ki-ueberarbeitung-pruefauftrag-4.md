# K-22 KI-Überarbeitung – vierter Prüfauftrag (strenge Gesamtprüfung am Code)

Startprompt für einen **frischen Chat**, der weder am Bau noch an den ersten drei Prüfungen beteiligt war. Stand: Zweig `k22-ki`, `38fd1852` (Regeln L1–L68).

## Auftrag

Prüfe **die ganze Logik und ihre Umsetzung sehr streng am Code** (Matthias 25.12.2026). Zwei Fragen, für jede Regel getrennt:

1. **Umsetzung:** Tut der Code genau, was beschlossen ist – auch in Randfällen und zusammen mit den anderen Regeln?
2. **Logik:** Ist die Regel selbst vernünftig? Würde ein echter Verein so handeln, und lässt sie sich ausnutzen?

Geh davon aus, dass Fehler drin sind. Glaube weder Kommentaren noch Tests, Leitfaden-Text oder früheren Berichten: Nachgewiesen ist nur, was du im Code gelesen oder selbst nachgerechnet hast. Tests stammen vom Bau-Chat und können denselben Denkfehler enthalten.

## Einstieg

1. `main` und `k22-ki` ausdrücklich fetchen; `CLAUDE.md` und `docs/arbeitsstand.md` lesen, eintragen (Art „Doku/Prüfung“, K-22).
2. Auf `k22-ki`: `docs/ki-ueberarbeitung-leitfaden.md` (alle Regeln). **Die früheren Prüfberichte erst nach der eigenen Prüfung lesen**, zum Abgleich.
3. Umfang des Umbaus: `git diff $(git merge-base origin/main origin/k22-ki)..origin/k22-ki -- packages apps scripts`. **Jede geänderte Datei in `core`, `schema` und `data` wird gelesen**, nicht nur die unten genannten.

## Fünf Blöcke, nacheinander

Nach jedem Block den Bericht ergänzen und nach `main` bringen, damit nichts verloren geht.

| Block | Regeln | Vor allem |
|---|---|---|
| **A Geld** | L13–L15, L20–L24, L31, L42, L54, L59–L62, L65–L68 | `finance/` (`moneyPlan`, `forecast`, `postseason`, `budget`), `club/surplus`, `club/leadInvest`, `club/academyAi`, `club/venueAi`, `club/campAi`, `flow/economy`, `marketing/sponsors/season` |
| **B Ziel und Kader** | L8, L10–L12, L16–L19, L32, L34–L36, L40, L43–L46, L52, L53, L55 | `lead/` (`goalRank`, `goal`, `slotPlan`, `squad`), `club/` (`clubPlan`, `squadPlan`, `planMarket`, `dynasty`) |
| **C Markt und Preise** | L2–L7, L9, L25–L30, L33, L37–L39, L41, L47–L51, L56–L58, L63, L64 | `market/` (`basePrice`, `pricing`, `offers`, `finalRound`, `valuation`), `club/` (`marketAi`, `bid`, `endContract`, `terms`, `leavers`, `loadAi`), `data/transition` |
| **D Zusammenspiel** | alle | ganzer Jahresablauf, Zwischenspeicher (`base/update.ts`), Saisonwechsel, neue Schema-Felder, Manager-Verein, Oberfläche |
| **E Messung** | Abdeckungsliste | `data/src/lab/` (`squads`, `squadValues`, `money`, `k22`, `analyse`), `sim/src/regression.ts`, `scripts/simlab*.ts`, `scripts/regression.ts`, `docs/t14-daten/abdeckung-schicht5.md` |

## Pflichtprüfungen

1. **Tabelle über alle Regeln L1–L68:** Fundstelle (Datei, Funktion) · gebaut / abweichend / nicht gebaut / ersetzt durch · womit nachgewiesen. Keine Zeile ohne Nachweis; sonst „nicht geprüft“.
2. **Bilanz:** Jeder Euro hat genau einen Weg. Wird ein Posten doppelt oder gar nicht gezählt (Plan, Rücklage, Prämien, Abfindung, Mäzen, gebundene Gebote)? Stimmen die Einheiten: Monat gegen Jahr, mit gegen ohne Sozialabgaben, diese gegen nächste Saison, alte gegen neue Liga?
3. **Gegenrechnung:** Mindestens sechs Vereine (reich, Mitte, arm, Aufsteiger, Absteiger, in Sparstufe) von Hand durch Oktober, Saisonende, Mai, Sommer und August; das Ergebnis des Codes daneben.
4. **Randfälle:** erste Saison ohne Bücher, Umsatz oder Budget 0, leerer Kader, kein Spieler am Markt, zwei gleiche Gebote, Auf- und Abstieg im selben Sommer, Spieler im Verleih, Kapitän oder Torhüter fehlt, Vertrag endet am Stichtag.
5. **Rückkopplung:** Wo verstärkt sich etwas über Jahre selbst (Preise, Rücklage L68, Dynastie, Schere, Sparstufe)? Was stoppt es?
6. **Setzen und Lesen:** Für jedes neue Feld im Schema alle Stellen, die es setzen, lesen und zurücksetzen. Was passiert beim Saisonwechsel, Vereinswechsel, Verleih, Spielerabgang?
7. **Zwischenspeicher:** Kann ein gemerkter Wert veralten? Einmal mit und einmal ohne Speicher rechnen und vergleichen.
8. **Schalter:** Ist `k22-aus` wirklich der alte Stand? Darauf stützt sich der Vergleich der Sparstufen.
9. **Manager:** gleiche Regeln und Informationen wie die KI, verständliche Anzeige, Schlupflöcher.
10. **Messung:** Misst jede Zielzeile, was ihr Name sagt? Welche Folge einer Regel hat keine Kennzahl? Ist die Ampel auch dann rot, wenn man den Fehler absichtlich einbaut?
11. **Projektregeln:** Hilfsgrößen, Zahlen in der Logik, zweiter Ort für dasselbe Thema, Sonderregel für eine Liga, tote Pfade.

## Schwachstellen, die der Bau-Chat selbst kennt

Hinweise, keine Grenze:

- **L68:** Jahre in einer Sparstufe zählen mit 0 in den Schnitt; an der Endwelt von S5-L1b deckt die Rücklage in Liga 2 und 3 rund drei Viertel der Ausgaben, in Liga 1 rund das Anderthalbfache. 26 von 54 Vereinen steckten dort in einer Sparstufe (Stand vor L65–L68).
- **O-108:** Lehnt ein Spieler das Angebot aus einem Antrag ab, bleiben Antragssumme und erwarteter Kontostand bis Saisonende gemindert.
- **O-102 bis O-107, A-90 bis A-92** im Backlog sind bekannt und kein neuer Fund, außer sie sind schwerer als dort beschrieben.
- **Preise:** Stärke 11 stieg in S5-L1 stark; die Ursache ist nicht abschließend belegt.
- **Regressionsprüfung:** Mit einer Welt gibt es kein Intervall, und die Basis gilt für 4 Welten × 11 Saisons.

## Regeln

- **Keine Code-Änderung auf dem Zweig, kein Deploy. Keine Simulation ohne Ja von Matthias**, dann auf seinem Laptop. Erlaubt: vorhandene Tests, eigene Wegwerf-Tests und Rechnungen an Startwelt, Testwelten und der Endwelt von S5-L1b (Laptop, `_s5-l1b.tar.gz`), ohne dass Saisons vergehen.
- **Jeder Fund** mit Datei und Funktion, Beispiel in Zahlen, Umfang (wie viele Vereine), Vorschlag und Klasse:

| Klasse | Bedeutung | Folge |
|---|---|---|
| **1 Fehler** | Code tut nicht, was beschlossen ist, oder rechnet falsch | vor dem kurzen Lauf beheben |
| **2 Logik** | gebaut wie beschlossen, aber unvernünftig oder ausnutzbar | Matthias entscheidet: jetzt oder nach dem kurzen Lauf |
| **3 Rest** | klein, Schönheit, Kalibrierung | eine Zeile fürs Backlog |

- **Zahlenwerte sind nicht Teil der Prüfung** (zu hoch, zu niedrig): Das zeigt der kurze Lauf. Beim Geld gilt der Schlussstrich vom 25.12.2026: vor dem Lauf nur noch Klasse 1, keine neuen Regeln.
- Belegtes und Verdacht trennen. Sprache knapp und einfach. Entscheidungen Matthias **einzeln** vorlegen (Situation, Complication, Solution, Recommendation).

## Ergebnis

`docs/ki-ueberarbeitung-pruefbericht-4.md` auf `main`: Urteil „bereit für den kurzen Lauf: ja/nein“, Funde nach Klasse, Regeltabelle, Verdacht, was in Ordnung ist, nicht geprüft. Danach im Arbeitsstand austragen.

## Wie es danach weitergeht (Matthias 25.12.2026)

1. Bau-Chat behebt Klasse 1 und was Matthias aus Klasse 2 wählt.
2. Vorbereitung: volle Testsuite, `check:full`, Architektur, Probe auf dem Laptop.
3. **Kurzer Lauf S5-L2a:** 1 Welt (2026) × 10 Saisons, alle Kriterien, dazu `k22-aus`. Zweck: Schwerpunkte finden, nicht freigeben.
4. **Großer Lauf S5-L2:** 4 Welten × 12 Saisons, dazu `k22-aus`.
