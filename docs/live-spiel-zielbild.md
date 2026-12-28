# Live-Spiel überarbeiten (I-75) – Sammelliste und Zielbild

Stand: 28.12.2026 · Schritt 1 (sammeln) läuft, Szenen-Prototyp auf Wunsch von Matthias vorgezogen · Auftrag: `docs/live-spiel-startprompt.md` · Konzept: `docs/live-spiel.md`

Matthias spielt seine Spiele meistens live auf Normal oder Langsam (28.12.2026).

## Punkte von Matthias

| Nr. | Was stört | Wie es sein sollte | Wichtigkeit | Stand |
|---|---|---|---|---|
| L1 | Szenen wirken „komisch“: stark aneinandergestückelt, Bewegungen der Spieler auf dem Eis wirken zufällig | ganzer Angriff, abwechslungsreiche Szenen | von ihm als erster Punkt genannt, Prototyp vorgezogen | Weg B entschieden; Bewegungen passen als Grundlage (Matthias 28.12.2026) |
| L2 | (Vorschlag Claude) ruhige Phasen zwischen den Szenen zeigen nur Zone und Scheibe | bleibt wie heute | – | entschieden 28.12.2026: keine Ausschnitte, kein Zeitsprung |
| L3 | Torschütze nur als Name im Bild | Einblendung mit Foto | – | entschieden 28.12.2026: Ganzes Bild („super“); für Gegentore noch offen (Vorschlag Bauchbinde) |
| L4 | Ticker zu nüchtern | „etwas spektakulärer“ | – | Prototyp liegt vor |
| L5 | Aufbau der Seite: Laufband, Vereinskopf und Menü nehmen dem Eis den Platz | offen | – | als Nächstes |

## L1 – Ursache (Code und 30 Spiele, 303 Szenen mit Schuss; ohne Strafszenen)

Einmalige Messung mit einem Spielstand der Liga 1, nur Darstellung (`buildScenes`), kein Kalibrierungslauf. 200 Einheiten der Eisfläche = 60 m.

1. **Gestückelt:** Jeder Satz der Zeitlupe wird mit einem eigenen fertigen Spielzug aus `choreo/catalog.ts` bebildert (368 Varianten). `Choreo.pick` wählt unter den vier passendsten per festem Zufall. Eine Szene dauert rund 10 s und besteht im Schnitt aus 5 Stücken mit 15 Schlüsselbildern (je 0,7 s).
2. **Nähte passen nicht:** Beginnt eine neue Szene im Angriffsdrittel, wechselt die Scheibe in 60 % der Fälle zu einem anderen Spieler, ohne dass der Text es sagt. Im ersten Bild des neuen Stücks legt sie im Mittel (Median) 7,6 m zurück. Grund: Die Engine nennt je Szene nur den Handelnden, nicht, wie die Scheibe zu ihm kam.
3. **Zufällig:** Alle Spieler ohne Rolle bekommen je Schlüsselbild den nächsten freien Formationsplatz (`Choreo.formation`), ohne Gedächtnis und ohne festen Gegenspieler. In 59 % der Fälle, in denen ein Spieler ohne Scheibe zweimal nacheinander läuft, kehrt er dabei die Richtung um (Winkel über 90°), rund 12-mal je Szene.
4. **Mehr Varianten helfen nicht:** In 303 Szenen kamen 167 verschiedene Abläufe vor, 112 davon nur einmal. Fertige Gesamtszenen lassen sich also nicht auf Vorrat zeichnen.

## L1 – Entscheidung und Prototyp

**Entscheidung Matthias (28.12.2026):** Weg B, der Spielzug kommt aus einem Guss (verworfen: A heutige Mini-Spielzüge glätten; C ohne laufende Spieler). Der Prototyp wird vorgezogen, die übrigen Punkte folgen danach.

**Prototyp** (Zweig `i75-live`, `apps/web/src/play/`, nicht im Spiel eingebaut):

- `attack.ts` liest aus dem Szenenprotokoll den ganzen Angriff vor dem Schuss: Aufbau, Forecheck-Gewinn, Konter, freie Scheibe oder Bully, dann Eintritt oder Einwurf, Szenen im Drittel, Schuss.
- `ice.ts` bewegt alle durchgehend mit Schwung. Jeder hat eine Aufgabe: Bahn, Platz vor dem Tor, fester Gegenspieler (Zuordnung wie `K08_COVER`), Viereck in Unterzahl. Niemand steht auf einem anderen.
- `film.ts` ist die Regie, `voice.ts` liefert die Sätze (Katalog, dazu neue für Aufbau, Eintritt und Einwurf), `cast.ts` die Besetzung.
- Vergleichsseite alt gegen neu: `npx tsx scripts/i75-vergleich.ts <spielstand.json> <ziel.html>`. Test: `tests/web/spielzug.test.ts`.

| Messung (30 Spiele, gleiche Rechnung, Schuss-Szenen) | heute | Prototyp |
|---|---|---|
| Kehrtwenden von Spielern ohne Scheibe (Anteil der Folgewege) | 45 % | 15 % |
| Bilder, in denen Spieler übereinanderliegen | 67 % | 0 % |
| Länge einer Szene im Mittel | 10,1 s | 11,5 s (1 bis 24 s) |

