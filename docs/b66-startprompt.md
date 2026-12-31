# Übergabe: Positionen im KI-Kader (B-66), Stand 31.12.2026

Fortsetzung des Chats „Schicht 6 Umbau“. Plan: Code aufräumen ✓ → Excel ✓ → Testumgebung ✓ → **Positionen im Kader und Gehalts-Ausreißer (B-66, O-151)** → Schicht 7.

## Einstieg

1. Zweig `t14-runde` auschecken (dort liegt auch der noch nicht veröffentlichte Code von A-139 und A-141), `CLAUDE.md`, `docs/arbeitsstand.md`, `docs/uebergabe.md` lesen.
2. Backlogeintrag B-66 lesen (Vorab-Analyse mit Zahlen).
3. **Noch nichts bauen und nichts rechnen.** Erst den Vorschlag zu B-66 nach dem Schema Situation, Complication, Solution, Recommendation vorlegen, ein Punkt nach dem anderen.

## Vorgabe von Matthias zu B-66

Bevorzugt auf der richtigen Position verpflichten; geht das nicht, die nächstbeste. Nur die Auswahl der KI ändern, der Marktpreis bleibt bei Sturm, Abwehr, Tor.

## Befund (am Code gelesen, Zahlen aus den Endständen von S6-L2)

- `assignSlots` (`core/src/lead/slotPlan.ts`) setzt überzählige Spieler auf Plätze fremder Position. Der Platz gilt dann als besetzt und wird nicht gesucht. Betroffen: 1.556 von 9.614 Stammplätzen (16 %).
- `club/planMarket.ts` sucht Kandidaten nur nach Gruppe (F/D/G) und bewertet sie ohne den Abzug auf der Position des Platzes.
- Weitere Stellen mit `group(position)`: `club/terms.ts`, `marketAi.ts`, `replaceYouth.ts`, `squadMinimum.ts`, `leavers.ts`, `agents.ts`, `lead/squad.ts`, `lineup/shortage.ts`, `data/transition.ts`, `data/rebuild.ts`. Je Stelle prüfen, ob die Position zählen muss.

## Idee des alten Chats (Entwurf, nicht entschieden, bitte selbst prüfen)

1. Platzplan: zuerst eigene Position, dann Ergänzungsplätze (FX/DX), erst zuletzt fremde Position. Fehlende Positionen bleiben so sichtbar offen.
2. Kauf: Stärke auf dem gesuchten Platz (`slotRating`) statt Gesamtstärke.
3. Ergänzungsplätze: Position, auf der der Verein am dünnsten besetzt ist.
4. Verteidiger für Sturmplätze (15 % Abzug) nicht als Kaufkandidaten.

## O-151 (Gehalts-Ausreißer)

Prüft ein unabhängiger Chat nach `docs/o151-pruefbriefing.md`; Bericht kommt nach `docs/o151-pruefbericht.md`. Vorschlag A ist zurückgezogen. Bis zum Bericht an den Geboten (`club/bid.ts`, Grenzen in `planMarket.ts`) nichts ändern. Beide Themen fassen `planMarket.ts` an: gemeinsam bauen und mit **einem** Lauf messen (vorher fragen), danach Regression gegen Schicht 5 und 6.

## Offen aus dem alten Chat

- A-139 (Excel) und A-141 (Testumgebung) sind fertig auf `t14-runde` und warten auf „Deploy“; davor `pnpm check:full` und Rücksprungzweig `release/v1.63`.
- Die Excel-Datei ist noch nicht am Ende eines frischen Laufs erzeugt worden, nur aus S6-L2.
- Würfeltabelle `packages/sim/calibration.json` meldet einen alten Engine-Stand: beim nächsten Würfellauf neu eichen.
- Schicht 11: A-154 (Berichte zusammenlegen), A-155 (Labor-Code neu ordnen).
- Beim Nachspielen eines Laufs den Code-Stand aus `STAND.txt` im Laufordner nehmen (S6-L2: `e1c30471`), nicht den letzten Commit nach Uhrzeit.
