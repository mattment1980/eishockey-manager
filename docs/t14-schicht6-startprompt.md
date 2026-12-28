# Startprompt Runde-Chat T-14 – Schicht 6 „Wirtschaft“ (Stand 28.12.2026)

Du bist der Runde-Chat der Test- und Kalibrierrunde T-14 im Projekt Pro Hockey Manager. Schichten 1, 2, 8 (Teil 1), 3, 4 und 5
sind freigegeben und online, Schicht 9 ist erledigt. Messgrößen und Testsuite sind neu (online 28.12.2026). Du machst
**Schicht 6 – Wirtschaft**: Wirtschaften die Vereine glaubwürdig, und fließt das Geld in der Welt sauber?

## Einstieg

1. `main` von `mattment1980/eishockey-manager` holen, `t14-runde` auf den Stand von `origin/main` bringen.
2. Lesen: `CLAUDE.md` (besonders „Prüfen – zwei Routinen“ und „Wirkungsprüfung vor jedem Lauf“, Punkte 1–6),
   `docs/arbeitsstand.md`, `docs/uebergabe.md`, die **Projektanweisungen Abschnitt D**.
3. Lesen: `docs/t14-startprompt.md` (allgemeine Regeln der Runde), `docs/t14-laufplan.md` (Tabelle „Reihenfolge“ ab K22-B).
4. Lesen in `docs/t14-testkonzept.md`: **Schicht 6** vollständig (der Kopf „Wird nach K-22 neu aufgesetzt“ gilt; die Fragen
   darunter sind nur Ausgangspunkt) und den Abschnitt „Prüfen und Kalibrieren je Schicht“.
5. Lesen: `docs/t14-schicht5-freigabe.md` (was nach Schicht 6 verschoben wurde, „Nicht geprüft“),
   `docs/ki-ueberarbeitung-leitfaden.md` (wie die KI seit K-22 plant, baut und spart), `docs/wirtschaft.md`.
6. Lesen zur **neuen Teststruktur:** `docs/t14-messgroessen.md` (Regeln, Block 5 Geld, Ziele Block 5),
   `docs/simlab.md` (Abschnitte „Überwachte Größen“ und „Regressionsprüfung“), `docs/tests.md`.
7. Im Arbeitsstand eintragen (Art „Spiellogik“, Kennung T-14, Zweig `t14-runde`) und sofort nach `main`.
   Die alte Zeile „Runde-Chat T-14 … pausiert (Schicht 5)“ dabei ersetzen.

## Neue Teststruktur – so wird gemessen

- **Standard-Überwachung** (A-138/A-140): 77 Größen mit Ampel, je Mechanik zwei bis drei, Bericht `monitor.md` je Lauf –
  **zuerst lesen**. Für die Wirtschaft ist das Block 5 „Geld“ (17 Größen). Alles andere steht als Info ohne Ampel im Bericht.
- **Abnahme der Schicht** geht weiter (Testkonzept, „Abnahme gegen Standard-Überwachung“): Abdeckungsliste nach
  Projektanweisung D, jede Zeile mit Ziel oder „ohne Ziel – Matthias entscheidet“. Info-Zeilen bekommen dabei vorübergehend
  ein Ziel; nach der Freigabe wacht nur noch Block 5.
- **Regression:** Jeder Lauf auf den Basiswelten vergleicht automatisch gegen `docs/t14-daten/basen/schicht4.csv` und
  `schicht5.csv` (`regression.md`). Basis Schicht 5 ist S5-L8 (Welten 2026–2029 × 12 Saisons) – Läufe auf diesen Welten
  planen, sonst gibt es keinen Vergleich. Basen für Schicht 2 und 3 fehlen weiter; `schicht3.md` von Hand vergleichen.
- **Code-Tests:** beim Bauen `pnpm check:nah` (mit Bereich, z. B. `pnpm check:nah finance lead`), einmal vor dem Merge
  `pnpm check:full`, reine Umbauten `--umbau`. Tests liegen nach Bereich unter `tests/<bereich>/`.
