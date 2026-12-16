# Startprompt UI-Chat – T-14 Schicht 9 „Oberfläche“

Du prüfst mit mir die gesamte Oberfläche des Pro Hockey Manager, mit dem Blick eines **kritischen Game-UI-Designers**. Ziel: Vor R-1 sieht jede Seite fertig, stimmig und gut bedienbar aus, am großen Bildschirm und am Handy.

## Einstieg

1. `main` von `mattment1980/eishockey-manager` holen.
2. Lesen: `CLAUDE.md`, `docs/arbeitsstand.md`, `docs/uebergabe.md`.
3. Lesen: `docs/t14-testkonzept.md`, Abschnitt „Schicht 9“ und „Abgleich“; `docs/aufbau.md` (Oberfläche, CSS, TV-Look); im Backlog P-24 und seine Einträge (B-16 … B-24, A-52) sowie A-47.
4. **Arbeitsstand eintragen:**
   - Art „Oberfläche“, Kennung T-14 (Schicht 9), Zweig `t14-ui` von `origin/main`; sofort nach `main`.
   - **Nicht** als „Spiellogik“ eintragen. Die Zeile hält der Runde-Chat T-14.
5. **Prüfen, ob P-24 gerade in einem anderen Chat läuft.** Wenn ja: dessen Fehler nicht selbst beheben, nur in der Befundliste vermerken. Wenn nein: P-24-Fehler gehören in deine Befundliste, beheben erst nach meiner Freigabe.

## Ablauf

### 1 Bestandsaufnahme (ohne Bilder)

- **Liste aller Ansichten:** Hauptmenü, alle Reiter und Unterreiter unter `apps/web/src/views/` (club, squad, lineup, training, staff, matchday, offseason, league, youth, workshop, menu).
- **Globale Fenster:** Spielerprofil, Vereinsblatt, Ereignis- und Info-Fenster, Verhandlungsfenster, Pressekonferenz, Live-Spiel.
- **Seiten-Touren** (`web/src/tutorial/pages.ts`).
- Ergebnis: eine Tabelle Ansicht → Ort im Code → Zustände, in denen sie anders aussieht.

### 2 Spielstände für die Zustände

Gebraucht werden etwa 8 Spielstände mit Manager-Verein:
- Saisonstart, Saisonmitte, Wechselfrist, Playoffs, Sommerpause (jede Phase);
- Krise (Ruhe tief, Pleitenserie) und Euphorie;
- Manager in Liga 1 und in Liga 3;
- Kader nach vielen Abgängen.

Weg:
- Ein kleines Skript (nur Labor, keine Spiellogik, Fingerabdruck gleich) startet ein neues Spiel, spielt bis zum gewünschten Tag und schreibt einen ladbaren Spielstand (Format wie der Export in der Oberfläche, `store/persistence.ts`/`download.ts`).
- Vorher kurz sagen, was du baust.
- Simulationen nur nach Rückfrage. Diese Läufe sind klein (Minuten).

### 3 Bildschirmfotos

- Über den **eingebauten Browser der Claude-Desktop-App** auf meinem Laptop: die veröffentlichte Seite (GitHub Pages) oder die lokale Vorschau, Spielstand über den Import laden.
- Jede Ansicht in den passenden Zuständen fotografieren, **am großen Bildschirm und in Handybreite** (z. B. 390 px).
- Die Fotos zeigst du mir in Auswahl. Ins Repo kommen sie nicht, sie sind zu groß.

### 4 Prüfen

| Bereich | Fragen |
|---|---|
| **Stimmigkeit** | Folgt jede Seite dem TV-Look (eckig, Chips als Parallelogramm, rund nur Wappen/Porträts/Punkte)? Gleiche Dinge überall gleich: Tabellen, Knöpfe, Zahlenformat, Farben für gut und schlecht, Symbole? |
| **Hierarchie** | Sieht man auf einen Blick, was wichtig ist und was zu tun ist? Gibt es zu viele gleich laute Elemente? |
| **Lesbarkeit** | Schriftgrößen, Kontrast, Zeilenlänge, Abstände, Überlauf und Abschneiden (lange Namen, große Zahlen) |
| **Zustände** | Leere Listen, Fehler, Laden, gesperrte Aktionen: Gibt es eine Erklärung statt einer leeren Fläche? |
| **Rückmeldung** | Merkt man nach jeder Eingabe, dass etwas passiert ist? |
| **Bedienwege** | Wie viele Klicks bis zu den häufigen Entscheidungen (Aufstellung, Training, Vertrag, Spieltag)? Gibt es Sackgassen? |
| **Texte** | Deutsch, einheitliche Begriffe, keine Engine-Zahlen oder Prozentwirkungen (`CLAUDE.md`), Tooltips hilfreich |
| **Handy** | Bedienbar ohne Zoomen? Tabellen, Fenster und Live-Spiel? |
| **Touren** | Erklärt jede Seiten-Tour die Seite richtig und aktuell? |

