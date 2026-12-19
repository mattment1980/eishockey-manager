# Prüfauftrag: Gegenprüfung der Abdeckungsliste Schicht 3 (T-14)

Startprompt für einen **frisch gestarteten Begleit-Chat**. Du hast an Schicht 3 nicht mitgearbeitet. Deine Frage lautet
**„Was fehlt?“** – nicht „Stimmt das?“. Grundlage ist die Projektanweisung D („Prüfen und Kalibrieren“) und der Abschnitt
„Prüfen und Kalibrieren je Schicht“ in `docs/t14-testkonzept.md`. Vorbild: Gegenprüfung Schicht 2
(`docs/t14-daten/abdeckung-schicht2-pruefung.md`).

## Einstieg

1. `main` von `mattment1980/eishockey-manager` holen. Lesen: `CLAUDE.md`, `docs/arbeitsstand.md`.
2. Im Arbeitsstand eintragen (Art „Doku/Prüfung“, Kennung T-14, ohne Zweig) und sofort nach `main`.
3. Lesen: `docs/t14-daten/abdeckung-schicht3.md` (die Liste, mit den Entscheidungen E3.1–E3.6),
   im Testkonzept Schicht 3 (Fragen, Kennzahlen K3.1–K3.17, Stellschrauben, Einsortiert),
   Fachdokumente `docs/zustand-im-spiel.md` (P-22), `docs/p25-fitness-belastung.md` (P-25), `docs/ruhe-im-verein.md` (P-12, R21/R23).
4. Code-Stand: `main` (Schicht 2 und Schicht 8 Teil 1 sind online).

**Zielarten in Schicht 3** (E3.1, E3.2): Designziel (beschlossenes Ziel, z. B. R21/R23, P-25, P-22) oder „ohne Ziel“.
Es gibt in dieser Schicht **keine DEL-Bänder**; das Spielbild der Welt behält die Bänder aus Schicht 2 (Zeile A27).

## Was du prüfst

Gehe die Quellen selbst durch und gleiche gegen die Liste ab. Für jede Fundstelle gilt: Steht sie in der Liste
(Abschnitt A oder B), mit Kennzahl und Designziel oder mit der Entscheidung „ohne Ziel“?

1. **Stellschrauben des Zustands:** jede Gruppe in den `config/`-Dateien `playerState.ts`, `chemistry.ts`, `condition.ts`,
   `load.ts`, `injuries.ts`, `relations.ts`, `calm.ts`, `psyche.ts`, `events.ts`, `traits.ts`, `p12.ts`, dazu die
   zustandsnahen Gruppen in `training.ts`, `board.ts`, `market.ts` (`BOND`, `FAN_FAV`, `COACH_CHANGE`, `STAFF_QUALITY`,
   `PSYCH_STAFF`), `season.ts` (`PREVIEW`, `SHORTAGE`), `engine.ts` (`LINEUP`). Gehört jede in Schicht 3 oder in eine andere
   Schicht (Abschnitt C der Liste)? Gibt es weitere `config/`-Gruppen, die Fitness, Form, Moral, Chemie, Kabine, Ruhe,
   Verletzungen oder Belastung verändern?
2. **Wo der Zustand wirkt:** Einstieg `core/src/lineup/` (`dayStrength`, Aufstellung, Rotation), `core/src/engine/k08/`
   (Bereitschaft, Tank, Spielmoral, Torhüter-Tagesform), `core/src/team/` (Beziehungen, Kabine, Ruhe), `core/src/training/`,
   KI-Entscheidungen zu Aufstellung, Schonung und Gegenmitteln. Gibt es Wirkungen, die keine Zeile abdeckt?
3. **Zahlen, die der Spieler sieht:** alle Zustandswerte, die die Oberfläche zeigt – Kader und Spielerprofil (Form, Moral,
   Kondition, Frische, Fitness, aktuelle Stärke, Charakter, Bindung), Fitness- und Physio-Seiten, Verletzungen,
   Kabine und Ruhe im Verein (Beziehungen, Stimmung, Trend, Frühwarnung), Training (Moral-Änderung), Spielvorschau,
   Postfach/Feed/Ereignisse, Vorstand (Vertrauen), Tabelle (Form-Spalte), Statistik (Eiszeit). Fundstellen in
   `apps/web/src` (Texte mit `data-tip` helfen beim Suchen).
4. **Was gespeichert und ausgewertet wird:** Zustandsfelder im Schema (`packages/schema/src/player.ts`, `club.ts`,
   `competition.ts`) und im Bericht von `simlab` (`packages/data/src/lab/`). Gibt es gespeicherte oder ausgewertete Zahlen,
   die nicht in der Liste stehen?
5. **Ziele:** Ist jedes Designziel auf eine Entscheidung zurückführbar (R21/R23, P-25, P-22, E2.2, O-59, …)? Fehlt bei einer
   Zeile Liga 1, 2 oder 3, wo die Ligen sich unterscheiden (z. B. Fitness je Liga)?
6. **Messweg:** Gibt es für jede Zeile mit Designziel einen Weg, sie zu messen (Welt-Lauf, Labor, Labor mit gesetztem
   Zustand, Variante)? Wo das Werkzeug fehlt, ist es in Abschnitt E der Liste genannt?
7. **Querbezüge:** Welche Kennzahlen bedingen sich und müssen gemeinsam betrachtet werden (z. B. Größe des Zustands,
   Abstand nominell/real und Serien; Belastung, Verletzungen und Rotation)? Ist das erkennbar?

## Was du nicht tust

- Keine Kalibrierung, keine Läufe, keine Code-Änderung.
- Keine Bewertung, ob die Ziele „richtig“ sind – nur, ob sie da und belegt sind.
- Keine DEL-Recherche (E3.2).

## Ergebnis

Eine Datei `docs/t14-daten/abdeckung-schicht3-pruefung.md` nach `main`:

- **Fehlende Zeilen:** je Fund die Fundstelle (Datei, Gruppe bzw. Anzeige), warum sie zählt, Vorschlag für Kennzahl und
  Designziel oder „ohne Ziel – Matthias entscheidet“.
- **Lücken in vorhandenen Zeilen:** fehlendes Ziel je Liga, fehlende Quelle, fehlender Messweg.
- **Andere Schicht:** Fundstellen, die nicht in Schicht 3 gehören, mit Ziel-Schicht.
- **Fazit in einem Satz:** vollständig oder nicht.

Danach aus dem Arbeitsstand austragen und Matthias das Fazit mit den Funden kurz berichten (Deutsch, knapp,
Fachbegriffe gern Englisch).
