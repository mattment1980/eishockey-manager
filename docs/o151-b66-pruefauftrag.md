# Prüfauftrag: B-66 (Positionen im KI-Kader) und O-151 (Bietregel)

Für einen Chat, der hier weder gebaut noch ausgewertet hat. Stand 31.12.2026, Zweig `o151-b66`, gerechneter Code-Stand `d2640fe9`.

## Auftrag
Leitfrage: **Was fehlt?** Nicht: Stimmt das? Matthias will danach entscheiden, ob beide Änderungen übernommen werden.

- Nichts bauen, nichts ändern, keine Simulation, kein Merge, kein Deploy. Vorhandene Daten auswerten und Code lesen ist erlaubt, ebenso einzelne Tests.
- Jede Aussage am Code oder an den Rohdaten belegen. Behauptungen aus `auswertung.md` und `o151-b66-wirkung.md` nicht übernehmen, sondern nachprüfen.
- Vermutung und Beleg klar trennen.

## Lesen
1. `docs/entscheidungen.md`: Einträge zu B-66 und O-151 vom 30. und 31.12.2026 (was Matthias entschieden hat), `docs/o151-pruefbericht.md`, `docs/o151-b66-baubriefing.md`
2. `docs/o151-b66-wirkung.md`: Wirkungstabelle, sieben selbst getroffene Bauentscheidungen, „Nicht geprüft“
3. `docs/t14-daten/o151-l1/`: `auswertung.md`, `vergleich.csv` (alle Zeilen, vier Stände), `regression.md`, `monitor.md`
4. Code: `git diff 088dbb2...o151-b66 -- packages tests`; Kern: `core/src/lead/slotPlan.ts`, `club/bidLimit.ts`, `club/planMarket.ts`, `club/marketAi.ts`, `club/leavers.ts`, `youth/plans.ts` (`fillFromU20`), `data/src/transition.ts`

Rohdaten liegen nicht im Repo, sondern auf dem Laptop: `C:\Users\regis\Documents\phm\o151-l1.tgz` (25 MB, darin `ergebnis.json`; Basis des Laufs = beide Änderungen an, dazu die Varianten `vorher`, `nur-positionen`, `nur-bietregel`). Ordnerzugriff bei Matthias anfragen.

Die Excel-Datei und die Einzelberichte (`schicht3/4/6`, `k22…`, `p23`) wurden erst um 05:50 Uhr fertig, **nach** der Auswertung. Der Bauchat hat sie nicht gelesen; der Prüfchat liest sie: `phm\hm-o151-d2640fe9\sim-ergebnisse\o151-l1\testergebnisse-o151-l1.xlsx` und `details\`.

## Prüfpunkte
**1 Umsetzung gegen Entscheidung.** Je Entscheidung von Matthias: umgesetzt, abweichend oder vergessen? Sind die sieben Bauentscheidungen in seinem Sinn, oder hätte er gefragt werden müssen? Steckt eine Hilfsgröße darin?

**2 Abdeckung.** Alle Stellen suchen, die Position, Platzplan, Höchstgebot oder Marktpreis lesen oder setzen. Welche Folge steht nicht in der Wirkungstabelle? Welche hat keine Kennzahl und fehlt auch unter „Nicht geprüft“?

**3 Bekannte Schwachstellen.**
- Preise: Sie bleiben über zwölf Saisons etwa gleich, während die Budgets wachsen (Preis Stärke 9 gegen Budget 0,83 / 0,80 / 0,84, Ziel ab 0,85). Der Bauchat sagt „keine Abwärtsspirale“. Trägt das? Die Preise lernen aus Abschlüssen, und diese liegen im Mittel jetzt unter dem Marktpreis (0,98, vorher 1,02).
- Weltschnitt der Stärke +0,42 statt +0,29 (Ziel ±0,3), Spieler ab 13 1,23 (Ziel bis 1,15). Die Ursache ist nur vermutet (Liga 2 und 3 können sich bessere Spieler leisten). An den Rohdaten klären: Zugänge, Abgänge, Nachwuchs, Alter, ungenutztes Geld.
- Restliche 8 Zusagen über 4×: alle Liga 1, Spieler bis 22 Jahre. Kommt das vom Zuschlag für U23-Pflichtplätze, wie vermutet, oder von etwas anderem?
- `financialPower` und der Zuschlag für freies Geld (`ROOM_VALUE`) multiplizieren sich im Plan B. Welche Gebote sind dadurch höchstens möglich?
- Plan B: Mehrere eigene Gebote können denselben Kandidaten zählen.
- `ClubPlan.seats`: Verliert der Verein den Vermerk, wenn sein Plan bei offenem Gebot neu entsteht?
- U20 beim Manager: Was passiert mit der U20-Mannschaft, und was mit dem Spieler, wenn er später kostenlos ersetzt wird?
- Beide Schalter aus = Fingerabdruck gleich: Deckt das alle geänderten Stellen ab?

**4 Kennzahlen und Ziele.** Messen `ksFew`, `ksForeign` und `ksOver4` wirklich, was sie sollen (z. B. Verletzte, Verliehene, Lückenfüller, Zeitpunkt 1. September)? Die Ziele stammen aus Startwelt und Falldaten, DEL-Werte wurden nicht recherchiert: Gibt es brauchbare Referenzen?

**5 Aussagekraft.** Vier Welten: Welche Aussagen in `auswertung.md` tragen die Daten, welche nicht? Gibt es in `vergleich.csv` oder `regression.md` eine Verschlechterung, die nicht genannt ist?

**6 Tests.** Welche neue Regel hat keinen Test? Wurden bestehende Tests nur angepasst, damit sie grün sind (`tests/club/gebotsgrenzen.test.ts`)?

**7 Architektur.** Projektanweisung Abschnitt C und `CLAUDE.md`. Was muss beim Abbau der Schalter mit weg (z. B. `club/bid.ts`)?

## Ergebnis
Als `docs/o151-b66-pruefbericht.md` auf `o151-b66` (nur Doku, Push mit `[skip ci]`), dazu im Chat höchstens zwei Bildschirmseiten:

1. **Urteil:** übernehmen, übernehmen mit Auflagen oder erst nachbessern, mit Begründung in zwei Sätzen
2. **Funde** als Tabelle: Fund · Beleg (Datei und Zeile oder Zahl) · Folge im Spiel · Schwere (blockiert, vor R1, später) · Vorschlag
3. **Was fehlt** in Wirkungstabelle und Abdeckungsliste
4. **Aussagen der Auswertung, die nicht tragen**
5. **Nicht geprüft** mit Grund

Findet der Prüfchat nichts Blockierendes, sagt er das klar und erfindet keine Funde.