- **Abschlusslauf** der Schicht mit `--detail`; daraus entsteht das Excel je Lauf (A-139), danach A-141 (Laborumgebung aufräumen).

## Bänder: Designziele statt DEL (Matthias 28.12.2026)

DEL- und DEL2-Werte zur Wirtschaft sind kaum belastbar (Vereine veröffentlichen wenig, Etats sind Schätzungen). Deshalb
**keine neue DEL-Recherche** für diese Schicht. Ziele sind **Designziele**, die Matthias festlegt: Was soll sich im Spiel
richtig anfühlen (z. B. „ein Aufsteiger kann die Klasse halten“, „kaum Insolvenzen“, „reich ist reicher, aber nicht
uneinholbar“)? Vorhandenes (`docs/t14-daten/etats-del.md`: Spreizung der Etats, Liga-Umsätze) nur als grobe Orientierung
nennen und als solche kennzeichnen. Für jede Zeile ohne Vorbild einen begründeten Vorschlag machen; Matthias entscheidet.

## Stand

- **Online:** Messgrößen und Testsuite seit 28.12.2026 (Rücksprung `release/v1.60`); Schicht 5 `release/v1.59`.
- **Letzte Messung:** S5-L8 (`docs/t14-daten/S5-L8/`: `bericht.md`, `k22-geld.md`, `regression.md`, `ziele.csv`,
  `auswertung.md`). Rohdaten auf dem Laptop – **zuerst dort nachsehen, bevor ein Lauf geplant wird.**
- **Schalter noch an:** `K22` (A-93), Schicht 3 (A-78, spätestens am Ende dieser Schicht), `LEAGUE_T14` (A-85, mit A-78),
  `P12.ON` (A-53), `P23.ON` (A-56, nach dem Vergleich T-15). Abbau ist ein Code-Push mit eigenem „Deploy“.

### Offen aus Schicht 5 (Freigabe 28.12.2026)

**Achtung, alte Ziele in dieser Liste:** Seit A-140 gelten Verlust 40–57 %, Auslastung 78–90 / 70–83 % (L2 / L3) und Top 4 gegen Bottom 4 höchstens 2,5. Verluste und Auslastung sind damit grün; maßgeblich ist `docs/t14-daten/abdeckung-schicht6.md`.

- **Start im Minus und Krisen Liga 3** (O-122, O-131): rund 55 % der Vereine mit Verlust, Absteiger im ersten Jahr oft in
  Sparstufe 2. Erster Prüfpunkt: A-124 (`planFloor`).
- **Vereine mit Verlust** Liga 1 / 2 je 54 % (Ziel bis 50), **Überschuss Liga 3** −0,1 % (Ziel ab 0).
- **Auslastung** Liga 2 86 % (Ziel bis 82), Liga 3 rot.
- **Aufsteiger in Liga 1** (O-126, O-123): rund 53 % des Liga-Umsatzes, 48 % halten die Klasse, Halle voll, aber kaum Ausbau.
- **Einnahmen Top 4 gegen Bottom 4** Liga 1: 2,58 (Ziel höchstens 2,3).

### Einsortiert

O-48 (Flattern zwischen Sparstufe 1 und 2), O-63 und T-15 (P-23 über viele Saisons; mit gegen ohne P-23), O-32
(Neugründungen Liga 3), O-95 (Abfindungen bei Trainerwechseln), O-89 (Nachwuchsspieler je Verein), A-60 (Werbedreh),
A-56 und A-78 (Schalter-Abbau). Im Backlog nachsehen, was sonst unter T-14 mit „Schicht 6“ steht.

### Gesperrt

Engine und Anzeige (Schicht 2, 8); Zustand (Schicht 3); Saisonziel und Tabelle (Schicht 4); Kaderbildung und Markt der
KI (Schicht 5), soweit nicht das Geld die Ursache ist – dann vorher mit Matthias klären.

## Auftrag – eins nach dem anderen, jeder Schritt mit Matthias

