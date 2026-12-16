# T-14 Schicht 9 – Befundliste Oberfläche

Auftrag: `docs/t14-schicht9-startprompt.md` · Konzept: `docs/t14-testkonzept.md`, Schicht 9 · Zweig `t14-ui`

## Kopf

- **Geprüfter Code-Stand:** `4149883` (main, 16.12.2026)
- **Datum:** Beginn 16.12.2026
- **Stand der Prüfung:** Bestandsaufnahme fertig, Spielstände erzeugt; Bildschirmfotos und Prüfung folgen.

### Spielstände

Erzeugt mit `npx tsx scripts/t14-spielstaende.ts` (Zweig `t14-ui`, nur Labor, Startwert 1), geladen über Hauptmenü › Spiel laden. Ablage auf dem Laptop: `Documents\phm\t14-ui\spielstaende\`.

| Datei | Zustand | Datum | Verein (Liga) | Ruhe | Serie | Kader |
|---|---|---|---|---|---|---|
| `01-saisonstart-liga1` | neues Spiel, vor dem 1. Spieltag | 01.08.2026 | Stuttgart Hengste (1) | 24 | 0 | 25 |
| `02-saisonmitte-liga1` | Saisonmitte | 13.12.2026 | Stuttgart Hengste (1) | 51 | +3 | 25 |
| `03-wechselfrist-liga3` | Woche vor der Wechselfrist (zugleich Krise) | 10.01.2027 | Wilhelmshaven Seeteufel (3 Nord) | −48 | −24 | 25 |
| `04-playoffs-liga1` | Playoffs, eigene Serie läuft | 24.03.2027 | Stuttgart Hengste (1) | 63 | +5 | 25 |
| `05-sommer-0-end` … `05-sommer-6-preseason` | je eine Sommerphase (Saisonende, Bilanz, Exit-Gespräche, Sommerpause, Saisonwechsel, Trainingslager, Vorbereitung) | 23.05.–26.08.2027 | Stuttgart Hengste (1) | 40–63 | – | 20–25 |
| `06-krise-liga3` | Krise: Pleitenserie, Ruhe tief | 27.12.2026 | Wilhelmshaven Seeteufel (3 Nord) | −46 | −20 | 25 |
| `07-euphorie-liga1` | Euphorie: Siegesserie, Ruhe hoch | 13.11.2026 | Stuttgart Hengste (1) | 52 | +11 | 25 |
| `08-kader-nach-abgaengen` | kleinster Kader im Sommer (gleicher Stand wie Phase 4) | 01.08.2027 | Stuttgart Hengste (1) | 40 | – | 20 |

Ruhe: −100 … +100 (Wortstufen „unruhig“ ab −45, „harmonisch“ ab 50). Serie: + Siege, − Niederlagen in Folge.

### Gesamturteil je Bereich

Folgt nach der Prüfung (Schritt 4).

### Zählung

| Schwere | offen | in Arbeit | behoben | im Backlog | verworfen | gesamt |
|---|---|---|---|---|---|---|
| A | 5 | 0 | 0 | 0 | 0 | 5 |
| B | 3 | 0 | 0 | 0 | 0 | 3 |
| C | 2 | 0 | 0 | 0 | 0 | 2 |

## Befunde

Schwere: A stört das Spiel · B sieht unfertig aus · C Feinschliff. Aufwand S/M/L. Bilder unter `Documents\phm\t14-ui\<Datum>\`.

| Nr. | Ansicht | Zustand und Gerät | Befund | Schwere | Vorschlag | Bild | Entscheidung | Status |
|---|---|---|---|---|---|---|---|---|
| UI-001 | Agentenanruf, Probetraining-Ende – `components/Z5Windows.tsx` | jeder Anruf | „Verhandeln“ öffnet kein Verhandlungsfenster (P-24 **B-16**) | A | `useZ5Window` merkt sich den Verhandlungsspieler selbst (Option A in B-16), S | – | offen | offen (Backlog B-16) |
| UI-002 | Live-Spiel – `components/LiveRink.tsx`, `rinkShow.ts` | Unterzahl | Zu wenige Spieler auf dem Eis dargestellt (2 gegen 3 bei 4 gegen 5) (P-24 **B-17**) | A | Fehler in der Darstellung suchen, Engine liefert richtig, S | – | offen | offen (Backlog B-17) |
| UI-003 | Live-Spiel – `rinkShow.ts`, `choreo/` | Pass und Schuss | Puck fliegt auf einer Kurve (P-24 **B-18**) | A | Glättung nur für den geführten Puck, S | – | offen | offen (Backlog B-18) |
| UI-004 | Live-Spiel – `App.tsx` (Reiterleiste), `components/LiveMatch.tsx` | laufendes Spiel | Über das Menü verlässt man das laufende Spiel (P-24 **B-19**) | A | Reiter und Menü während des Live-Spiels sperren, S | – | offen | offen (Backlog B-19) |
| UI-005 | Live-Spiel – Szenenstart (`choreo/`) | Szenenbeginn | Spieler stehen zu Szenenbeginn im Abseits (P-24 **B-20**) | A | Startpositionen gegen die blaue Linie prüfen, S–M | – | offen | offen (Backlog B-20) |
| UI-006 | Kader › Kader – `views/squad/Roster.tsx` | Browser | Symbole in der Spielerzeile nicht sauber ausgerichtet (P-24 **B-22**) | B | Größe und Grundlinie der Symbole vereinheitlichen, S | – | offen | offen (Backlog B-22) |
| UI-007 | Staff – `views/staff/StaffView.tsx` | eigene Staff-Liste | Sportdirektor steht vor dem Cheftrainer, fehlt in `ORDER` (P-24 **B-24**) | B | in `ORDER` nach dem Cheftrainer aufnehmen, XS | – | offen | offen (Backlog B-24) |
| UI-008 | Staff – `views/staff/StaffView.tsx` | Co-Trainer, Zeugwart | „Disziplin – weniger Strafen“ steht auch dort, wo sie nicht wirkt (P-24 **A-52**) | C | Text anpassen (Entscheidung Matthias), XS | – | offen | offen (Backlog A-52) |
| UI-009 | Symbole Form, Moral, Fitness – mehrere Ansichten | alle | Emojis statt eigener Zeichen im TV-Look (**A-47**) | B | eigene Symbole, S | – | offen | offen (Backlog A-47) |
| UI-010 | `views/offseason/ExitTalks.tsx` | – | Datei wird nirgends eingebunden; Exit-Gespräche laufen über `components/summer/ExitWindow.tsx` | C | toten Rest entfernen, XS | – | offen | offen |
