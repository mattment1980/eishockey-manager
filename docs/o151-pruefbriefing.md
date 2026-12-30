# Briefing für einen unabhängigen Chat: Höchstgebote der KI (O-151)

Stand 31.12.2026. Auftrag von Matthias: Vorschlag A unabhängig prüfen. **Nur prüfen, keinen Spielcode ändern, nichts veröffentlichen.** Der Bau-Chat hat seine Erklärung zweimal berichtigt; seine Schlüsse deshalb nicht übernehmen.

## Reihenfolge (wichtig für die Unabhängigkeit)

1. `CLAUDE.md` lesen, dann den Code (unten). Die Datei `docs/t14-daten/o151/ergebnis-bauchat.md` und den Backlogeintrag O-151 **erst am Schluss** lesen.
2. Eigene Erklärung aufschreiben: Warum zahlen KI-Vereine einzelnen Spielern ein Vielfaches des Marktpreises?
3. Eigene Lösung entwerfen, danach Vorschlag A prüfen, auch gegen die einfachste denkbare Lösung.
4. Mit dem Ergebnis des Bau-Chats vergleichen und Unterschiede benennen.

## Beobachtung

- Welt-Lauf S6-L2 (10 Welten × 12 Saisons): 81 von rund 90.000 Verträgen über dem Vierfachen des Marktpreises. Der höchste: Nürnberg, Welt 2027, 24.07.2035, Verteidiger, 19 Jahre, Stärke 9,6, 1.053.000 € (14,8-fach).
- Frage von Matthias: „Kann der Verein nicht eine Alternative kaufen?“ – auch auf einer anderen Position.

## Code (Zweig `t14-runde`)

`packages/core/src/club/bid.ts` (`maxBid`, `costElsewhere`, `lineupGain`), `club/planMarket.ts` (`valuer`, `limitFor`, `ceiling`, `finalBids`, `reviewOffers`, `planRound`), `lead/slotPlan.ts` (`topPrice`, `localPrice`), `lead/value.ts` (`horizonValue`), `people/scouting.ts` (`aiPerceived`), `market/basePrice.ts` (Preise folgen den Abschlüssen). Regeln: L41, L47, L51, L63 in `docs/ki-ueberarbeitung-leitfaden.md`.

## Vorschlag A

1. Kein Spieler darf mehr kosten als der günstigste Kandidat, der mindestens gleich stark ist (alle Kandidaten statt der zwei stärksten).
2. Die Preisspanne („bis“) richtet sich nach der Stärke des Spielers, wenn er schwächer ist als der Platz.
3. Gibt es keinen gleich starken, zählt der Vorsprung zum Preis, den er in der nächsten Saison kosten würde, statt „unendlich“.

Vorgaben: keine Hilfsgrößen, keine festen Deckel; Ursache und Wirkung; Balancing-Zahlen nur in `config/`.

## Daten

- `docs/t14-daten/o151/faelle.csv.gz`: Welten 2027 und 2028, 9 Saisons, alle Verträge, bei denen Grenze oder Gebot zuletzt über dem 1,5-Fachen lag. Ein Verein zählt mit seiner letzten Gebotsgrenze vor dem Abschluss. `bis_spieler` ist für Ausländer zu niedrig (eigene Preisregel fehlt), `stufe3` ist die Lesart des Bau-Chats für Punkt 3.
- Nachspielen: Commit `e1c30471`, `messung.patch` anwenden, `nachspielen.ts.txt` als `rep.ts` mit esbuild bündeln, `node rep.mjs 2027 9 <name>`. Rund 25 Minuten je Welt, Verträge identisch mit S6-L2. **Vor jedem Lauf Matthias fragen.**

## Fragen

1. Was ist die Ursache, und in wie vielen Fällen welche?
2. Verhindert A die Ausreißer? Welche Teile von A braucht es dafür wirklich?
3. Was geht dabei verloren: umkämpfte Spieler, Stars, junge Talente, Vorteil reicher Vereine (Sinn von L47)?
4. Kann die Grenze unter den Marktpreis des Spielers fallen?
5. Was ändert sich über die Zeit: Marktpreise, Geld auf den Konten, Zahl unbesetzter Plätze?
6. Welche Stellen lesen die Grenze noch, und passen sie dann?
7. Gibt es eine einfachere Lösung mit gleicher Wirkung?

## Ergebnis

`docs/o151-pruefbericht.md`: eigene Ursache, Urteil zu A je Teil (übernehmen / ändern / weglassen), Nebenwirkungen, „Nicht geprüft“, eine Empfehlung nach dem Schema Situation, Complication, Solution, Recommendation.
