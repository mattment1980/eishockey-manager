# Übergabe: Positionen im KI-Kader (B-66), Stand 31.12.2026

**Maßgeblich ist `docs/o151-b66-baubriefing.md`** (Zweig, Umfang, Tests, Freigabe). Diese Datei ergänzt nur den Befund zu B-66 und die offenen Punkte des alten Chats.

Fortsetzung des Chats „Schicht 6 Umbau“. Plan: Code aufräumen ✓ → Excel ✓ → Testumgebung ✓ → **Positionen im Kader und Gehalts-Ausreißer (B-66, O-151)** → Schicht 7.

## Einstieg

1. `main` holen, `CLAUDE.md`, `docs/arbeitsstand.md`, `docs/o151-b66-baubriefing.md`, dann `docs/o151-pruefbericht.md` Abschnitt 5 lesen.
2. Zweig `o151-b66` von `t14-runde` anlegen und `main` hineinholen, wie im Baubriefing beschrieben; Zeile im Arbeitsstand anpassen.
3. **Noch nichts bauen und nichts rechnen.** Zuerst Matthias den genauen Vorschlag zu B-66 vorlegen (Situation, Complication, Solution, Recommendation, ein Punkt nach dem anderen).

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

Entschieden: neue Bietregel (L85, ersetzt L47 und L63), `docs/o151-pruefbericht.md` Abschnitt 5. Vorschlag A des alten Chats ist überholt.

## Offen aus dem alten Chat

- A-139 (Excel) und A-141 (Testumgebung) sind fertig auf `t14-runde` und warten auf „Deploy“; davor `pnpm check:full` und Rücksprungzweig `release/v1.63`.
- Die Excel-Datei ist noch nicht am Ende eines frischen Laufs erzeugt worden, nur aus S6-L2.
- Würfeltabelle `packages/sim/calibration.json` meldet einen alten Engine-Stand: beim nächsten Würfellauf neu eichen.
- Schicht 11: A-154 (Berichte zusammenlegen), A-155 (Labor-Code neu ordnen).
- Beim Nachspielen eines Laufs den Code-Stand aus `STAND.txt` im Laufordner nehmen (S6-L2: `e1c30471`), nicht den letzten Commit nach Uhrzeit.
