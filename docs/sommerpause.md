# Sommerpause als Highlight

Stand: 28.11.2026 · Konzept und Entscheidungen im Claude-Projekt (`claude/sommerpause.md`)

## Fahrplan
1. **Sommer 1 – Kern** ✅ Sommerkalender + Aufgabenliste, Saison-Exit-Gespräche (Kaderplanung), echte Testspiele
2. **Sommer 2 – Show** ✅ Awards + Jahrbuch + Abschiede + Trikotversteigerung, Vorstandssitzung (Gehaltsrahmen gegen Ziel, Ultimatum, Urlaub), Medientag (Pressekonferenz, Dauerkarten, Trikotvorstellung), Trainingslager mit Camp-Wahl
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

## Sommer 2 – Show (Schema v18)

**Saisonende → Saisonfinale** (`core/awards.ts`)
- Ligaehrungen aus der Hauptrunden-Statistik: MVP (Punkte bzw. Fangquote, gewichtet mit dem Tabellenplatz), Topscorer, Torschützenkönig, bester Torhüter (≥ 40 % der Spiele), bester Verteidiger, Rookie (≤ 21 J.), Trainer des Jahres (größter Sprung Kaderstärke-Rang → Platz). All-Star-Team je Position. Ausgezeichnete bekommen Moral +4; Ehrungen landen im Saisonarchiv (`SeasonArchive.awards`).
- Vereinsehrungen: Fanwahl „Spieler der Saison“ (3 Nominierte nach Beliebtheit, Auszählung → Moral +5, Fans +1; sonst automatisch zur Saisonbilanz), Entdeckung der Saison (größter Sprung seit Saisonbeginn), Spiel der Saison.
- Jahrbuch: Tabellenplatz nach jedem Spieltag als Kurve, Bilanz, Heimbilanz, Siegesserie, höchster Sieg, Derbys, Zuschauerrekord und -schnitt, Saisonergebnis.
- Abschiede: Spieler, deren Vertrag endet und die nicht bleiben; Vereinslegende ab 4 Saisons (Eigengewächs ab 3). Ehrenrunde für höchstens 3 (Fans +1 bzw. +2,5 bei Legenden, Kabine +).
- Trikotversteigerung: bis zu 5 Spieler, Erlös nach Beliebtheit, Fanbasis und Stimmung (zufällig ±30 %); Vereinskasse (Merchandising) oder guter Zweck (Fans +3, Sponsoren +4, Vorstand +2, Fanbasis +0,3).

**Saisonbilanz → Vorstandssitzung** (`core/boardMeeting.ts`)
- Pakete: Angriff (Gehaltsrahmen +10 %, Zuschuss der Gesellschafter 10 % des Rahmens, Ziel eine Stufe höher; erst ab 45 % Vertrauen), Kontinuität, Konsolidierung (−8 %, Ziel eine Stufe tiefer). Umsetzung beim Saisonwechsel: Ziel nach Kaderstärke ± Stufe, Gehaltsrahmen × Faktor, Zuschuss als Einnahme „Zuschüsse der Gesellschafter“ (`subsidy`).
- Nachverhandeln einmal: +5 % (mit Zuschuss) bei Erfolg, sonst Vertrauen −4; Chance aus Vertrauen und Geschäftsführer.
- Ultimatum bei Vertrauen < 35 nach der Bewertung: Saisonziel der neuen Saison muss erreicht werden; sonst Entlassung (`World.fired`) mit Fenster „Neues Spiel“ oder „Letzte Chance“ (Vertrauen 25 %). Manager-Karriere mit Vereinswechsel kommt später.
- Urlaub: abschalten (Moral +2 zum Saisonstart) oder Sommerpläne (Sommerentwicklung +3 %, Moral −1,5).
- Öffentliches Ziel (Pressekonferenz) wird in der nächsten Saisonbilanz abgerechnet: Kampfansage verfehlt → Fans −8, Vorstand −3; tiefgestapelt und übertroffen → Fans +3.

**Saisonwechsel & Trainingsauftakt → Medientag** (`core/mediaDay.ts`, Dauerkarten in `stadium.ts`)
- Pressekonferenz mit drei Fragen (Ziel, Star, Derby) und je drei Antworten mit Ergebnis-Meldung; Ziel-Frage setzt `Club.ambition` (−1/0/+1).
- Trikotvorstellung mit dem Hauptsponsor (Pflichttermin): klassisch, modern (Renner oder Flop), retro (Traditionsvereine +); Verkauf zum Start nach Fanbasis und Stimmung.
- Dauerkarten: Rabatt 10–30 % auf alle Hauptrunden-Heimspiele, Kampagne (Frühbucher 8 T€, Familienpaket 5 T€ + Fanbasis). Prognose je Bereich (Anteil der erwarteten Zuschauer: Steh 38 %, Sitz 45 %, Business 55 %, höchstens 65 % der Plätze; Stimmung, Rabatt, Kampagne, Kampfansage). Erlös sofort; in der Hauptrunde kommen 92 % der Inhaber auch zu schwachen Spielen, Einzelkarten zahlen nur die übrigen. Verkauf spätestens zum Trainingslager, KI-Vereine mit 20 % Rabatt.
- Trainingslager buchen (siehe unten).

**Trainingslager** (`core/camp.ts`)
- Zu Hause (kostenlos), Höhentraining Alpen (22 T€/Woche, Fitness, Ausdauer, Verletzungsrisiko), Turnier Skandinavien (16 T€, Taktik), Teambuilding (11 T€, Chemie und Moral); 1 oder 2 Wochen (×1,5 Wirkung, ×1,8 Kosten). Wirkt für den eigenen Verein zusätzlich zum allgemeinen Trainingslager.
- Zwei Camp-Ereignisse (Zimmerbelegung, Rookie-Taufe, Streit zweier Führungsspieler, zu schwer aus dem Urlaub, freier Tag) mit Antwortkarten; offene beantwortet der Co-Trainer.

**Balance:** Ticketerlöse mit Dauerkarten etwa −2–3 %, Geld kommt im August; Ø Ergebnis je Verein 280–450 T€, Auslastung ≈ 79 %, Heimvorteil Ø 0,040 (`npx tsx scripts/econ-check.ts 4 2026`).

## Noch offen in Sommer 1
- Staff-Verträge in der Kaderplanung (Staff-Verträge laufen weiter automatisch)
- Kapitänswahl als Aufgabe in der Kaderplanung (heute unter Kader › Kabine)
- Gastmannschaften (DEL-Verein, Oberligist, Turnier) als Testspielgegner
