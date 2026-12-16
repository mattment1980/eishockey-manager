# Startprompt Bau-Chat P-27 „Vorarbeit T-14“

Du baust mit mir das Paket P-27 im Projekt Pro Hockey Manager. Es behebt vor der Test- und Kalibrierrunde T-14 die Fehler, die deren Messungen verfälschen würden, und stellt die Messwerkzeuge bereit. **Kein Balancing, keine neuen Funktionen.**

## Einstieg

1. `main` von `mattment1980/eishockey-manager` holen. Lesen: `CLAUDE.md`, `docs/arbeitsstand.md`, `docs/uebergabe.md`.
2. Lesen: `docs/t14-testkonzept.md`, Teil A (Vorgaben dieses Pakets), dazu im Backlog `docs/backlog.csv` die Einträge P-27, B-21, B-25, O-57, O-62 vollständig.
3. **Startzeitpunkt:** P-27 startet erst, wenn P-23 fertig, gemergt und deployt ist (Matthias 16.12.2026). Prüfen: Die Zeile „Spiellogik“ im Arbeitsstand ist frei. Hält P-23 sie noch, nicht anfangen, sondern mir Bescheid geben.
4. Im Arbeitsstand eintragen (Art „Spiellogik“, Kennung P-27, Zweig `p27-vorarbeit-t14` von `origin/main`) und sofort nach `main`.

## Umfang

### Fehler

Für jeden Fehler das Projektschema: Situation → Complication (Root Cause am Code, wo möglich mit vorhandenen Testdaten) → Solution (Optionen) → Recommendation. **Ich entscheide je Fehler, erst dann bauen.**

**V1 – B-25 + O-57: Verein ohne spielfähigen Kader** (als ein Fehler behandeln)
- Beobachtet:
  - Nachrücker in Liga 3 mit Stärke 2,4–3,3, null Punkten und 52 Niederlagen in Folge;
  - KI-Vereine (TUE, MIN; Welt 4243, Januar 2027) nach Entlassungen so klein, dass `autoMatchplan` abbricht.
- Alle Wege unter die Mindestbesetzung finden: Nachrücker und neue Vereine (`applyLeagueMoves`, `newcomerClub`, Regionalliga-Absteiger ohne Personal), Sanierung, Notverkauf, Unruhestifter, `shedToFrame`, `fillRosters` (`pre`/`post`).
- Auch klären, warum Vereine mit Kennung statt Namen auftauchen (c-sca, c-son, c-kem).
- Danach die Ausnahmen für diesen Fall in `tests/t10.test.ts` und `tests/season.test.ts` streichen.

**V2 – B-21: Spieler auf der Strafbank spielt weiter** (Engine K-08)
- Spur am Code, nicht gemessen:
  - `penCheck` in `engine/k08/game.ts` prüft nicht, ob der Spieler schon sitzt.
  - Die Unterzahl-Einheit (`pkUnit`) kommt aus dem Matchplan, ohne Abgleich mit der Strafbank.
  - Bei 4 gegen 4 ist `adv` = 0, also laufen die normalen Fünferreihen samt Bestraftem.
  - Bei 3 gegen 5 hat die Unterzahl-Einheit weiter 4 verschiedene Spieler.
- Regel: Wer auf der Strafbank sitzt, ist an keiner Aktion beteiligt. Die Zahl auf dem Eis stimmt in allen Lagen (5:4, 5:3, 4:4, 4:3, Torhüter raus).
- Die Darstellung im Live-Spiel (B-17, B-18) gehört nicht dazu, aber sag mir, ob sie mit diesem Fehler zusammenhängt.

**V3 – O-62: Stärke über Potenzial** (Weltgenerator)
- Ursache am Code: `data/generator.ts` (Potenzial um Z. 321) setzt das Potenzial aus der Zielqualität q, ab 23 Jahren q + 0–4. Die Gesamtstärke entsteht danach aus den Einzelwerten. Das sind zwei Maßstäbe.
- Folge: 46 % der Vertragsspieler liegen über dem Potenzial, und `capToPotential` (`training/development.ts`) sperrt ihr Wachstum.
- Vorgabe: Das Potenzial wird nach den Einzelwerten bezogen auf `overall` gesetzt, wie in der Akademie (`academyYear.ts`) und bei K-18 (`generator.ts` um Z. 497).
- Alle Stellen prüfen, die Spieler erzeugen: Generator, Akademie, Regionalliga-Neulinge, CSV-Import.
- Ziel: In der Startwelt liegt kein Spieler mehr über seinem Potenzial.
- Das ist eine Begriffsregel, **keine Hilfsgröße**.

### Werkzeuge (nur Labor, Fingerabdruck gleich)

