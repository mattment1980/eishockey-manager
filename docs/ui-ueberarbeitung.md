# UI-Überarbeitung (I-74) – Entscheidungen und Regeln

Stand: 27.12.2026 · Entwürfe, noch kein Code · Backlog **I-74** (Prio A, vor R1)

Entwürfe: Claude-Artefakt „Pro Hockey Manager – UI-Entwürfe“ (https://claude.ai/artifact/U5aUvg2tStuKtW2Swz3GrK, privat bei Matthias). Seiten: Runde 1 (vier Richtungen), Runde 2 (Mischung), Runde 3 (Spielbarkeit, zum Anklicken). Zahlen darin sind Beispielwerte.

## Entscheidungen Matthias (27.12.2026)

| Nr. | Entscheidung |
|---|---|
| U1 | Vorbilder: DEL2, Starbulls Rosenheim, optisch Eisblog. Nicht: DEL (Liga 1), NHL.com |
| U2 | Richtung: Mischung aus „Flutlicht“ und „Stadionheft“ („sieht ganz gut aus“, noch keine Baufreigabe) |
| U3 | Es muss als Spiel gut bedienbar bleiben: gute Klickflächen, einfache Klickpfade, Seiten nicht zu voll |
| U4 | Menü mit fünf Punkten: **Zentrale, Mannschaft, Reihen, Verein, Liga**. Das Spiel startet über den Hauptknopf. Folge: Training liegt einen Klick tiefer als heute |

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

Zentrale, Kader, Spieltag, Finanzen, Reihen (mit Tausch und Belastungsstufe voll/dosiert/Pause/geschützt), Transfermarkt (mit Angebot), Marktfilter, Ereignis; am Handy Zentrale, Kader, Reihen, Ereignis.

## Leitplanken beim Bau

- Schriften und Bilder liegen im Spiel, keine Google Fonts zur Laufzeit (die Entwürfe laden sie nur für die Ansicht).
- `core` bleibt unberührt, Eingaben nur über `cmd('name')`; Seiten-Touren (`web/src/tutorial/pages.ts`) ziehen mit dem neuen Menü um.

## Offen

- Marktfilter: Liga oder Verein wählen (heute Ligenbaum, dort auch Liga scouten) und weitere Filter (Talent, Vertrag, Schusshand, Nationalität, Kenntnisstand, Fähigkeiten, Charakterzüge, Suchauftrag speichern).
- Reihen: Überzahl, Unterzahl, Taktik; Ausländer- und U23-Zähler.
- Noch ohne Entwurf: Training, Kabine, Nachwuchs, Staff, Liga, Stadion & Gelände, Sponsoren, Vertragsfenster, Woche, Sommerpause.
- Umbauweg (Optionen A/B/C in I-74) und Zeitpunkt.