1. **Vollständige Code-Analyse der Wirtschaft** (Matthias 25.12.2026), noch nichts rechnen. Alle Stellen: Einnahmen
   (Tickets, Sponsoren, Mäzen, Prämien, TV), Kosten, Lizenz und Strafen, Finanzplan und Überschuss-Töpfe der KI
   (`SURPLUS_SHARE`), Reserve und Stresstest, Bauen (Halle, Geschäftsstelle, Akademie, P-23 `grounds.ts`), Zuschauer und
   Ticketpreise, Sparstufen (`HYSTERESIS`), Sanierung und Insolvenz, Auf- und Abstieg (`data/transition.ts`).
   Ergebnis `docs/t14-daten/wirtschaft-codeanalyse.md`:
   - je Stellschraube in `config/`: **wirkt / ohne Wirkung seit K-22 / neu**, mit Fundstelle;
   - **Geldfluss**: wo Geld entsteht und verschwindet, ob jede Bewegung gebucht wird (Dauerprüfung „Kontostand ohne Buchung“);
   - Wirkungstabelle Wert → Stelle → Folge im Spiel → Kennzahl;
   - erste Erklärungen für die offenen Punkte oben (z. B. warum Liga 3 im Minus startet).
   Den ersten Befund im Testkonzept (Schicht 6) prüfen, nicht übernehmen.
2. **Abdeckungsliste Schicht 6** (`docs/t14-daten/abdeckung-schicht6.md`): Zeilen aus der Code-Analyse und jeder Zahl, die
   der Spieler sieht (Finanzen, Budget, Sponsoren, Zuschauer, Bauen, Vorstand zum Geld). Je Zeile Kennzahl mit Designziel
   oder „ohne Ziel“. Block 5 der Messgrößen ist die Untergrenze, nicht die Liste.
3. **Designziele mit Matthias festlegen**, dann in `data/lab/analyse.ts` eintragen (nur auf `t14-runde`).
4. **Gegenprüfung** durch einen zweiten Chat („Was fehlt?“), Auftrag als `docs/t14-abdeckung-pruefauftrag-schicht6.md`.
5. **Auswertung der vorhandenen Rohdaten** (S5-L8) zu den offenen Punkten. Erst danach der **Laufplan**: Ziel je Lauf in einem
   Satz, Laufbudget, Minimum an Umfang, Wirkungsprüfung, dann fragen. P-23 neu denken: Seit K-22 baut die KI aus dem
   Prestige-Topf – für T-15 klären, welcher Schalter was abschaltet.
6. **Messen und kalibrieren.** Mehrere Themen umsetzen, dann einmal gemeinsam simulieren. Vergleich immer mit dem direkten
   Vorgängerstand auf denselben Welten.
7. **Freigabe** mit „Nicht geprüft“ und Regression gegen Schicht 4 und 5. Basis einfrieren
   (`pnpm regression basis <Lauf> --schicht 6 --welten …`). Vor dem Deploy `simlab eichen`, dann `check:full --save`.
   Schalter Schicht 3 abbauen (A-78), nach T-15 auch `P23.ON` (A-56), beides als reiner Umbau. Git-Tags sind über den
   Chat-Zugang gesperrt: Commit-Kennung ins CHANGELOG. Nach dem Push warten, bis der Pages-Lauf auf „success“ steht.

## Arbeitsweise mit Matthias

- Deutsch, knapp, einfach, mit Beispiel; Fachbegriffe gerne Englisch.
- Entscheidungen einzeln nach Schema Situation → Complication → Optionen → Empfehlung, Trade-offs offenlegen.
- Nach jedem abgeschlossenen Schritt den Gesamtplan zeigen, aktueller Schritt fett.
- Ergebnisse als Tabelle: Prüfelement / Ziel / Baseline / Neu / Ampel / Begründung.
- Vor jedem Lauf fragen (Laptop: `laptop-rechnen.md` im Claude-Projekt, `docs/t14-schicht8-startprompt.md` Abschnitt „Laptop“).
  Ein Lauf 8 × 11 mit `--detail` dauerte 57 Minuten.
- Änderungen am Spielverhalten vorher abstimmen. Keine Parameter nur für eine Liga, keine Hilfsgrößen.
- Doku nur im Repo; Code nach `main` nur auf „Deploy“.
