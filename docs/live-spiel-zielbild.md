# Live-Spiel überarbeiten (I-75) – Sammelliste und Zielbild

Stand: 30.12.2026 · Prototyp von Matthias als Ausgangspunkt für den Einbau in die neue Oberfläche bestätigt, Übergabe an P-15 siehe unten · Auftrag: `docs/live-spiel-startprompt.md` · Konzept: `docs/live-spiel.md`

Matthias spielt seine Spiele meistens live auf Normal oder Langsam (28.12.2026).

## Übergabe an P-15 (30.12.2026)

**Matthias (30.12.2026):** „Finde das bis jetzt erstmal super. Werden das dann als Aufsatzpunkt für den Einbau in die neue UI nehmen.“ Der Prototyp ist damit die Grundlage, noch keine Baufreigabe. Reihenfolge laut Fahrplan: T-14, dann P-16 (neue Oberfläche, I-74), dann P-15.

**Zweig `i75-live`:** nur Oberfläche, Skripte und ein Test; nichts in `core`, `data` oder `schema`. Nicht im Spiel eingebaut, nicht auf `main`.

| Baustein | Dateien | Stand |
|---|---|---|
| Spielzug aus einem Guss (L1) | `play/attack.ts`, `ice.ts`, `film.ts`, `cast.ts`, `components/FilmRink.tsx` | Grundlage |
| Formationen (L6) | `play/systems.ts` | Grundlage |
| Torschütze „Ganzes Bild“ (L3) | `components/ScorerCard.tsx` | entschieden; die Fassungen Bauchbinde und Karte beim Einbau entfernen, soweit nicht für Gegentore gebraucht |
| Szenenkommentar (L4) | `play/radio.ts` | Grundlage; Sätze in den Kommentar-Katalog, `voice.ts` entfällt |
| Faktenticker (L4) | `play/facts.ts`, `components/FactFeed.tsx` | Grundlage |

**Ansehen:** Vergleichsseiten neu bauen mit `npx tsx scripts/i75-<vergleich, torschuetze, kommentar oder formation>.ts <spielstand.json> <ziel.html>`. `i75-formation.ts` und `i75-kommentar.ts` greifen auf feste Zeitpunkte eines bestimmten Spielstands zu; mit einem anderen Spielstand oder geänderter Engine dort neue Zeitpunkte eintragen.

**Offene Entscheidungen für Matthias:**

1. Aufbau der Seite (L5). Vorschlag Claude: Menü und Vereinskopf während des Spiels ausblenden, damit das Eis größer wird; Nachteil: andere Seiten nur über einen Knopf.
2. Gegentore: ganzes Bild oder schmaler Streifen. Vorschlag Claude: Streifen.
3. Ob die Kommentarzeile auch zwischen den Szenen etwas erzählt.

**Beim Einbau zu tun:**

- Uhr hält beim Beginn des Angriffs an, nicht erst kurz vor dem Schuss; Übergang vom Grundbild in die Szene.
- Anzeigetafel springt im Moment des Tores um.
- Tempo Langsam und Schnell, Höchstlänge einer Szene (heute bis 22 s), Strafszenen, Reihenwechsel im Angriff, drei gegen drei und fünf gegen drei.
- Mehr Sätze (heute 3 bis 6 je Situation), sonst wiederholt es sich über eine Saison.
- Einstellung „Formation einzeichnen“, Standard aus.
- Optik der Bausteine an die neue Oberfläche anpassen; Szenen und Regie (`play/`) hängen nicht daran.
- Heutige Bausteine ablösen und entfernen: `choreo/` und Teile von `rinkShow.ts`, dazu Werkzeuge `dev/*Lab*` und `scripts/i75-*`.
- Handy prüfen: Rechenzeit einer Szene ist dort nicht gemessen.

**Wunsch an die Engine** (nach T-14, ohne Wirkung aufs Ergebnis): Umstellungen durch Coaching-Regeln ins Szenenprotokoll schreiben (I-76).

**Geprüft:** Typecheck; `tests/web/spielzug.test.ts` (alle Schüsse aus drei Spielen, reihum alle Systeme) und `tests/struktur`. **Nicht geprüft:** `pnpm check:nah` und `check:full`, Geschwindigkeit am Handy, Zusammenspiel mit Ton, Tempo und Vorspulen.

## Punkte von Matthias

| Nr. | Was stört | Wie es sein sollte | Wichtigkeit | Stand |
|---|---|---|---|---|
| L1 | Szenen wirken „komisch“: stark aneinandergestückelt, Bewegungen der Spieler auf dem Eis wirken zufällig | ganzer Angriff, abwechslungsreiche Szenen | von ihm als erster Punkt genannt, Prototyp vorgezogen | Weg B entschieden; Bewegungen passen als Grundlage (Matthias 28.12.2026) |
| L2 | (Vorschlag Claude) ruhige Phasen zwischen den Szenen zeigen nur Zone und Scheibe | bleibt wie heute | – | entschieden 28.12.2026: keine Ausschnitte, kein Zeitsprung |
| L3 | Torschütze nur als Name im Bild | Einblendung mit Foto | – | entschieden 28.12.2026: Ganzes Bild („super“); für Gegentore noch offen (Vorschlag Bauchbinde) |
| L4 | Ticker zu nüchtern | zwei getrennte Kanäle: Szenenkommentar unter dem Eis „interessanter“, Ticker rechts rein faktenbasiert, ohne Kommentar zum Spielverlauf | – | Aufteilung entschieden 29.12.2026, Prototyp ist Grundlage für den Einbau |
| L5 | Aufbau der Seite: Laufband, Vereinskopf und Menü nehmen dem Eis den Platz | offen | – | mit der neuen Oberfläche entscheiden (P-16/P-15) |
| L6 | Szenen zeigen die taktische Formation nicht | Formation beider Mannschaften in den Szenen erkennbar | – | bestätigt 30.12.2026; Grundlage für den Einbau |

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

