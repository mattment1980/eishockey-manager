# Prüfauftrag: Gegenprüfung der Abdeckungsliste Schicht 2 (T-14)

Startprompt für einen **frisch gestarteten Begleit-Chat**. Du hast an Schicht 2 nicht mitkalibriert. Deine Frage lautet
**„Was fehlt?“** – nicht „Stimmt das?“. Grundlage ist die Projektanweisung D („Prüfen und Kalibrieren“).

## Einstieg

1. `main` von `mattment1980/eishockey-manager` holen. Lesen: `CLAUDE.md`, `docs/arbeitsstand.md`.
2. Im Arbeitsstand eintragen (Art „Doku/Prüfung“, Kennung T-14, ohne Zweig) und sofort nach `main`.
3. Lesen: `docs/t14-daten/abdeckung-schicht2.md` (die Liste), `docs/t14-daten/statistik-del.md` (DEL- und DEL2-Bänder),
   im Backlog O-79, O-81, O-82, im Testkonzept `docs/t14-testkonzept.md` Schicht 2 (Ergebnis, E2.7–E2.33).
4. Code-Stand für die Prüfung: Zweig `t14-runde` (enthält Schicht 8 Teil 1 und die Zielwerte in
   `packages/data/src/lab/analyse.ts`, Gruppe „Spielstatistik“).

## Was du prüfst

Gehe die Quellen selbst durch und gleiche gegen die Liste ab. Für jede Fundstelle gilt: Steht sie in der Liste
(Abschnitt A oder B), mit Kennzahl und Band oder mit der Entscheidung „ohne Ziel“?

1. **Stellschrauben, die im Spiel wirken:** jede Gruppe in `packages/core/src/config/k08.ts` und `config/duels.ts`.
   Dazu jede andere `config/`-Datei, die die Engine während eines Spiels liest (Einstieg `core/src/engine/k08/`,
   z. B. Zustand, Moral/Stimmung, Eigenschaften): Gehört sie in Schicht 2 oder in eine andere Schicht? Wenn andere
   Schicht: ist das in der Liste vermerkt?
2. **Zahlen, die der Spieler sieht:** alle Werte aus dem Spiel, die die Oberfläche zeigt – Spielbericht
   (`apps/web/src/components/GameReport.tsx`), Live-Spiel (`LiveMatch.tsx`, `PressureMeter.tsx`), Liga- und Teamstatistik
   (`views/league/League.tsx`), Spielerprofil und Karrierestatistik (`PlayerProfile.tsx`, `CareerStats.tsx`), Tabelle,
   Ticker und Kommentar (`core/src/content/`, `engine/k08/record.ts`), Rekorde und Ruhmeshalle, Noten und Sterne.
3. **Was die Engine aufzeichnet** (`engine/k08/record.ts`, Spielergebnis im Schema `packages/schema/src/competition.ts`,
   `player.ts`, `archive.ts`): Gibt es aufgezeichnete Zahlen, die gezeigt oder ausgewertet werden, aber nicht in der Liste
   stehen?
4. **Bänder:** Ist jedes Band auf eine Quelle zurückführbar (DEL/DEL2-Saison, Abgleich 04.12.2026, Entscheidung
   Matthias)? Fehlt bei einer Zeile Liga 1, 2 oder 3?
5. **Messweg:** Gibt es für jede Zeile mit Band einen Weg, sie zu messen (Welt-Lauf, Spiel-Labor, Statistik-Bericht)?
   Wo der Messweg fehlt, ist das in Abschnitt D der Liste genannt?
6. **Querbezüge:** Gibt es Kennzahlen, die sich gegenseitig bedingen und gemeinsam betrachtet werden müssten
   (z. B. Schussversuche, Blocks, Anteil aufs Tor; Vorlagen je Tor und Punkte der Verteidiger), und ist das erkennbar?

## Was du nicht tust

- Keine Kalibrierung, keine Läufe, keine Code-Änderung.
- Keine Bewertung, ob die Bänder „richtig“ sind – nur, ob sie da und belegt sind.

## Ergebnis

Eine Datei `docs/t14-daten/abdeckung-schicht2-pruefung.md` nach `main`:

- **Fehlende Zeilen:** je Fund die Fundstelle (Datei, Gruppe bzw. Anzeige), warum sie zählt, Vorschlag für Kennzahl und
  Quelle eines Bands oder „ohne Ziel – Matthias entscheidet“.
- **Lücken in vorhandenen Zeilen:** fehlendes Band je Liga, fehlende Quelle, fehlender Messweg.
- **Andere Schicht:** Fundstellen, die nicht in Schicht 2 gehören, mit Ziel-Schicht.
- **Fazit in einem Satz:** vollständig oder nicht.

Danach aus dem Arbeitsstand austragen und Matthias das Fazit mit den Funden kurz berichten (Deutsch, knapp,
Fachbegriffe gern Englisch).
