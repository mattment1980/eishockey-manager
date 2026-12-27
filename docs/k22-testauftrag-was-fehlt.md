# K-22 – Auftrag für den unabhängigen Testchat

Für einen **frischen Chat**, der weder am Bau noch an den bisherigen Prüfungen beteiligt war (Laufplan Zeile R-K22). Zweig `k22-ki`, `200f1197`; der Lauf S5-L5 lief mit `c8464ce5`, danach änderte sich nur die Messung. Fassung vom 27.12.2026 nach Vorgabe von Matthias.

## Die vier Fragen

1. **Funktionieren die einzelnen Elemente?**
2. **Ist die Logik in sich stimmig?** Greifen die Konzepte ineinander, gibt es Lücken oder Logiklöcher?
3. **Welche Lücken hat das Konzept?** Also: Was ist gar nicht geregelt?
4. **Woher kommen die vier Findings,** und welcher möglichst kleine Eingriff behebt sie?

## Regeln

- **Keine Vermutung ohne Prüfung.** Jede Aussage hat zwei Belege: eine Stelle im Code (Datei, Funktion) und Zahlen aus den Simulationsdaten oder einen gestellten Fall. Geht einer der beiden nicht, steht das dabei. Was unbelegt bleibt, gehört nach „Nicht geprüft“.
- **Vorschläge nur mit geprüfter Wirkung:** Richtung, Größenordnung, Wechselwirkungen.
- **Keine Hilfsgrößen,** keine künstlichen Korridore (`CLAUDE.md`). Eingriffe an der Ursache.
- **Kein Code auf `k22-ki` oder `main`, kein Deploy.** Probiert wird in einer eigenen Kopie unter `/tmp`.
- **Rechnen:** Gestellte Fälle und kleine Proben (eine Welt, wenige Saisons) in der eigenen Arbeitsumgebung sind erlaubt. Ein Lauf auf dem Laptop nur mit Matthias’ Ja; vorher Ziel und kleinsten Umfang nennen. Zuerst immer die vorhandenen Daten.
- Sollwerte von Hand vorgeben, nicht mit der geprüften Funktion ausrechnen.
- Grüne Tests sind kein Beleg: Der Lauf S5-L4 war wertlos, obwohl Tests und Probe sauber waren (ungültige Moral ab Saison 5).

## Einstieg

1. `main` und `k22-ki` holen. Auf `main` lesen: `CLAUDE.md`, `docs/arbeitsstand.md` (eintragen, Art „Doku/Prüfung“), `docs/k22-reste.md`, `docs/k22-werte-entscheidungen.md`, `docs/t14-daten/S5-L5/auswertung.md`.
2. Auf `k22-ki`: Leitfaden `docs/ki-ueberarbeitung-leitfaden.md` (Regeln L1–L82).
3. **Erst eine eigene Liste schreiben: Was müsste ein KI-Verein im Lauf eines Jahres können und entscheiden?** Dann erst unsere Wirkungstabelle (`docs/t14-daten/S5-L3/wirkungstabelle-sammelbau.md`), die Tests `tests/k22-*.test.ts` und die Prüfberichte `docs/ki-ueberarbeitung-pruefbericht*.md` lesen. Sonst übernimmst du unsere blinden Flecken.
4. Daten: Berichte in `docs/t14-daten/S4-l2/`, `S5-L3/`, `S5-L5/`. Rohdaten (je Verein, Spieler, Spiel, dazu die Endwelten) als `s5-l3.tgz` und `s5-l5.tgz` im Ordner `phm` auf Matthias’ Laptop; Zugriff dort anfragen. S5-L4 nicht verwenden.

## Teil 1: Funktionieren die einzelnen Elemente?

Jede geltende Regel aus L1–L82, gebündelt nach Element: Einnahmenplan, Finanzplan und Rücklage, Saisonziel, Platzplan und Kader, Markt und Gebote, Preise, Abfindungen und Austausche, Staff, Nachwuchs, Bauten und Überschuss, Mäzen, Sparstufen, Auf- und Abstieg.

| Element (Regeln) | Soll in einem Satz | Code | Beleg aus den Daten: Wie oft greift es, mit welcher Wirkung? | Urteil |
|---|---|---|---|---|

Urteil: **wirkt** · **wirkt anders als gedacht** · **greift nie** · **nicht messbar**. Besonders gründlich das Neueste: Mäzen gleicht das Minus aus, Staff passt sich dem Budget an, Geldplan folgt dem Ziel nach oben, Rücklage bei Bauten, „Neuer Besen“ (`git diff a9719838..200f1197`).

## Teil 2: Ist die Logik in sich stimmig?