## L6 – Taktische Formation in den Szenen

**Matthias (29.12.2026):** „formation – ja, bau einen prototypen“.

**Prototyp** (`play/systems.ts`, Vergleichsseite `scripts/i75-formation.ts`, Zweig `i75-live`): Die Szenen lesen den Matchplan beider Mannschaften. Umgesetzt sind Forecheck (1-2-2, 2-1-2, Left Wing Lock, 1-3-1, dazu Intensität), Defensivzone (Mann, Zone, Swarm), Gap in der neutralen Zone, Überzahl (Umbrella, Overload, Spread) und Unterzahl (Box, Diamond, aggressiv). Umstellungen des Trainers beim Forecheck kommen aus dem Szenenprotokoll.

**Regeln:** Nur Darstellung, keine Wirkung aufs Ergebnis. Handelnder, Gegenspieler und Szene der Engine gehen vor; der genannte Gegenspieler greift an, die übrigen halten die Formation. In Überzahl nimmt jeder die Scheibe an seinem Platz an.

**Angriffsdrittel (30.12.2026):** Cycle, Blaue Linie, Slot-Spiel und Netzfront, jeweils fünf gegen fünf. Eigene Taktik je Sturmreihe (`lineTactics`) wird berücksichtigt. Da die Engine je System andere Szenen hervorbringt, zeigt die Vergleichsseite hier je System einen eigenen Angriff.

**Entscheidungen Matthias (30.12.2026):** Systeme sind gut genug erkennbar. Die eingezeichneten Linien kommen nicht ins normale Spielbild, höchstens als Option in den Einstellungen (Standard: aus).

**Noch offen:** Tempo; Wechsel durch Coaching-Regeln („Brechstange“) brauchen einen Eintrag im Szenenprotokoll ohne Wirkung aufs Ergebnis (Engine-Datei, erst nach T-14); fünf gegen drei und drei gegen drei nutzen noch die allgemeine Aufstellung.

## L3 – Torschütze mit Foto (Ganzes Bild entschieden)

Drei Fassungen auf echte Tore (`scripts/i75-torschuetze.ts`, Zweig `i75-live`, Baustein `components/ScorerCard.tsx`): **Bauchbinde** (Streifen unten), **Karte** (großes Foto neben dem Jubel), **Ganzes Bild**. Ablauf: 1,5 s „TOOOR!“, dann 4 s Schütze mit Foto, Rückennummer, Saisontor und Vorlagen. Alle Angaben sind vorhanden, neue Engine-Daten braucht es nicht. Beim Einbau springt die Anzeigetafel im Moment des Tores um.

## L4 – Ticker, Bestand (30 Spiele)

48 Zeilen je Spiel, davon 14,5 Check- und Verlaufszeilen (`info`), 6,6 Strafen, 6,4 Tore, 6,2 Trainer, 5,1 Paraden. Rund 1,5 Zeilen je Spiel sind Technik („Regel … greift“). Alle Zeilen sehen gleich groß aus, nur Tore sind hinterlegt.

**Entscheidung Matthias (29.12.2026):** Rechts wird nur festgehalten, was passiert ist. Erzählt wird im Szenenkommentar unter dem Eis; der soll interessanter werden. Der erste Prototyp (Ticker mit Schlagzeilen) ist damit verworfen.

**Prototyp** (`scripts/i75-kommentar.ts`, Zweig `i75-live`):

- **Faktenticker** (`play/facts.ts`, `components/FactFeed.tsx`): Tore mit Vorlagen, Saisontor und Spielstärke, Strafen, Torhüter vom Eis, Auszeiten, Drittelstände mit Schüssen, Penaltys, Endstand. Quelle sind nur Ereignisse und Szenenprotokoll.
- **Szenenkommentar** (`play/radio.ts`) in drei Schichten: was gerade passiert (ohne Richtungsangaben, damit Satz und Bewegung nie widersprechen) · Wissen zum Moment (Saisontore, wiederholtes Duell mit dem Torhüter, Restzeit, Druckphase; alles belegt) · Nachspiel (Halle, Bedeutung). Über das Spiel kommt jeder Satz so selten wie möglich wieder.
- Szenen mit Parade laufen 1 s länger, damit der Nachsatz lesbar ist.

**Folgen beim Einbau:** Die Sätze gehören in den Kommentar-Katalog. Mit dem Faktenticker entfallen rechts Stimmungs-, Druck- und Trainerzeilen; B-63 erledigt sich dadurch. Zu klären: ob die Kommentarzeile unter dem Eis auch zwischen den Szenen etwas erzählt.

## Beobachtungen von Claude (noch nicht von Matthias bewertet)

Ein Spiel Duisburg – Bonn 3:1, Tempo Normal, 1366 × 850, ohne Ton, 214 s.

- (entschieden, siehe L2) Knapp die Hälfte der Zeit ohne Spieler auf dem Eis; längste Strecke ohne Szene rund 40 s (etwa 25 Spielminuten).
- Bei Schüssen liegen Punkte übereinander, der Schütze ist schwer zu erkennen.
- Beim Tor zeigt die Eisfläche schon 0:1, die Anzeigetafel noch 0:0; Schütze nur als Name, ohne Porträt.
- Ticker mischt Kommentar und Technikzeilen („Regel ‚Torhüter raus‘ greift“); derselbe Moment dreimal.
- Laufband, Vereinskopf und Menü bleiben während des Spiels stehen, obwohl sie gesperrt sind.
