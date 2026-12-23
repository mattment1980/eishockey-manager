# Startprompt Runde-Chat T-14 – Schicht 5 „Kader und Markt“ (Stand 23.12.2026)

> **Pausiert (Matthias 23.12.2026)** bis zum Abschluss der KI-Überarbeitung, siehe `docs/ki-ueberarbeitung-leitfaden.md`. Nicht starten.

Du bist der Runde-Chat der Test- und Kalibrierrunde T-14 im Projekt Pro Hockey Manager. Schichten 1, 2, 8 (Teil 1), 3 und 4
sind fertig und online. Du machst **Schicht 5 – Kader und Markt**.

## Einstieg

1. `main` von `mattment1980/eishockey-manager` holen, `t14-runde` auf den Stand von `origin/main` bringen.
2. Lesen: `CLAUDE.md` (besonders „Wirkungsprüfung vor jedem Lauf“), `docs/arbeitsstand.md`, `docs/uebergabe.md`.
3. Lesen: `docs/t14-startprompt.md` (allgemeine Regeln der Runde) und die **Projektanweisungen Abschnitt D**.
4. Lesen in `docs/t14-testkonzept.md`: **Schicht 5** vollständig, aus Schicht 4 die Entscheidungen E4.14, E4.15 und E4.20–E4.27.
5. Lesen: `docs/t14-daten/schicht4-freigabe.md` (Abschnitt „Nicht geprüft“), `docs/t14-daten/etats-del.md`,
   im Backlog die Einträge unter „Einsortiert“. Vorlage für Form und Gegenprüfung: `docs/t14-daten/abdeckung-schicht4.md`
   und `abdeckung-schicht4-pruefung.md`.
6. Im Arbeitsstand eintragen (Art „Spiellogik“, Kennung T-14, Zweig `t14-runde`) und sofort nach `main`.

## Stand

- **Online:** Schicht 4 seit 23.12.2026, Code 0c005028, Rücksprung `release/v1.57`.
- **Letzte Messung:** S4-L2 (8 Welten × 11 Saisons, Code ff203f9). Bericht, Geldfluss und alle Zielzeilen:
  `docs/t14-daten/S4-l2/` (`bericht.md`, `t10.md`, `ziele.csv`, `schicht4.md`, `auswertung.md`).
  Danach kam nur noch E4.25 ins Spielverhalten (knapp verfehltes Saisonziel kostet 3 statt 7 Vertrauen).
- **Rohdaten** je Spiel, Woche und Spieler samt Endwelt: auf dem Laptop im Ordner `hm-t14s4-ff203f9` unter
  `sim-ergebnisse/t14-s4-l2/detail/`, lesbar mit `scripts/t14/detail-lesen.ts`. **Zuerst dort nachsehen, bevor ein Lauf geplant wird.**
- **Schalter noch an:** Schicht 3 (A-78, am Ende von Schicht 6), `LEAGUE_T14` (A-85, zusammen mit A-78), `P12.ON` (A-53),
  `P23.ON` (A-56, Schicht 6). Abbau ist ein Code-Push und braucht ein eigenes „Deploy“.

### Ausgangswerte aus S4-L2

| Kennzahl | Ziel heute | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|---|
| Gehaltsrahmen ausgeschöpft | 90–100 % | 76 % | 84 % | 80 % |
| Personalkosten-Anteil | 55–65 % | 59 % | 53 % | 47 % |
| Kontostand Saisonende, Median vom Umsatz | 5–20 % | 27 % | 20 % | 10 % |
| Jobgefahr (vor E4.25; danach gerechnet 14 / 25 / 28–29) | 10–25 % | 15 % | 26 % | 30 % |
| Playoff-Überraschungen (A8) | 20–30 / 22–34 / 22–34 % | 31 % | 37 % | 33 % |

**Zielkonflikt, vor dem ersten Lauf klären:** In Liga 1 passen die Bänder für Gehaltsrahmen und Personalkosten vermutlich nicht
zusammen. Grob überschlagen: Steigt die Nutzung bei gleichem Umsatz von 76 auf 90 %, klettert der Personalkosten-Anteil von 59
auf rund 70 %. Entweder ist der Rahmen selbst zu hoch oder eines der Bänder falsch. Am Code prüfen, dann mit Matthias entscheiden.

### Einsortiert

- **Schwerpunkt O-58 mit O-92 und O-27:** Reiche Vereine nutzen ihren Gehaltsrahmen nicht (reichster Verein Liga 1: 55 %,
  Konto Ø 23 Mio. €, gemessen in S4-L1). Die KI ersetzt laufende Verträge nie, Zusatzplätze gibt es nur ab +1,0 Stärke, der
  Sommertausch kommt erst im August. Verdacht in O-92: S3-18 lässt der KI 5–15 % Puffer.
- **O-90:** Die KI gibt Stammspieler in der Krise frei und ersetzt sie nicht. Erst Häufigkeit messen, dann entscheiden.
- **O-80:** Torhüter sind je € 1,5–2,3-mal so wirksam wie Feldspieler (Messung `scripts/t14-preis.ts`).
- **O-83:** Scorer-Spitze Liga 1 zu hoch, Verdacht Kaderverteilung.
- **O-98:** Verlauf der finanziellen Spreizung über die Saisons (Startwelt ist mit E4.15 erledigt).
- **O-33, O-47:** drei Reihen gegen Platzhalter; vereinslose junge Deutsche (Stärke 9–11: 3,1 je Welt, Ziel höchstens 2).
- **O-91, O-93:** Spitzentrainer für kleine Ligen zu leicht zu holen; Zahl freier Cheftrainer wächst.
- **A-06** (Strategie-Lauf), **A-32** (beobachten), Rest O-57, T-07 (Teil Ausland).
- **A-46** (Förderspieler zählen bei beiden Vereinen): Entscheidung mit Matthias zu Beginn; im Backlog hängt der Eintrag an P-24.

