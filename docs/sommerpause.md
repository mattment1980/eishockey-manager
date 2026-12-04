# Sommerpause als Highlight

Stand: 28.11.2026 · Konzept und Entscheidungen im Claude-Projekt (`claude/sommerpause.md`)

## Fahrplan
1. **Sommer 1 – Kern** ✅ Sommerkalender + Aufgabenliste, Saison-Exit-Gespräche (Kaderplanung), echte Testspiele
2. **Sommer 2 – Show** ✅ Awards + Jahrbuch + Abschiede + Trikotversteigerung, Vorstandssitzung (Gehaltsrahmen gegen Ziel, Ultimatum, Urlaub), Medientag (Pressekonferenz, Dauerkarten, Trikotvorstellung), Trainingslager mit Camp-Wahl
3. **Sommer 3 – Feinschliff** ✅ Combine zum Trainingsauftakt, Sommerpläne, Talenteabend, Positionsumschulung, Saisonvorschau als Sonderheft des Magazins „Eiszeit“ (Fantasiename statt „Eishockey News“ – keine realen Marken)

## Phasen (seit Schema v17; seit Z-2 Meilensteine im Tagesablauf, seit Z-2b Zustand je Verein)
Seit Z-2b (Schema v26) liegt alles, was ein Manager im Sommer entscheidet, am Verein (`Club.summer`, `core/summerState.ts`); `World.offseason` hält nur Phase und Kader-Schnappschuss. Die Sommerpause endet am 06.09. (spätestens Vortag des 1. Spieltags, `seasonStartDate`), danach Wochenablauf bis zum ersten Spiel. Sprung über ≥ 14 Tage (`SUMMER.AWAY_DAYS`) → Fenster „Urlaubspost“ mit allen eigenen Meldungen seit dem Abflug.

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
- Termine: Freitage und Sonntage ab 7. August bis 05.09. (spätestens 3 Tage vor dem ersten Spieltag), nicht im Trainingslager; 4–5 Spiele, mindestens ein Tag Pause; Gegner aus der Liga, Heim oder Auswärts. „Co-Trainer plant“ setzt 4 an (zwei leichtere, ein gleich starker, ein starker Gegner).
- Gespielt an ihrem Tag; „Weiter“ hält am Vortag an: live (ganzer Bildschirm wie ein Ligaspiel) oder sofort, sonst spielt der Co-Trainer.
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
- Dauerkarten: Rabatt 10–30 % auf alle Hauptrunden-Heimspiele, Kampagne (Frühbucher 8 T€, Familienpaket 5 T€ + Fanbasis). Prognose je Bereich (Anteil der erwarteten Zuschauer: Steh 38 %, Sitz 45 %, Business 55 %, höchstens 65 % der Plätze; Stimmung, Rabatt, Kampagne, Kampfansage). Erlös sofort; 92 % der Inhaber kommen auch zu schwachen Spielen, seit W-14 auch zu den Playoffs, Einzelkarten zahlen nur die übrigen. Verkauf spätestens zum Trainingslager, KI-Vereine mit 20 % Rabatt.
- Trainingslager buchen (siehe unten).

**Trainingslager** (`core/camp.ts`)
- Zu Hause (kostenlos), Höhentraining Alpen (22 T€/Woche, Fitness, Ausdauer, Verletzungsrisiko), Turnier Skandinavien (16 T€, Taktik), Teambuilding (11 T€, Chemie und Moral); Seit Z-2b frei in Tagen: erster Tag ab 08.08., 1–14 Tage, Ende spätestens 05.09., bis zum Start umbuchbar (`campBlocked`, `bookCamp`). Kosten je Tag = Wochenpreis / 7 (über 7 Tage −10 %), Wirkung `campStrength` = 0,5 + 0,5 × Tage/7; im Camp zählt jeder Camp-Tag der Woche das Training anderthalbfach. Ohne Buchung eine Woche zu Hause im nächsten freien Zeitraum (`campAutoBook`). Wirkt für den eigenen Verein zusätzlich zum allgemeinen Trainingslager.
- Zwei Camp-Ereignisse am ersten Camp-Tag (Zimmerbelegung, Rookie-Taufe, Streit zweier Führungsspieler, zu schwer aus dem Urlaub, freier Tag) mit Antwortkarten; offene beantwortet der Co-Trainer zum Saisonstart.

**Balance:** Ticketerlöse mit Dauerkarten etwa −2–3 %, Geld kommt im August; Ø Ergebnis je Verein 280–450 T€, Auslastung ≈ 79 %, Heimvorteil Ø 0,040 (`npx tsx scripts/econ-check.ts 4 2026`).

## Noch offen in Sommer 1
- Staff-Verträge in der Kaderplanung (Staff-Verträge laufen weiter automatisch)
- Kapitänswahl als Aufgabe in der Kaderplanung (heute unter Kader › Kabine)
- Gastmannschaften (DEL-Verein, Oberligist, Turnier) als Testspielgegner

## Sommer 3 – Feinschliff (Schema v19)

**Kaderplanung → Sommerpläne** (`core/summerPlans.ts`, `OffseasonSchema.plans`)
- Schwerpunkt je Gruppe (Stürmer, Verteidiger, Torhüter) oder je Spieler: Ausgewogen, Kraft, Schnelligkeit, Technik, Defensivarbeit, Spielverständnis, Ausdauer, Regeneration; Torhüter: Reflexe, Torwarttechnik, Konzentration.
- Wirkung im großen Sommerschritt (`developPlayer`): Schwerpunkt-Attribute wiegen 2,4-fach bei der Verteilung des Wachstums (normiert – die Gesamtentwicklung bleibt etwa gleich, Attribute außerhalb der Positionsgewichtung zählen aber weniger für die Gesamtstärke). Regeneration: Wachstum ×0,8, Abbau ×0,6.
- Co-Trainer-Vorschlag: ab 32 (Torhüter 34) Regeneration, sonst die schwächste passende Attributgruppe. Spieler ohne Plan bekommen ihn automatisch beim Übergang ins Sommertraining. Der Urlaub „Sommerpläne“ aus der Vorstandssitzung gibt weiterhin +3 % Entwicklung obendrauf.

