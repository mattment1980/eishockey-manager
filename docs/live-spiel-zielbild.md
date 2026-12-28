# Live-Spiel überarbeiten (I-75) – Sammelliste und Zielbild

Stand: 28.12.2026 · Schritt 1 (sammeln) läuft · Auftrag: `docs/live-spiel-startprompt.md` · Konzept: `docs/live-spiel.md`

Matthias spielt seine Spiele meistens live auf Normal oder Langsam (28.12.2026).

## Punkte von Matthias

| Nr. | Was stört | Wie es sein sollte | Wichtigkeit | Stand |
|---|---|---|---|---|
| L1 | Szenen wirken „komisch“: stark aneinandergestückelt, Bewegungen der Spieler auf dem Eis wirken zufällig | offen | offen (von ihm als erster Punkt genannt) | Ursache geklärt, Lösungsweg offen |

## L1 – Ursache (Code und 30 Spiele, 303 Szenen mit Schuss; ohne Strafszenen)

Einmalige Messung mit einem Spielstand der Liga 1, nur Darstellung (`buildScenes`), kein Kalibrierungslauf. 200 Einheiten der Eisfläche = 60 m.

1. **Gestückelt:** Jeder Satz der Zeitlupe wird mit einem eigenen fertigen Spielzug aus `choreo/catalog.ts` bebildert (368 Varianten). `Choreo.pick` wählt unter den vier passendsten per festem Zufall. Eine Szene dauert rund 10 s und besteht im Schnitt aus 5 Stücken mit 15 Schlüsselbildern (je 0,7 s).
2. **Nähte passen nicht:** Beginnt eine neue Szene im Angriffsdrittel, wechselt die Scheibe in 60 % der Fälle zu einem anderen Spieler, ohne dass der Text es sagt. Im ersten Bild des neuen Stücks legt sie im Mittel (Median) 7,6 m zurück. Grund: Die Engine nennt je Szene nur den Handelnden, nicht, wie die Scheibe zu ihm kam.
3. **Zufällig:** Alle Spieler ohne Rolle bekommen je Schlüsselbild den nächsten freien Formationsplatz (`Choreo.formation`), ohne Gedächtnis und ohne festen Gegenspieler. In 59 % der Fälle, in denen ein Spieler ohne Scheibe zweimal nacheinander läuft, kehrt er dabei die Richtung um (Winkel über 90°), rund 12-mal je Szene.
4. **Mehr Varianten helfen nicht:** In 303 Szenen kamen 167 verschiedene Abläufe vor, 112 davon nur einmal. Fertige Gesamtszenen lassen sich also nicht auf Vorrat zeichnen.

## Beobachtungen von Claude (noch nicht von Matthias bewertet)

Ein Spiel Duisburg – Bonn 3:1, Tempo Normal, 1366 × 850, ohne Ton, 214 s.

- Knapp die Hälfte der Zeit ohne Spieler auf dem Eis; längste Strecke ohne Szene rund 40 s (etwa 25 Spielminuten).
- Bei Schüssen liegen Punkte übereinander, der Schütze ist schwer zu erkennen.
- Beim Tor zeigt die Eisfläche schon 0:1, die Anzeigetafel noch 0:0; Schütze nur als Name, ohne Porträt.
- Ticker mischt Kommentar und Technikzeilen („Regel ‚Torhüter raus‘ greift“); derselbe Moment dreimal.
- Laufband, Vereinskopf und Menü bleiben während des Spiels stehen, obwohl sie gesperrt sind.