Die 45 % sind auf der tatsächlich gefahrenen Bahn gemessen, die 59 % oben an den Schlüsselbildern. Der Auswahlkreis ist fast gleich (303 bzw. 295 Szenen).

**Rückmeldung Matthias (28.12.2026):** „sieht schon viel besser aus“; Spieler mit Puck stehen noch zu viel, Bewegungen könnten runder sein. Darauf Runde 2: Der Puckführer rollt nicht mehr an Zielpunkten aus, sondern zieht in den freien Raum, bis die Passbahn offen ist; Kurven nach Tempo begrenzt (Bögen); kein Zittern mehr im Zweikampf.

| Messung (295 Szenen) | Runde 1 | Runde 2 |
|---|---|---|
| Puckführer steht fast (unter 2,4 m/s) | 33 % der Zeit | 5 % |
| Tempo des Puckführers im Mittel | 14 km/h | 21 km/h |
| Stillstand über 0,7 s je Szene | 1,2-mal | nie |
| Knicke in den Laufwegen | 0,37 % | 0,28 % |
| Kehrtwenden ohne Scheibe | 15 % | 18 % |
| Länge im Mittel / höchstens | 11,5 s / 24 s | 10,8 s / 22 s |

**Erfunden ist** nur, was die Engine nicht kennt: der Weg der Scheibe zwischen den Szenen und die genauen Orte.

**Noch offen am Prototyp:** Strafszenen; Reihenwechsel während des Angriffs (gezeigt wird die Reihe beim Schuss, Szenen eines schon gewechselten Spielers entfallen); Sätze passen nicht immer genau zur Bewegung (z. B. „dann wieder nach außen“); Höchstlänge; Tempo Langsam/Schnell; Einbau ins Live-Spiel.

## L2 – Ruhige Phasen: bleibt wie heute (Matthias 28.12.2026)

Zwischen den Szenen zeigt die Eisfläche weiter nur Zone und Scheibe. Drei Fassungen lagen als Prototyp vor: **Ausschnitte** echter Angriffe bei schnell laufender Uhr verworfen, weil die Uhr nicht zum Bild passt; **Zeitsprung** zur nächsten Szene nicht gewählt. Ein echter Zeitraffer scheidet aus: Bei 40 Spielsekunden je Sekunde wechselt der Scheibenbesitz gut dreimal je Sekunde. Der Prototyp ist aus dem Zweig entfernt.

**Folge für den Einbau:** Der Übergang vom Grundbild (Zone, Scheibe) in die neue Szene muss passen. Die neue Szene beginnt oft am anderen Ende des Eises als der Abschluss, die Uhr muss deshalb beim Beginn des Angriffs anhalten, nicht erst kurz vor dem Schuss.

## L3 – Torschütze mit Foto (Ganzes Bild entschieden)

Drei Fassungen auf echte Tore (`scripts/i75-torschuetze.ts`, Zweig `i75-live`, Baustein `components/ScorerCard.tsx`): **Bauchbinde** (Streifen unten), **Karte** (großes Foto neben dem Jubel), **Ganzes Bild**. Ablauf: 1,5 s „TOOOR!“, dann 4 s Schütze mit Foto, Rückennummer, Saisontor und Vorlagen. Alle Angaben sind vorhanden, neue Engine-Daten braucht es nicht. Beim Einbau springt die Anzeigetafel im Moment des Tores um.

## L4 – Ticker, Bestand (30 Spiele)

48 Zeilen je Spiel, davon 14,5 Check- und Verlaufszeilen (`info`), 6,6 Strafen, 6,4 Tore, 6,2 Trainer, 5,1 Paraden. Rund 1,5 Zeilen je Spiel sind Technik („Regel … greift“). Alle Zeilen sehen gleich groß aus, nur Tore sind hinterlegt.

**Prototyp** (`scripts/i75-ticker.ts`, Zweig `i75-live`, `play/headline.ts` und `components/TickerFeed.tsx`): gleiche Sätze, dazu Rangordnung und Schlagzeilen aus Fakten des Spiels (Ausgleich, Spiel gedreht, wiederholtes Duell Torhüter gegen Schütze, Schlussphase). Tore als Block in Vereinsfarbe mit Foto und Spielstand, Paraden mit Torhüterfoto, Strafen gelb, Routine klein und grau. Technikzeilen stehen nur noch im Reiter „Coaching“, doppelte Trainerzeilen entfallen. Dabei gefunden: B-63.

## Beobachtungen von Claude (noch nicht von Matthias bewertet)

Ein Spiel Duisburg – Bonn 3:1, Tempo Normal, 1366 × 850, ohne Ton, 214 s.

- (entschieden, siehe L2) Knapp die Hälfte der Zeit ohne Spieler auf dem Eis; längste Strecke ohne Szene rund 40 s (etwa 25 Spielminuten).
- Bei Schüssen liegen Punkte übereinander, der Schütze ist schwer zu erkennen.
- Beim Tor zeigt die Eisfläche schon 0:1, die Anzeigetafel noch 0:0; Schütze nur als Name, ohne Porträt.
- Ticker mischt Kommentar und Technikzeilen („Regel ‚Torhüter raus‘ greift“); derselbe Moment dreimal.
- Laufband, Vereinskopf und Menü bleiben während des Spiels stehen, obwohl sie gesperrt sind.
