# Prüfauftrag: Gegenprüfung Abdeckungsliste und Messfühler Schicht 5 (T-14, K-22)

Für einen **frisch gestarteten Chat**, der an K-22 und Schicht 5 nicht mitgebaut hat. Leitfrage: **„Was fehlt?“**, nicht „Stimmt das?“.

## Einstieg

1. `main` von `mattment1980/eishockey-manager` holen, `CLAUDE.md` und `docs/arbeitsstand.md` lesen, dich dort eintragen (Doku/Prüfung, T-14) und sofort nach `main`.
2. `docs/t14-daten/abdeckung-schicht5.md` ganz lesen, besonders E (Entscheidungen) und H (Messfühler, Auslegungen, Lücken). Dazu `docs/ki-ueberarbeitung-leitfaden.md` (L1–L57), `docs/ki-ueberarbeitung-pruefbericht.md`, `docs/ki-ueberarbeitung-pruefbericht-2.md`, `docs/t14-daten/kader-markt-del.md`.
3. Code nur auf Zweig **`k22-ki`**: `packages/data/src/lab/k22.ts`, `money.ts`, `squads.ts`, `squadValues.ts`, `run.ts`, Ziele `km…` und `ks…` in `analyse.ts`; Berichte `scripts/simlab-k22.ts`, `scripts/simlab-k22-markt.ts`; Protokoll `packages/core/src/base/labProbe.ts` mit allen Aufrufen von `probe(`; Test `tests/k22-messung.test.ts`.

## Was du prüfst

1. **Fehlende Zeilen:** Hat jede Stellschraube in `config/k22.ts`, `market.ts`, `lead.ts` (`SQUAD`, `LEAD`) und jede Entscheidung L1–L57 eine Zeile mit Kennzahl und Band oder „ohne Ziel“? Welche Folge einer Regel sieht keine Zeile?
2. **Misst der Fühler, was die Zeile sagt?** Jede Zeile gegen den Code: Zeitpunkt, Zähler, Nenner, Liga, welche Saisons zählen. Suche nach Fällen, die still herausfallen (leere Daten, Absteiger in die Regionalliga, Neulinge, Förderspieler, ein Verein wechselt die Liga).
3. **Kann ein Fehler grün aussehen?** Zum Beispiel, weil ein Mittelwert ein Problem einzelner Vereine verdeckt, ein Band zu weit ist oder „keine Daten“ übersehen wird.
4. **Auslegungen in Abschnitt H:** Welche würdest du Matthias zur Entscheidung vorlegen?
5. **Reicht der geplante Lauf** (1 Welt × 5 Saisons, danach 4 Welten × 12) für jede Zeile? Welche Zeile hat dann zu wenige Fälle?
6. **Wechselwirkungen:** Welche zwei Zeilen zusammen würden ein Problem zeigen, das keine allein zeigt (etwa Preise, Budgets und Bestand der Welt)?

## Grenzen

Keine Simulation, auch keinen kleinen Testsommer, ohne ausdrückliches Ja von Matthias. Tests im Repo darfst du laufen lassen. Keine Code-Änderung, kein Push auf `k22-ki`, kein Deploy. Doku darf nach `main`.

## Ergebnis

`docs/t14-daten/abdeckung-schicht5-pruefung.md` nach `main`:
- **Funde** nach Gewicht: Fundstelle (Datei, Zeile), was fehlt oder falsch misst, Beispiel, Vorschlag.
- **Entscheidungen für Matthias:** Situation → Complication → Solution → Recommendation, je Punkt einzeln.
- **Nicht geprüft**, mit Grund.
- **Fazit in einem Satz:** bereit für den Probelauf oder nicht?

Danach aus dem Arbeitsstand austragen und Matthias kurz berichten (Deutsch, knapp, mit Beispiel).
