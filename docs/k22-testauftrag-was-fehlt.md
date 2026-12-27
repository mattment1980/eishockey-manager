# K-22 – Auftrag für den unabhängigen Testchat: „Was fehlt?“

Startprompt für einen **frischen Chat**, der weder am Bau noch an den bisherigen Prüfungen beteiligt war. Er deckt die Zeile R-K22 im Laufplan (`t14-laufplan.md`) ab. Stand: Zweig `k22-ki`, `200f1197`.

## Die eine Frage

**Was fehlt?** Nicht: „Stimmt das, was da steht?“ Frühere Prüfungen haben die vorhandenen Regeln und Tests bestätigt. Dein Wert liegt in dem, was niemand geprüft, gemessen oder bedacht hat.

Warnung aus der Praxis: Der Lauf S5-L4 war wertlos, obwohl die Tests grün waren und die Probe sauber lief. Ein neuer Cheftrainer nach einem ausgelaufenen Vertrag machte die Moral ungültig, sichtbar erst ab Saison 5. Suche nach weiteren Fällen dieser Art: selten, spät, an der Naht zwischen zwei Regeln.

## Grenzen

- Nur lesen und testen. **Keine Simulation auf dem Laptop, kein Code auf `k22-ki` oder `main`, kein Deploy.** Eigene Testskripte nur in einer Kopie unter `/tmp`.
- Kleine Rechnungen in deiner Arbeitsumgebung (eine Welt, wenige Saisons, gestellte Fälle) sind erlaubt.
- Keine neuen Spielregeln, keine Vorschläge zur Kalibrierung. Bei Aufgabe 6 geht es um die Ursache, nicht um neue Zahlen.
- Sollwerte von Hand vorgeben, nicht mit der geprüften Funktion ausrechnen.

## Einstieg

1. `main` und `k22-ki` holen. Auf `main` lesen: `CLAUDE.md`, `docs/arbeitsstand.md` (eintragen, Art „Doku/Prüfung“), `docs/k22-reste.md`, `docs/t14-daten/S5-L5/auswertung.md`.
2. Auf `k22-ki`: Leitfaden `docs/ki-ueberarbeitung-leitfaden.md` (Regeln L1–L82).
3. **Erst eine eigene Liste „Was müsste geprüft sein?“ schreiben, dann erst** `docs/t14-daten/S5-L3/wirkungstabelle-sammelbau.md` und die Tests `tests/k22-*.test.ts` lesen. Sonst übernimmst du unsere blinden Flecken.

## Aufgaben

1. **Änderungen seit S5-L3** (`git diff a9719838..200f1197`): Mäzen gleicht das Minus aus, Staff passt sich dem Budget an, Geldplan folgt dem Ziel nach oben, Rücklage bei Bauten, „Neuer Besen“. Je geändertem Wert: Wer liest ihn, wer setzt ihn, welche Stelle fehlt in unserer Wirkungstabelle?
2. **Nähte:** Was passiert, wenn zwei Dinge zusammentreffen? Mindestens diese Fälle stellen und nachrechnen:
   - Mäzen steigt aus, und der Verein steht am 1. August im Minus.
   - Auf- oder Abstieg im selben Sommer wie ein Ausgleich oder ein Staffwechsel.
   - Spielstand am 31. Juli, am 1. August und danach speichern und laden: Zahlt der Mäzen doppelt oder gar nicht, wird Staff doppelt besetzt?
   - Cheftrainer wird ersetzt, während Entlassung, Interimstrainer oder Vertragsende offen sind.
   - Verein kommt neu in Liga 3 oder verlässt das Ligasystem.
3. **Verein des Managers:** Im Labor spielt kein Mensch. Gilt jede neue Regel für den Manager richtig, oder bewusst nicht? Einen Manager-Verein mit Mäzen im Minus über zwei Sommer spielen. Dürfen KI-Regeln in seinen Verein eingreifen (Staff, Budget)? Sagt ihm die Oberfläche, was passiert ist?
4. **Ungültige Werte:** alle Tabellenzugriffe mit errechnetem Index, Divisionen und Logarithmen in den geänderten Dateien durchgehen. Wo kann der Index unter 0 liegen, der Nenner 0 oder ein Datum älter als erwartet sein?
5. **Messung:** Welche Folge der Änderungen hat keine Kennzahl? Welche Zeile ist grün, obwohl sie den Fehlerfall gar nicht sehen kann?

6. **Vier Findings: Woher kommt die Abweichung?** Matthias hat diese Werte nicht akzeptiert (`docs/k22-werte-entscheidungen.md`):
   - **O-128 Tore und Punkte in Liga 1:** zu viele Tore, Scorer und Torhüterwechsel, zu niedrige Fangquote. In Schicht 4 lag alles im Ziel. Schon bekannt: Die neu gemischten Spielstile der KI (O-114, O-121) heben die Tore um rund 0,3 bis 0,45 je Spiel; insgesamt stiegen sie in Liga 1 von 5,77 auf 6,35. Selbst bei 5,8 Toren blieben rund 12 Spieler mit 50+ Punkten (`docs/t14-daten/S5-L2/auswertung.md`, Punkt 11). Offen: Erklären die Stile den Anstieg allein, oder kommt die Kaderbildung dazu (gebündelte Stars, schwächere Torhüter, O-83)? Prüfe auch per Diff, was sich an der Engine geändert hat.
   - **O-127 Schere in Liga 1:** Etats und Spielergehälter gehen über die Jahre auseinander, in allen vier Welten bei den Etats. Verdacht: A-117 (Geldplan folgt dem Ziel nach oben) oder der Ausgleich der Mäzene.
   - **O-129 Schwache Kader in Liga 2:** 1,3 von 14 Vereinen liegen im September unter der Stärke für den Klassenerhalt. Welche Vereine, warum?
   - **O-122 Liga 3 macht Verlust:** −0,8 % vom Umsatz, in Schicht 4 noch +1,2 %. Geplanter Abbau von Polstern oder Fehler im Plan?

   Je Finding: Ursache mit Beleg, und ob K-22 sie auslöst. Die Verdachtsfälle sind nicht geprüft, widerlege sie gern. Erst mit den vorhandenen Daten arbeiten: `docs/t14-daten/S4-l2/`, `S5-L3/`, `S5-L5/`. Rohdaten der Läufe liegen als `s5-l3.tgz` und `s5-l5.tgz` im Ordner `phm` auf Matthias’ Laptop (Zugriff dort anfragen). Reichen sie nicht, sag, welche Messung fehlt, statt neu zu rechnen.

## Ergebnis

`docs/k22-testbericht-was-fehlt.md` auf `main` (reine Doku), höchstens drei Seiten:

| Nr. | Was fehlt | Beleg (Datei, Stelle oder gestellter Fall) | Folge im Spiel | Schwere |
|---|---|---|---|---|

Schwere: **Freigabe-Stopp** (Fehler, Absturz, Geld oder Personen gehen verloren) · **vor Freigabe klären** · **Schicht 5 oder später**. Nur Belegtes; Vermutungen getrennt am Ende. Dazu die Abschnitte „Findings: Ursachen“ (Aufgabe 6), „Geprüft ohne Befund“ und „Nicht geprüft“.

Danach übernimmt der Bau-Chat K-22: auf die Restliste kommt nur, was K-22 verursacht oder die Freigabe verhindert, der Rest in den Backlog für Schicht 5 oder 6. Matthias entscheidet jeden Punkt einzeln.