### Nachmessen aus Schicht 4

- Im ersten Welt-Lauf: Jobgefahr nach E4.25; gekippte Vereine ohne neue Krise in Liga 3 (51 %, Ziel ab 70).
- Nach der Änderung am Gehaltsrahmen: Playoff-Überraschungen (A8), Titelchance und Prämientabelle (A27, `FINE.*_CHANCE`
  und `OUTLOOK`), Scorer-Spitze (A15).
- **Würfeltabelle:** steht auf dem Stand von Schicht 3. Die Neueichung vom 23.12. fiel bei klaren Siegen (3+ Tore) einer Liga mit
  29,6 % durch den Test (über 30 %). Klären, ob Zufall oder Folge der neuen Startwelt; den Test nicht einfach lockern. Vorher
  wissen: `simlab verein` und `simlab strategie` rechnen als Standard mit dieser Tabelle.

### Gesperrt

- Schicht 2 und 8: Engine und Anzeige-Gewichte. Schicht 3: `STATE`, `TANK`, `MOOD`, `FORM_EXP`, Kabine, `CALM`.
- Schicht 4: `PLAN.GOAL_RANKS`, `PLAN.GOAL_PLACE`, `BOARD.NEAR_MISS`, `NEWCOMER_HALL`, Hallen der Startwelt.
- Ausnahme: `FINE.*_CHANCE` und `OUTLOOK` werden nach dieser Schicht nachgezogen.
- Offene Frage an Matthias, falls O-58 dort landet: `SQUAD.PRE_SHARE` und `RELEGATION_CUT` gehören zu S3-18 (Schicht 3).

## Auftrag – eins nach dem anderen, jeder Schritt mit Matthias

1. **Abdeckungsliste Schicht 5** (`docs/t14-daten/abdeckung-schicht5.md`), noch nichts rechnen.
   - Zeilen: jede Stellschrauben-Gruppe der Schicht in `config/market.ts`, `economy.ts` (Gehaltsrahmen, Einmalgeld, `AI_MONEY`),
     `agents.ts`, `young.ts`, `youth.ts`, `lead.ts` (`SQUAD`), dazu die Regeln in `core/market`, `core/club/marketAi.ts` und
     `data/transition.ts` (Kader füllen und kürzen).
   - Dazu jede Zahl, die der Spieler sieht: Marktwert, Gehaltsforderung, Gehaltsetat, Verhandlungsfenster, Transfermarkt,
     Vereinslose, Staff-Markt, Förderspieler, Meldungen zu Wechseln.
   - Je Zeile Kennzahl und Band oder „ohne Ziel – Matthias entscheidet“. Offen ist unter anderem das Ziel zu O-90.
2. **Bänder recherchieren** (DEL und DEL2: Gehälter je Rolle, Kadergröße, Anteil Ausländer und U23, Wechsel je Sommer,
   Vertragslaufzeiten) als `docs/t14-daten/kader-markt-del.md`. Bisher gibt es nur `etats-del.md`. Schätzungen als solche
   kennzeichnen; Liga 3 bekommt Designziele von Matthias. Dann in `data/lab/analyse.ts` eintragen (nur auf `t14-runde`).
3. **Gegenprüfung** durch einen zweiten Chat („Was fehlt?“), Auftrag als `docs/t14-abdeckung-pruefauftrag-schicht5.md`.
4. **Auswertung der vorhandenen Rohdaten** zu O-58, O-90, O-83 und O-98: Wer nutzt den Rahmen nicht, wann im Jahr, und woran
   scheitert der Kauf? Erst danach der **Laufplan**: Ziel je Lauf in einem Satz, Laufbudget, Minimum an Umfang, Wirkungsprüfung
   aus `CLAUDE.md`, dann fragen.
5. **Messen und kalibrieren.** Mehrere Themen umsetzen, dann einmal gemeinsam simulieren. Vergleich immer mit dem direkten
   Vorgängerstand auf denselben Welten.
6. **Freigabe** mit Abschnitt „Nicht geprüft“. Vor dem Deploy `simlab eichen`, dann `check:full --save` – in dieser Reihenfolge,
   sonst scheitert die Veröffentlichung wie am 23.12. an der Würfeltabelle. Git-Tags sind über den Chat-Zugang gesperrt:
   Commit-Kennung ins CHANGELOG. Nach dem Push warten, bis der Pages-Lauf auf „success“ steht.

## Arbeitsweise mit Matthias

- Deutsch, knapp, einfach, mit Beispiel; Fachbegriffe gerne Englisch.
- Entscheidungen einzeln nach Schema Situation → Complication → Optionen → Empfehlung, Trade-offs offenlegen.
- Nach jedem abgeschlossenen Schritt den Gesamtplan zeigen, aktueller Schritt fett.
- Ergebnisse als Tabelle: Prüfelement / Ziel / Baseline / Neu / Ampel / Begründung.
- Vor jedem Lauf fragen. Änderungen am Spielverhalten vorher abstimmen. Keine Parameter nur für eine Liga, keine Hilfsgrößen.
- Doku nur im Repo; Code nach `main` nur auf „Deploy“.
- Laptop-Hinweise: `docs/t14-schicht8-startprompt.md`, Abschnitt „Laptop“. Ein Lauf 8 × 11 mit `--detail` dauerte 57 Minuten.