**Positionsumschulung** (`core/summerPlans.ts`, `Player.retrain`)
- Erlaubt: LW ↔ RW und LD ↔ RD (Seitenwechsel, ≈ 3 Monate), Flügel ↔ Center (≈ 6–7 Monate), LW ↔ LD und RW ↔ RD (≈ 10–12 Monate). Tempo nach Spielverständnis und Alter (≤ 23 schneller, ≥ 30 langsamer).
- Fortschritt monatlich in der Saison, im Sommerschritt drei Monate auf einmal. Bei 100 % wechselt die Position, dazu ein Schub für die neue Rolle (Center: Bullys +12, Passspiel +3; Abwehr: Stellungsspiel/Blocken +8, Stockarbeit +4; Sturm: Schussgenauigkeit +6, Scheibenführung +4). Nachricht im Ticker.
- Starten/abbrechen in der Kaderplanung (Tabelle der Sommerpläne) und jederzeit im Spielerprofil. Seit der Aufräumrunde 2 kostet eine fremde Position Leistung (siehe `docs/kalibrierung.md`, `positionFit`); eine laufende Umschulung auf genau diese Position verringert den Abzug anteilig zum Fortschritt.

**Sommertraining → Talenteabend** (`core/combine.ts`)
- Der Nachwuchsleiter stellt jeden Talent vor: Sterne und Stärke als Spanne (kleine Unschärfe), Perspektive, drei Stärken, zwei Baustellen, Trainingsfleiß, Bedarf auf der Position (Kadertiefe, junge Spieler), wie viele Spieler der Gruppe er schon übertrifft, Umschulungs-Optionen, Zitat und Empfehlung.
- „Co-Trainer entscheidet“: Empfohlene bekommen einen Fördervertrag (wenn Platz), ohne Empfehlung bleibt der Beste bei hohem Bedarf, der Rest wird freigegeben.

**Saisonwechsel & Trainingsauftakt → Combine** (`core/combine.ts`, `Player.combine`)
- Vier Stationen aus den Attributen plus Tagesform: 30-m-Sprint (Eislaufen, Wendigkeit), Bankdrücken 80 kg (Kraft), Pendellauf (Ausdauer, Einsatz), Schusshärte km/h (Schusskraft) bzw. Reaktionszeit ms bei Torhütern (Reflexe, Konzentration).
- Bestwerte je Station, Sommer-Aufsteiger (größter Sprung zum Vorjahr), Tabelle sortierbar mit ▲/▼ zum Vorjahr; die letzten drei Jahre stehen am Spieler (Spielerprofil).

**Vorbereitungsspiele → Saisonvorschau** (`core/preview.ts`, Kader-Schnappschuss `OffseasonSchema.rosters` zur Saisonbilanz)
- Sonderheft „Eiszeit – Das Hockey-Magazin“: Titelgeschichte, Power-Ranking aller Vereine nach Kaderstärke (Trend zum Vorjahresplatz, Kurzkommentar aus Rang, Vorjahr, Zu-/Abgängen und Mannschaftsteilen), Favoriten (Top 3), Geheimtipp (größter Sprung gegenüber dem Vorjahr außerhalb der Favoriten), Abstiegskandidaten bzw. Rote Laterne.
- Kadercheck des eigenen Vereins: Prognose-Platz, Note A–E, Urteil zum Saisonziel, Stärken und Schwächen der Mannschaftsteile (Rang in der Liga), Star, Neuzugang, junges Talent.
- Kein besonderes Eröffnungsspiel (Entscheidung Matthias).

## Kaderplanung: Staff-Verträge und Kapitänswahl (29.11.2026)

- **Staff-Verträge** (`core/staff.ts`: `expiringStaff`, `staffDemand`, `extendStaff`, `setStaffLeave`; Karte `views/offseason/StaffTalks.tsx`): Auslaufende Verträge des Manager-Vereins werden um 1–3 Saisons zur Forderung verlängert (Marktwert, mindestens 3 % mehr als bisher, je weiteres Jahr 3 % Rabatt) oder laufen aus (`offseason.staffLeave`) – dann geht die Person zum Saisonwechsel auf den Staff-Markt. Ohne Entscheidung verlängert der Vorstand um ein Jahr zur Forderung. KI-Vereine verlängern wie bisher automatisch. Freie Stellen der medizinischen Abteilung des Manager-Vereins werden nicht mehr automatisch aufgefüllt (nur wenn die Abteilung ganz fehlt, alte Spielstände).
- **Kapitänswahl** (`core/chemistry.ts`: `chooseCaptain`, `CAPTAIN_PICK`; Karte `CaptainChoice`): Auswahl unter den Spielern, die auch nächste Saison im Kader stehen; neuer Kapitän +6 Moral, abgesetzter −5 (Teamplayer −2); `offseason.captainSet`. Die Wahl übersteht jetzt den Neuaufbau der Aufstellung beim Saisonwechsel (`refreshLineup` behält den Kapitän).
- **Berichte:** Kaderplanung und Saisonwechsel zeigen eine Sponsorenzeile (belegte Flächen, Grundbeträge, Vergleich zum Vorjahr, offene Angebote); die Kaderplanung zusätzlich offene Staff-Verträge.
