# K-22 – Auftrag für den Review-Chat (Laufplan Zeile R-K22)

Stand 27.12.2026. Code: Zweig `k22-ki`, `51c1647a`. Vergleich gegen `main` (online). Neuer Chat, der K-22 weder gebaut noch kalibriert hat.

## Startprompt (zum Kopieren)

> Du bist der Review-Chat für K-22 (KI-Überarbeitung). Du hast nichts davon gebaut. Hol `main` und den Zweig `k22-ki`. Lies auf `main` `CLAUDE.md` und `docs/k22-review-auftrag.md` und arbeite danach. Du liest nur: kein Code, kein Lauf, kein Deploy. Sag mir zuerst kurz, was du vorhast.

## Leitfrage

**„Was fehlt oder bricht, wenn wir das so online stellen?“** – nicht „Stimmt das?“.

## Zuerst eigene Liste, dann lesen

1. Den Unterschied `main` → `k22-ki` in `packages/`, `apps/`, `scripts/` durchsehen und eine eigene Liste möglicher Lücken schreiben.
2. Erst danach: `docs/ki-ueberarbeitung-leitfaden.md` auf `k22-ki` (Regeln L1–L84), `docs/k22-reste.md`, `docs/k22-testbericht-was-fehlt.md`, `docs/k22-wirkungstabelle-a124-a129.md`, `docs/t14-daten/S5-L6/auswertung.md`.

## Prüfen

| Nr. | Bereich | Frage |
|---|---|---|
| 1 | Neu seit dem Testchat: A-124, A-125, E1, E2 | Lesen alle Stellen dieselbe Rate (`debtRate`)? Gibt es weitere Wege, auf denen die gesparte Rate in der Saison ausgegeben wird (`planFloor`)? Stimmt der Fall „Mäzen zahlt auch fürs Ziel“? |
| 2 | Architektur | Selbsttest Teil C der Projektanweisungen: Import nach oben, Zahlen in der Logik, Hilfsgrößen, doppelte Orte, `humanClub`/`'DE'` |
| 3 | Manager-Verein | Gilt jede Regel für ihn wie beschrieben? Bekommt er jede wichtige Folge mitgeteilt? |
| 4 | Spielstand | Neue Felder im Schema: Laden, Speichern, `SCHEMA_VERSION`, alter Stand zeigt den Hinweis |
| 5 | Schalter `K22` | Laufen beide Stellungen? Der Abbau kommt erst nach Schicht 5 |
| 6 | Messung | Kann eine Kennzahl grün sein, obwohl die Regel nicht greift? Welche Folge hat keine Kennzahl? |
| 7 | Doku | Stimmen Leitfaden, `docs/parameter.md`, `docs/aufbau.md` und CHANGELOG mit dem Code überein? |

## Nicht noch einmal aufmachen

- Entscheidungen von Matthias (`docs/k22-werte-entscheidungen.md`, Leitfaden); nur melden, wenn der Code davon abweicht.
- O-83/O-128 (Tore, Punkte Liga 1), O-122, O-130 bis O-132: Schicht 5. O-126: Schicht 6. O-133: UI-Überarbeitung.

## Stand der Prüfungen

`check:full` grün (1.021 Tests), neue Kennzahlen- und Fingerabdruck-Basis, Würfeltabelle neu geeicht; Lauf S5-L6 (4 Welten × 15 Saisons) ausgewertet; Fenster und Manager-Verein ohne Eingaben im Browser geprüft. **Nicht geprüft:** eine Saison mit echten Entscheidungen des Managers.

## Ergebnis

`docs/k22-review.md` auf `main`: eine Seite für Matthias, dann Tabelle Fund · Beleg (Datei, Zeile) · Folge im Spiel · kleinster Eingriff · Schwere (**Stopp vor dem Deploy** / vor Freigabe klären / Schicht 5 / später). Dazu „Geprüft ohne Befund“ und „Nicht geprüft“. Jede Behauptung am Code belegen.
