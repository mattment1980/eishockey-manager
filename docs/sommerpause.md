# Sommerpause als Highlight

Stand: 28.11.2026 · Konzept und Entscheidungen im Claude-Projekt (`claude/sommerpause.md`)

## Fahrplan
1. **Sommer 1 – Kern** ✅ Sommerkalender + Aufgabenliste, Saison-Exit-Gespräche (Kaderplanung), echte Testspiele
2. **Sommer 2 – Show:** Awards + Jahrbuch + Abschiede + Trikotversteigerung, Vorstandssitzung (Etat gegen Ziel, Ultimatum, Urlaub), Medientag (Pressekonferenz, Dauerkarten, Trikotvorstellung), Trainingslager mit Camp-Wahl
3. **Sommer 3 – Feinschliff:** Combine zum Trainingsauftakt, Sommerpläne, Talenteabend, Positionsumschulung, Saisonvorschau als Eishockey-News-Ausgabe

## Phasen (seit Schema v17)
Saisonende → Saisonbilanz (01.05.) → **Kaderplanung** (25.05.) → Sommertraining (15.07.) → Saisonwechsel & Trainingsauftakt (01.08.) → Trainingslager (12.08.) → Vorbereitungsspiele (26.08.) → Saisonstart.
Die eigene Phase „Transfermarkt“ ist entfallen (Entscheidung Matthias); der Markt läuft im Hintergrund bis zum Saisonstart. Die Bilanz der Zu- und Abgänge liegt als Bericht `transfer` bei der Kaderplanung. Alte Spielstände (v16) rücken ab Phase 3 um eins nach vorn.

## Oberfläche (Reiter Spieltag während der Sommerpause)
- Kopfleiste wie im Wochencockpit: Phase, Datum, erster Spieltag, offene Aufgaben, „Weiter“. Offene Aufgaben → Hinweis und „Trotzdem weiter“ (Co-Trainer übernimmt).
- Sommerkalender: Phasen als Kacheln mit Datum, Status, Gesprächszähler und Testspielen samt Ergebnis; Klick zeigt frühere Berichte.
- Aufgabenliste je Phase mit „Co-Trainer …“-Knopf.

## Saison-Exit-Gespräche (`core/exitTalks.ts`)
- Beim Eintritt in die Kaderplanung bekommt jeder Spieler des Managers, der bleibt oder dessen Vertrag offen ist, ein Gespräch. Spieler, die schon woanders unterschrieben haben, nicht.
- Thema aus der Saison: Vertrag läuft aus (`future`), ab 33 (`veteran`), Moral < 35 (`unhappy`), zu wenig Eiszeit/Einsätze für die Rolle (`icetime`), Leistung ≥ 1,5 × Erwartung und unterbezahlt (`raise`), < 0,65 × Erwartung (`slump`), bis 22 (`talent`), sonst `happy`.
- 2–4 Antworten je Thema; Ergebnis teils zufällig (Professionalität, Diva, Leader, Mentor, Teamplayer) und als Meldung zurück.
- Wirkung: Faktor auf den Sommer-Entwicklungsschritt (`dev`, 0,95–1,18, multipliziert mit der Sommerform in `developPlayer`), Moral zum Saisonstart (`startMorale`, beim Saisonwechsel angewendet), dazu je nach Antwort Gehalt +15 %, Punkteprämie +500 €, Versprechen (Top-6/Top-4/Stammtorhüter) im Vertrag, Vertragsauflösung zum Saisonwechsel (Abfindung 25 % eines Jahresgehalts) oder Kosten (Sommerprogramm 5–6 T€).
- Offene Gespräche führt der Co-Trainer beim Übergang ins Sommertraining (Standardantwort `fallback`).
- Neues Thema oder neue Antwort = neuer Eintrag in `TOPICS`.

## Testspiele (`core/testGames.ts`)
- Termine: Freitage und Sonntage ab 7. August bis 3 Tage vor dem ersten Spieltag; 4–6 Spiele, mindestens ein Tag Pause; Gegner aus der Liga, Heim oder Auswärts. „Co-Trainer plant“ setzt 4 an (zwei leichtere, ein gleich starker, ein starker Gegner).
- Live (ganzer Bildschirm wie ein Ligaspiel) oder sofort, sobald das Datum im aktuellen Abschnitt liegt; offene Spiele simuliert der Ablauf beim Weiterklicken bzw. vor dem Saisonstart.
- Wirkung wie ein echtes Spiel ohne Statistik: Chemie und Moral (`updateAfterGames`), Fitness/Form, Taktik-Eingespieltheit, Verletzungsrisiko; Heimspiel: 35 % Auslastung zum halben Preis; Fanstimmung +1 bei Sieg, −0,5 bei Niederlage; Heimvorteil 70 % des Standards.
- Der pauschale Zuwachs aus Trainingslager und Vorbereitung bleibt für alle Vereine; Testspiele kommen für den Manager dazu.

## Noch offen in Sommer 1
- Staff-Verträge in der Kaderplanung (Staff-Verträge laufen weiter automatisch)
- Kapitänswahl als Aufgabe in der Kaderplanung (heute unter Kader › Kabine)
- Gastmannschaften (DEL-Verein, Oberligist, Turnier) als Testspielgegner