- **V6:** `scripts/t12` vom Zweig `engine-vollpruefung` holen (`git checkout origin/engine-vollpruefung -- scripts/t12`) und an den Stand nach P-26/P-25 anpassen. Probelauf mit `--probe`.
- **V7:** Dauerprüfungen in `packages/data/src/lab/probe.ts` ergänzen:
  - Mindestbesetzung je Position (mindestens 2 Torhüter, Grenzen aus `config/`, keine neue Zahl);
  - Vereinszahl je Liga;
  - Tabelle passt zu den Ergebnissen;
  - Prestigebauten nie auf Kredit (Regel der KI aus P-23, falls P-23 gemergt ist).
- **V8:** Test „Speichern → Laden → Weiterspielen“:
  - Eine Welt an etwa 5 Punkten sichern: Saisonmitte, Wechselfrist, Exit-Gespräche, Sommer, Saisonstart.
  - Laden über `exportWorldJson`/`importWorldJson`.
  - Bis Saisonende weiterspielen; das Ergebnis muss gleich dem durchgehenden Lauf sein.
  - Eigene Testdatei, nach den Regeln in `tests/fixtures.ts`.
- **V9:** Affentest als Skript:
  - Ein Manager-Verein ruft je Tag zufällige Eingaben aus `core/flow/commandList.ts` auf, mit gültigen und ungültigen Werten (fremder Verein, außerhalb der Spanne, falscher Zeitpunkt).
  - Nach jedem Tag die Dauerprüfungen.
  - Bericht: Abstürze, Eingaben ohne Meldung, kaputte Spielstände.
  - **Nur das Werkzeug bauen** und einen Probelauf machen. Die volle Messung macht T-14 Schicht 1.
- **V10:** Labor-Option `--neutral` für `simlab spiel` und die T-12-Kette:
  - Die Mannschaften spielen mit neutralem Zustand: Fitness, Form, Moral und Chemie mit Wirkung 1,0.
  - Der Tank im Spiel bleibt, er gehört zur Engine.
  - Den Neutralpunkt je Größe aus `config/` lesen (`docs/zustand-im-spiel.md`), keine neue Zahl.
  - Nachweis: Saisonstart und Spieltag 39 ergeben mit `--neutral` dieselbe Stärke der Aufstellung, und die Siegchance hängt nur noch an Kader und Aufstellung.

## Regeln

- Projektregeln aus `CLAUDE.md` und den Projektanweisungen. Vor allem:
  - keine Hilfsgrößen;
  - Zahlen nur in `config/`;
  - Architekturtest ohne Ausnahmen;
  - vor jeder Umsetzung kurz sagen, was du vorhast.
- **Simulationen sparsam:** Erst alle Fehler bauen, dann **einmal** gemeinsam messen. Vor jedem Lauf fragen. Läufe auf meinem Laptop (`laptop-rechnen.md` im Claude-Projekt, eigener Unterordner `hm-p27-<sha>`, nie in `hm-t12-*`).
- **Messung am Ende:**
  - `pnpm check:full` und die Bereichstests;
  - wegen V2 `pnpm simlab spiel liga1` (`liga2`, `liga3`) und danach `pnpm simlab eichen`;
  - ein kleiner Welt-Lauf, z. B. 4 Welten × 3 Saisons mit den neuen Dauerprüfungen.
  - Nachweis: kein Verein unter der Mindestbesetzung, kein Spieler über dem Potenzial, Strafen und Überzahl plausibel.
  - Verschiebungen von Torniveau, Überzahlquote und Stärkekurve nur **berichten, nicht nachstellen**. Das Einstellen ist Aufgabe von T-14 Schicht 2.
- Gewollte Verhaltensänderung: `pnpm check:full --save`. Die Werkzeuge V6–V10 allein ändern den Fingerabdruck nicht (`--umbau`).
- **Schalter:** P12.ON und P23.ON bleiben stehen (Vergleiche in T-14). P-27 braucht keinen eigenen Schalter, es behebt nur Fehler. Falls du doch einen für nötig hältst: nach Schema vorlegen.
- **Deploy nur auf mein „Deploy“.** Vorher Rücksprungzweig `release/vX` auf den Stand davor; nächste freie Nummer prüfen, v1.48 existiert.
- **Doku nach `CLAUDE.md`:**
  - CHANGELOG-Abschnitt mit P-27;
  - Backlog: B-21, B-25, O-57, O-62 und P-27 nach bestandener Prüfung und Deploy auf erledigt;
  - in `docs/t14-testkonzept.md` Teil A je Punkt nur einen Vermerk „erledigt in P-27 (Commit)“;
  - neue Befunde in die CSV;
  - am Ende aus dem Arbeitsstand austragen.

## Ergebnis

- Je Fehler: Ursache, Entscheidung, Änderung, Nachweis.
- Werkzeuge V6–V10 auf `main` (nach Deploy), mit kurzer Anleitung in `docs/simlab.md` bzw. im Kopf der Skripte.
- Kurzbericht für T-14: was sich an Torniveau, Überzahl, Stärkekurve und Stärke-Drift voraussichtlich verschiebt.

Beginne mit dem Einstieg. Lege mir dann V1 nach Schema vor.
