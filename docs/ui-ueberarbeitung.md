# UI-Überarbeitung (I-74) – Entscheidungen und Regeln

Stand: 27.12.2026 · Entwürfe, noch kein Code · Backlog **I-74** (Prio A, vor R1)

Entwürfe: Claude-Artefakt „Pro Hockey Manager – UI-Entwürfe“ (https://claude.ai/artifact/U5aUvg2tStuKtW2Swz3GrK, privat bei Matthias). Seiten: Runde 1 (vier Richtungen), Runde 2 (Mischung), Runde 3 (Spielbarkeit, zum Anklicken), Runde 4 (Alltag: Woche, Training, Taktik, zum Anklicken). Zahlen darin sind Beispielwerte.

## Entscheidungen Matthias (27.12.2026)

| Nr. | Entscheidung |
|---|---|
| U1 | Vorbilder: DEL2, Starbulls Rosenheim, optisch Eisblog. Nicht: DEL (Liga 1), NHL.com |
| U2 | Richtung: Mischung aus „Flutlicht“ und „Stadionheft“ („sieht ganz gut aus“, noch keine Baufreigabe) |
| U3 | Es muss als Spiel gut bedienbar bleiben: gute Klickflächen, einfache Klickpfade, Seiten nicht zu voll |
| U4 | Menü mit fünf Punkten: **Zentrale, Mannschaft, Reihen, Verein, Liga**. Das Spiel startet über den Hauptknopf. Folge: Training liegt einen Klick tiefer als heute |
| U5 | Vor der Entscheidung über den Umbauweg werden erst Woche, Training und Taktik gezeichnet |

## Gestaltung (Vorschlag aus den Entwürfen)

- **Aus Flutlicht:** dunkler Kopf, ruhige helle Arbeitsseiten, dunkler Spieltag, Einzelheiten rechts neben der Liste.
- **Aus Stadionheft:** Farbblock in Vereinsfarbe mit großer Zahl, eingefärbtes Foto, Plakatschrift, dicke Linien, eckige Kanten.
- **Schriften:** Anton nur für Überschriften und große Zahlen, Archivo für alles andere.
- **Vereinsfarbe:** helle Farbe mit schwarzer Schrift (Foto `multiply`), dunkle Farbe mit weißer Schrift (Foto `screen`). Gezeichnet für Rosenheim, Kassel und Weißwasser; übrige Vereine noch nicht geprüft.
- Auf Arbeitsseiten ist das Farbband flach.

## Bedienregeln (Vorschlag)

1. Ein Hauptknopf, immer oben rechts, sagt, was als Nächstes kommt.
2. Klickflächen mindestens 44 × 44 Pixel; ganze Zeile oder Karte ist klickbar.
3. Antippen statt ziehen, jeder Tausch lässt sich zurücknehmen.
4. Einzelheiten öffnen sich daneben (Handy: von unten), nicht auf einer neuen Seite.
5. Hinweise auf der Zentrale führen direkt zur Aufgabe, der betroffene Spieler ist schon ausgewählt.
6. Filter stehen hinter einem Knopf, nicht dauerhaft auf der Seite.

## Messung heutiger Stand gegen Entwurf

Gezählt im Browser am Spielstart, 1440 × 900 und 390 × 844. Zu klein heißt heute unter 32 Pixel, im Entwurf unter 44 Pixel (Breite oder Höhe). Die Entwürfe enthalten noch nicht alle Funktionen, der Vergleich ist deshalb etwas geschönt.

| Seite | Klickflächen heute | davon zu klein | Bildschirmhöhen heute | Entwurf |
|---|---|---|---|---|
| Reihen | 158 | 142 | 3,7 | 43, keine zu klein, gut 1 |
| Reihen Handy | 129 | 118 | 6,3 | 40, keine zu klein, 1 |
| Markt | 183 | 162 | 9,5 | 28, keine zu klein, 1 |

## Gezeichnet

Zentrale, Kader, Spieltag, Finanzen, Reihen (mit Tausch und Belastungsstufe voll/dosiert/Pause/geschützt), Transfermarkt (mit Angebot), Marktfilter, Ereignis; am Handy Zentrale, Kader, Reihen, Ereignis. Dazu Woche, Training (Woche und Saison), Taktik, Überzahl, Unterzahl; am Handy Woche, Training, Taktik.

## Vorschläge aus Runde 4 (noch nicht entschieden)

- **Woche = Zentrale an spielfreien Tagen.** Am Spieltag zeigt die Zentrale den Gegner, sonst die sieben Tage. Kein eigener Menüpunkt.
- **Hauptknopf:** „Weiter bis Mittwoch“, am Spieltag „Zum Spiel“. Ein Pfeil daneben enthält „Nur einen Tag“, „5 Spieltage“, „Bis Hauptrundenende“.
- **Tag antippen** öffnet daneben Termin, Training oder Spieltagsaktion.
- **Training:** Einheit antippen und ändern, daraus wird der eigene Plan (heute vorher „Selbst planen“). „Diese Woche“ und „Ganze Saison“ (Phasen, Rotation, Diagnostik, Kurzlager) sind getrennt.
- **Taktik auf der Eisfläche:** jede Einstellung liegt in dem Drittel, in dem sie wirkt; Tempo und Härte darunter.
- **Formation bei den Einheiten:** Über- und Unterzahlformation stehen bei den Spielern unter Reihen, nicht mehr unter Taktik › Special Teams.

## Leitplanken beim Bau

- Schriften und Bilder liegen im Spiel, keine Google Fonts zur Laufzeit (die Entwürfe laden sie nur für die Ansicht).
- `core` bleibt unberührt, Eingaben nur über `cmd('name')`; Seiten-Touren (`web/src/tutorial/pages.ts`) ziehen mit dem neuen Menü um.

## Offen

- Marktfilter: Liga oder Verein wählen (heute Ligenbaum, dort auch Liga scouten) und weitere Filter (Talent, Vertrag, Schusshand, Nationalität, Kenntnisstand, Fähigkeiten, Charakterzüge, Suchauftrag speichern).
- Reihen: Ausländer- und U23-Zähler; Matchups und Coaching-Regeln (heute unter Taktik); Hinweis 6-gegen-5.
- Woche: nächste Woche vorplanen, Pressefragen, Live oder Sofort, Entscheidung durch den Co-Trainer, übrige Spiele des Tages.
- Noch ohne Entwurf: Kabine, Nachwuchs, Staff, Liga, Stadion & Gelände, Sponsoren, Vertragsfenster, Sommerpause.
- Umbauweg (Optionen A/B/C in I-74) und Zeitpunkt.

## Vorgemerkt (Matthias 28.12.2026)

- **Zeitpunkt:** Die UI-Überarbeitung wird erst nach den Testläufen endgültig angegangen.
- **Einfärben wie bei der Meisterfeier (P-31) mitdenken:** Bilder mit grüner Signalfarbe, `scripts/feier-bilder.py` trennt Bild und Maske, `Scene` legt die Vereinsfarbe nur auf Trikots, Schals und Fahnen (Typ S; Zweig `i63-meisterfeier`, noch nicht auf `main`). Vorschlag Claude: Typ S für große Szenen, ganzes Foto einfärben für Farbblöcke mit Porträts. Zu beachten: Bilder müssen neu erzeugt werden, je Szene rund 80–95 KB Maske zusätzlich, Gelb wirkt in den Schatten leicht oliv.

## Runde 5 – vier neue Richtungen zur Inspiration (28.12.2026, nichts entschieden)

Wunsch Matthias: Die bisherige Richtung geht schon in die richtige Richtung, er möchte sich aber weiter inspirieren lassen; so aufgeräumt und cool wie bisher. Angesehen: Venezia FC, SailGP, Formel 1, ZSC Lions, Frölunda, Unrivaled, Kings League (die letzten drei teilweise vom Cookie-Fenster verdeckt). Gezeichnet je Zentrale, Mannschaft und Handy-Zentrale, alle mit Menü A und Grün als Hauptfarbe (so steht Rosenheim in `del2.ts`).

| Idee | Kern | Vorbild | Nachteil |
|---|---|---|---|
| 1 Panorama | großes Foto, Kleidung in Vereinsfarbe (Typ S), Spieler als Porträtkarten | Venezia FC, ZSC Lions | braucht viele gute Bilder; weniger Werte auf einen Blick |
| 2 Bahnen | jeder Tag und jeder Spieler ist eine senkrechte Bahn, Antippen klappt sie auf | SailGP (Kalender) | senkrechte Schrift; große Listen (Markt) brauchen eine andere Form |
| 3 Eisfläche | die Seite ist das Spielfeld, Blaue Linien teilen sie | eigene Idee | rund statt eckig; Vereinsfarbe tritt zurück |
| 4 Trikot | Rückennummer, Namenszug und Streifen als Bedienflächen | eigene Idee | sehr kräftig, auf langen Seiten sparsam einsetzen |

## Runde 6 – „Alltag plus“ (28.12.2026)

**Stand Matthias:** „Alltag“ (Runde 4) gefällt ihm bisher am besten, mit Elementen aus Panorama und Bahnen. Mouseover-Menüs findet er für die Rechner-Fassung gut (gesehen bei der NFL, die Seite sonst nicht). Noch keine Baufreigabe.

Gezeichnet: Zentrale, offenes Menü, Woche, Mannschaft; am Handy Zentrale und Woche.

- **Grundgerüst Alltag:** Schriften, schwarze Kopfleiste, Gelb für Aktionen, Einzelheiten rechts.
- **Aus Panorama:** Fanfoto mit Kleidung in Vereinsfarbe (Typ S) im Seitenkopf, abgedunkelt.
- **Aus Bahnen:** die Woche; der angetippte Tag klappt auf. Am Handy liegen die Bahnen waagrecht.
- **Bühne:** freigestellte Figur vor großer Zahl. Die vorhandenen Porträts ließen sich automatisch freistellen (14 von 14 brauchbar), das ginge mit den echten Spielergesichtern. Für die große Figur der Zentrale fehlt ein Bestand; im Entwurf stammt sie aus `feier/kabine-01`.
- **Mouseover-Menüs, nur am Rechner:** Hauptpunkt bleibt anklickbar, Unterpunkte sind einen Klick entfernt, orange Hinweise zeigen, wo etwas offen ist. Öffnet auch per Tastatur. Am Handy und Tablet gibt es kein Darüberfahren; dort bleiben die Unterpunkte auf der Seite, deshalb darf nichts nur im Menü stehen.

## Runde 7 – Startseite „Alltag mit Bahnen“ (28.12.2026)

Wunsch Matthias: die Startseite aus „Alltag“ (Runde 4, gelber Kopf, „Diese Woche“, „Offen“, „Neues“) mit den Bahnen verbinden; ein Klick auf einen Tag fährt ihn auf und zeigt Informationen oder Optionen.

- Alle sieben Tage starten geschlossen; Spieltage in der Farbe des Gegners, Balken zeigen die Härte des Trainings.
- Aufgefahren zeigt der Tag: Spiel (Gegner, Reihen prüfen, bei Heimspielen die Spieltagsaktion), Training (ändern, durch Termin ersetzen) oder freier Tag (Termin planen). Immer nur ein Tag ist offen; Kreuz schließt.
- „Weiter bis Mittwoch“ fährt den Spieltag von selbst auf, vergangene Tage werden blass.
- Der dunkle Kasten rechts entfällt, „Offen“ und „Neues“ stehen darunter. Folge: am Rechner etwas mehr Seitenhöhe.
- Handy: gleiche Bahnen, waagrecht untereinander.

**Rückmeldung Matthias (28.12.2026):** „Ist eine gute Grundlage.“ Runde 7 ist damit der Ausgangspunkt für die weitere Arbeit; noch keine Baufreigabe, weiter erst nach den Testläufen.

**Offen:** Startseite am Spieltag – große Bühne mit Spieler (Runde 6, Vorschlag Claude) oder dieselbe gelbe Seite mit Bahnen.

## Bilder (Matthias 30.12.2026)

**Vorgabe:** Beim neuen Design auch neue Bilder in Betracht ziehen. Es sind schon viele vorhanden, aber wenn das Design neue oder einen anderen Stil braucht, können sie gemacht werden.

Bedarf, der sich aus den Entwürfen abzeichnet (Vorschlag Claude, noch nicht entschieden):

- große Spielerfiguren zum Freistellen für die Bühne am Spieltag, rund 6 bis 10 Posen, mit grüner Signalfarbe (Typ S);
- Fan- und Hallenszenen in Typ S für Seitenköpfe;
- Porträts bleiben: Sie ließen sich in der Stichprobe (14 von 14) automatisch freistellen.

Vorgehen: Erst steht das Design je Seite, daraus entsteht eine Bilderliste (Motiv, Format, Typ, Seite), dann werden die Bilder in einem Rutsch und in einem Stil erzeugt. Vorher prüfen, welche vorhandenen Bilder passen.