- **Ein Jahr eines Vereins durchgehen,** Schritt für Schritt vom 1. August bis zum nächsten, an echten Vereinen aus den Daten: ein reicher und ein armer Erstligist, ein Aufsteiger, ein Absteiger, ein Mäzenverein im Minus. Passt jede Entscheidung zur vorigen? Rechnen zwei Stellen dasselbe unterschiedlich?
- **Widersprüche zwischen Regeln:** Zieht eine Regel in die eine und eine andere in die Gegenrichtung? Wird Geld doppelt verplant oder vergessen?
- **Nähte,** jeweils als gestellter Fall: Ausstieg des Mäzens bei Konto im Minus · Auf- oder Abstieg im selben Sommer wie Ausgleich oder Staffwechsel · Speichern und Laden am 31. Juli, 1. August und danach · Trainerwechsel bei offenem Vertragsende · neuer Verein in Liga 3 oder Abmeldung.
- **Verein des Managers:** Im Labor spielt kein Mensch. Gilt jede Regel für ihn richtig oder bewusst nicht? Greift eine KI-Regel in seinen Verein ein? Erfährt er, was passiert ist?
- **Ungültige Werte:** errechneter Index unter 0, Nenner 0, Logarithmus, sehr alte Daten.

## Teil 3: Welche Lücken hat das Konzept?

Deine Liste aus dem Einstieg gegen das Gebaute halten: Welche Lage ist nicht geregelt, welche Entscheidung trifft niemand, welche Folge hat keine Kennzahl? Je Lücke belegen, dass sie vorkommt (wie oft in den Daten) und was sie kostet. Lücken ohne Folge im Spiel nur kurz nennen. **Jede Lücke bekommt den kleinsten sinnvollen Vorschlag oder ein begründetes „so lassen“.**

## Teil 4: Vier Findings

Werte und Ziele: `docs/k22-werte-entscheidungen.md`.

1. **O-128 Tore und Punkte in Liga 1** (10 der 14 Werte): 6,35 Tore je Spiel, in Schicht 4 noch 5,77. Bekannt: Die neu gemischten Spielstile der KI (O-114, O-121) heben die Tore sehr wahrscheinlich um 0,3 bis 0,45. Bei 5,8 Toren blieben rund 12 Spieler mit 50+ Punkten (Ziel 3–10; `S5-L2/auswertung.md`, Punkt 11). Offen: Wie viel erklären Stile, Kaderbildung (gebündelte Stars, Torhüter, O-83) und Eiszeit? Was hat sich per Diff an der Engine geändert? Zu beachten: Alte Stile zurück heißt, dass die Taktik wieder zu viel entscheidet und Liga 2 und 3 zu wenig Tore haben.
2. **O-127 Schere in Liga 1:** Etats +21 %, Spielergehälter +15 % über die Jahre. Wer zieht davon, wer fällt ab, durch welches Geld?
3. **O-129 Schwache Kader in Liga 2:** 1,3 von 14 Vereinen liegen im September unter der Stärke für den Klassenerhalt. Welche Vereine, warum, und steigen sie wirklich ab?
4. **O-122 Liga 3 macht Verlust:** −0,8 % vom Umsatz, in Schicht 4 +1,2 %. Geplanter Abbau von Polstern oder Fehler im Plan?

**Je Finding:**

1. Ursache, in Anteile zerlegt, mit Beleg. Löst K-22 sie aus?
2. Zwei bis drei **möglichst kleine Eingriffe**, zuerst solche an vorhandenen Stellschrauben, dazu immer „so lassen“.
3. Je Eingriff die Wirkungsprüfung:

| Eingriff | Stelle im Code | Wirkung auf den Zielwert (Zahl) | Wechselwirkungen auf andere Ligen und Werte | Wie geprüft | Aufwand |
|---|---|---|---|---|---|

4. Empfehlung mit Trade-off. Reicht die Prüfung ohne Lauf nicht, sag, welcher kleinste Lauf fehlt.

## Ergebnis

`docs/k22-testbericht-was-fehlt.md` auf `main` (reine Doku). Oben **eine Seite für Matthias**: Antwort auf die vier Fragen in je zwei bis drei Sätzen, dann die Liste der Funde nach Schwere. Darunter die Tabellen der vier Teile.

| Nr. | Fund | Beleg Code | Beleg Daten | Folge im Spiel | Kleinster Eingriff | Schwere |
|---|---|---|---|---|---|---|

Schwere: **Freigabe-Stopp** (Fehler, Absturz, Geld oder Personen gehen verloren) · **vor Freigabe klären** · **Schicht 5 oder später**. Am Ende „Geprüft ohne Befund“ und „Nicht geprüft“ mit Grund.

Arbeite die Teile nacheinander ab und melde nach jedem Teil kurz den Stand. Einen Freigabe-Stopp meldest du sofort.

Danach übernimmt der Bau-Chat K-22: Auf die Restliste kommt nur, was K-22 verursacht oder die Freigabe verhindert, der Rest in den Backlog für Schicht 5 oder 6. Matthias entscheidet jeden Punkt einzeln.