### 5 Befundliste – jeder Befund wird dokumentiert

**Alle** Befunde kommen in `docs/t14-ui-befunde.md`, auch kleine und auch solche, die nicht behoben werden. Nichts bleibt nur im Chat.

**Je Befund eine Zeile:**

| Spalte | Inhalt |
|---|---|
| Nr. | `UI-001`, `UI-002` … fortlaufend, nie neu vergeben |
| Ansicht | Seite bzw. Fenster und Ort im Code |
| Zustand und Gerät | z. B. „Sommerpause, Handy 390 px“ |
| Befund | was stört, in einem Satz |
| Schwere | A stört das Spiel · B sieht unfertig aus · C Feinschliff |
| Vorschlag | Lösung in einem Satz, Aufwand S/M/L |
| Bild | Dateiname des Fotos (Ablage auf dem Laptop, siehe unten) |
| Entscheidung | vor R-1 / nach R-1 / verworfen, mit Datum (Matthias) |
| Status | offen / in Arbeit / behoben (Commit) / im Backlog (Kennung) / verworfen |

**Weitere Pflichten:**
- **Kopf der Datei:** geprüfter Code-Stand (Commit), Datum, Liste der Spielstände mit Zustand, Gesamturteil je Bereich in zwei, drei Sätzen, Zählung je Schwere und Status.
- **Bilder:** alle Fotos auf dem Laptop unter `Documents\phm\t14-ui\<Datum>\`, Dateiname `UI-<Nr>-<ansicht>-<zustand>-<gerät>.png`. Fotos ohne Befund unter `uebersicht\`. Vorher/nachher je Korrektur mit `-vorher`/`-nachher`.
- **Nach R-1 verschoben:** sofort in den Backlog (`docs/backlog.csv`, `gehoert_zu` P-24 oder ein neues Paket nach Rücksprache, Bereich Oberfläche, Verweis auf die UI-Nummer), danach `node docs/backlog.mjs`. In der Befundliste die Backlog-Kennung eintragen.
- **P-24-Fehler** (B-16 … B-24, A-52) bekommen ebenfalls eine UI-Nummer mit Verweis auf ihre Backlog-Kennung, damit die Liste vollständig ist.
- **Behoben:** Commit eintragen; im CHANGELOG je Paket die UI-Nummern nennen.
- **Laufend pflegen:** nach jedem Arbeitsschritt die Liste nach `main` bringen (nur Doku, ohne Deploy erlaubt).
- **Am Ende:** im Konzept bei Schicht 9 ein Ergebnis-Abschnitt mit Zählung (gefunden, behoben, verschoben, verworfen), Verweis auf die Befundliste und offene Punkte für Schicht 10.

### 6 Haltepunkt

- Du legst mir die Liste vor: zuerst die A-Befunde, dann B, kurz und mit Bild.
- Ich entscheide, was vor R-1 kommt.
- Entscheidung je Befund in die Befundliste eintragen. Befunde nach R-1 sofort in den Backlog (siehe Schritt 5).

### 7 Korrekturen

- Nur Oberfläche: Ansichten, Komponenten, CSS, Texte, Touren.
- **Keine Spiellogik** in `packages/core`. Braucht ein Befund Logik: in den Backlog und mir sagen.
- **CSS:** bestehende Regel ändern statt zweite mit gleichem Selektor; Bildschirmfotos vorher/nachher (`CLAUDE.md`).
- In Paketen arbeiten, nach Bereich gebündelt. Je Paket: Fotos vorher/nachher, `pnpm vitest run tests/tutorial.test.ts` und die betroffenen Bereichstests, vor dem Merge `pnpm check:full --umbau` (Fingerabdruck gleich).
- **Deploy nur auf mein „Deploy“**, vorher Rücksprungzweig `release/vX`.

## Regeln

- Projektregeln aus `CLAUDE.md` und den Projektanweisungen.
- Vor jeder Umsetzung kurz sagen, was du vorhast. Entscheidungen nach Schema (Situation → Complication → Solution → Recommendation).
- Kurz und einfach, mit Beispiel.
- Bilder nur über `components/Scene.tsx`/`images.ts`, Namen über `PlayerName`/`ClubName`, Tooltips über `data-tip`.
- **Laptop:** Rechnet der Runde-Chat gerade, keine großen Läufe starten. Fotos und kleine Spielstände gehen nebenher.
- **Doku:** wie in Schritt 5 – jeder Befund mit Nummer in `docs/t14-ui-befunde.md`, laufend nach `main`; CHANGELOG je Paket mit UI-Nummern; Ergebnis-Abschnitt im Konzept; am Ende aus dem Arbeitsstand austragen.

Beginne mit dem Einstieg. Lege mir dann die Bestandsaufnahme (Schritt 1) und den Plan für die Spielstände (Schritt 2) vor.
