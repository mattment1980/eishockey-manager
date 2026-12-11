# Sommerpause als Highlight

Stand: 04.12.2026 (Z-6) · Konzept und Entscheidungen im Claude-Projekt (`claude/sommerpause.md`, `claude/sommerpause-neu.md`)

## Fahrplan
1. **Sommer 1 – Kern** ✅ Sommerkalender + Aufgabenliste, Saison-Exit-Gespräche (Kaderplanung), echte Testspiele
2. **Sommer 2 – Show** ✅ Awards + Jahrbuch + Abschiede + Trikotversteigerung, Vorstandssitzung (Gehaltsrahmen gegen Ziel, Ultimatum, Urlaub), Medientag (Pressekonferenz, Dauerkarten, Trikotvorstellung), Trainingslager mit Camp-Wahl
3. **Sommer 3 – Feinschliff** ✅ Combine zum Trainingsauftakt, Sommerpläne, Talenteabend, Positionsumschulung, Saisonvorschau als Sonderheft des Magazins „Eiszeit“ (Fantasiename statt „Eishockey News“ – keine realen Marken)

## Phasen (seit Schema v17; seit Z-2 Meilensteine im Tagesablauf, seit Z-2b Zustand je Verein)
Seit Z-2b (Schema v26) liegt alles, was ein Manager im Sommer entscheidet, am Verein (`Club.summer`, `core/summerState.ts`); `World.offseason` hält nur Phase und Kader-Schnappschuss. Die Sommerpause endet am 06.09. (spätestens Vortag des 1. Spieltags, `seasonStartDate`), danach Wochenablauf bis zum ersten Spiel. Sprung über ≥ 14 Tage (`SUMMER.AWAY_DAYS`) → Fenster „Urlaubspost“ mit allen eigenen Meldungen seit dem Abflug.

Saisonende → Saisonbilanz (Dienstag nach der Ligagala) → **Exit-Gespräche** mit Saisonbewertung (eigenes letztes Spiel + 14 Tage) → Sommerpause (Abflug in den Urlaub = Exit-Gespräche + 7 Tage, `SUMMER.TALK_DAYS`) → Saisonwechsel & Leistungstest (01.08.) → Trainingslager (12.08.) → Vorbereitungsspiele (26.08.) → Saisonstart. Seit Z-3 heißen die Phasen „Exit-Gespräche“ (früher Kaderplanung) und „Sommerpause“ (früher Sommertraining am 15.07.).
Die eigene Phase „Transfermarkt“ ist entfallen (Entscheidung Matthias); der Markt läuft im Hintergrund bis zum Saisonstart. Die Bilanz der Zu- und Abgänge liegt als Bericht `transfer` bei der Kaderplanung. Alte Spielstände (v16) rücken ab Phase 3 um eins nach vorn.

## Sommer im normalen Kalender (Z-6, Matthias 04.12.2026)
Die Sommerpause läuft in der Wochenansicht (`views/matchday/SummerWeek.tsx`) wie die Saison: Wochenstreifen mit Terminen, Fristen, Testspielen und Camp-Tagen, „Weiter: <nächster Termin>“ und „1 Tag“. Die frühere Sommerpause-Seite entfällt. Intern bleiben die Meilensteine (`OFFSEASON_PHASES`); die Oberfläche kennt nur **Termine** (`summerTermine` in `data/offseason.ts`, „gesehen“ in `Club.summer.seen`, Schema v29).

| Termin | Datum | Fenster |
|---|---|---|
| Saisonabschlussfeier | Samstag nach dem eigenen letzten Spiel (+3 Tage), vor der Vorstandssitzung | Schritte Rückblick · Vereinsehrungen · Abschiede · Trikotversteigerung |
| Ligagala | Samstag nach dem letzten Finale | Ligaehrungen |
| Vorstandssitzung | Dienstag nach der Gala | Bewertung · Pakete · ggf. Sanierungsfall |
| Saison-Exit-Gespräche | eigenes letztes Spiel + 14 Tage | `ExitWindow`: Spieler für Spieler Aufwertung aufdecken, dann Rückblick- und Anliegen-Frage (keine Wirkungstexte) |
| Sommerpläne | Tag danach | `PlanWindow`: je Spieler „Entspannen“ oder Trainingsplan mit Schwerpunkt, vom Co-Trainer vorbefüllt |
| Staff-Verträge und Kapitän | 2 Tage nach den Gesprächen | ggf. Ausländerlizenzen · Staff-Verträge · Kapitän |
| Abflug in den Urlaub | Gespräche + 7 Tage | Bilanz Zu- und Abgänge |
| Rückkehr: Leistungstest und Combine | 01.08. | `ReturnWindow`: je Spieler Kommentar des Athletiktrainers (nach Sommer: Plan/Entspannen, Motivation, Diva, Alter, Ergebnis) → vier Combine-Stationen mit Veränderung zum Vorjahr → athletische Aufwertung; Bilanz und Bestwerte |
| Talenteabend: Kader U17/U20 | 02.08., Frist 10.08. | Kandidaten einzeln mit Einschätzung des Nachwuchsleiters · Kaderplanung |
| Trainingslager und Testspiele | 03.08., Frist 11.08. | Camp buchen |
| Pressekonferenz, Trikotvorstellung, Dauerkarten | ab 05.08. (Werktage), Frist 11.08. | je ein Fenster |
| Saisonvorschau „Eiszeit“ | 26.08. | Magazin |

- Fenster: `components/summer/TerminHost.tsx` (öffnet fällige Termine der Reihe nach, im Wochenstreifen erneut aufrufbar), Rahmen `TerminFrame.tsx` (Kopfbild, Schritte, „Weiter“, Frist), am Ende das **Echo**.
- **Echo (Feed und Meldungen):** Am Tag des Termins kommentieren Fans, Ultras, Spieler, Sponsoren und das Medienteam ihn (`core/summerEcho.ts` → `runFeed` mit Sommer-Modus: kein Alltag/Tabelle; Posts `termin.<id>` am Ende von `content/feed/posts.ts`, Bilder Paket 36), dazu eine Meldung (Art `summer`, Texte `content/feed/termine.ts`). Saisonabschlussfeier und Vorstandssitzung je nach Tabellenhälfte gut/schlecht. Montags im Sommer Posts zu Zu-/Abgängen und Verletzungen. Bereits kommentierte Termine: `Club.summer.echoed`.
- **Combine:** Die Streuung der Messwerte ist zu 80 % fest je Spieler (`DEV.COMBINE_STABLE`), damit die Veränderung zum Vorjahr vor allem die Entwicklung im Sommer zeigt.

## Berater-Anrufe (Z-5, Matthias 04.12.2026; `core/agents.ts`, Erzeugung `data/agents.ts`, Stellschrauben `config/agents.ts`)

- **Geheimtipp aus dem Ausland** (nur im Sommer, 2–4 je Sommer zwischen Exit-Gesprächen und 31.07.): neu erzeugter ausländischer Spieler; echte Qualität 15 % Schnäppchen (für die Liga ein echter Knaller), 70 % solide, 15 % Flop. Der Berater preist alle gleich an: Forderung = Marktgehalt × 0,75 / 1,15 / 1,7. Fenster mit Anpreisung, „Video“ (stärkste echte Werte) und Einschätzung der eigenen Scouts (Stufe 1–2 nach Qualität der Scouts). Wahl: **Vertrag** zur Forderung, **Tryout-Vertrag** (2 Monate, Preis = Forderung × 2 Monate × 2,5; die Kenntnis wächst bis zum Ende auf „genau“) oder absagen. Im Tryout bleibt er vereinslos: Vereine der Ligen bemerken ihn gelegentlich (6 % je Woche) und bieten normal, das Ausland schlägt je Woche mit 4 / 1,5 / 0,5 % zu. Ende des Tryouts → Fenster: zur Forderung verpflichten, neu verhandeln oder gehen lassen.
- **Deutscher Vereinsloser** (immer mal wieder: montags 22 %, mindestens 3 Wochen Abstand; Saison bis zur Wechselfrist, Sommer immer): passend zu dünn besetzten Positionen, nicht zu schwach für die Liga; „Verhandeln“ öffnet die normale Verhandlung.
- Jeder Anruf ist eine Entscheidung mit Frist (3 Tage, `openDecisions` Art `agent`), „Weiter“ hält am Tag des Anrufs. Keine Ablösen.

 (Z-3, Matthias 04.12.2026)

Der frühere große Sommerschritt (15.07.) ist geteilt und an zwei Ereignisse geknüpft (`core/development.ts`: `developSummerPart`, `developSummerStep`; Stellschrauben `config/development.ts`). Die monatlichen Schritte in der Saison bleiben unverändert.

| Schritt | Wann | Werte | Was wirkt | Aufgedeckt |
|---|---|---|---|---|
| **Saisonbewertung** | Tag der Exit-Gespräche (alle Vereine) | Technik (Scheibenführung, Passen, Schuss, Bullys), Defensive (Stellungsspiel, Stockcheck, Körperspiel, Blocken), Mentales (Spielverständnis, Antizipation, Ruhe, Einsatz, Führung, Disziplin); Torhüter Stellungsspiel, flache Schüsse, Fanghand, Stockhand, Abpraller, Scheibenspiel, Konzentration, Ruhe | Talent, Eiszeit, Trainer, Mentor, Professionalität, Liga; **Notenschnitt (S-23)**; Abbau von Technik/Mentalem mit dem Alter | Fenster „Saisonbewertung“ + Leiste in jedem Exit-Gespräch |
| **Leistungstest** | 01.08. vor dem Saisonwechsel (alle Vereine) | Eislaufen, Beweglichkeit, Kraft, Ausdauer; Torhüter Reflexe, Beweglichkeit | Sommerplan, **Sommer-Motivation** aus dem Exit-Gespräch, Urlaub (Vorstandssitzung), Sommerform (Zufall), Altersabbau | Fenster „Tag der Leistungstests“ mit Combine, danach Nachwuchsjahrgang |

- **Gesamtentwicklung je Jahr bleibt gleich:** Beide Schritte rechnen den Zuwachs wie früher der gemeinsame Sommerschritt (Anteil `1 − SEASON_SHARE` des Jahres) und nehmen sich ihre Attribute. `DEV.REVIEW_WEIGHT` gewichtet die Saisonbewertung gegenüber der natürlichen Verteilung; der Leistungstest gleicht je Spieler über die Gesamtstärke aus (`ATHLETIC_K_MIN/MAX`). Entwicklungssprünge werden einmal je Sommer ausgewürfelt und wirken in beiden Schritten.
- **Notenschnitt (S-23):** Leistungswert = (Ligaschnitt − eigener Schnitt) / `GRADE_SPREAD`, höchstens ±2, ab 15 benoteten Spielen; Ligen ohne Noten (ohne Manager-Verein): Leistung gegenüber der Rolle aus der Statistik (`seasonScore` in `core/seasonScore.ts`). Wirkung nur auf diesen Schritt: Zuwachs × (1 + `GRADE_GROWTH` × Wert), Zusatzzuwachs `GRADE_BONUS` × Wert bei guter Saison (auch nahe am Potenzial), Abbau × (1 − `GRADE_DECLINE` × Wert). **Das Potenzial bleibt, wo es ist** (Matthias 04.12.2026): Über das Potenzial wächst niemand; ein Spieler mit sehr gutem Schnitt wird aber nicht abgewertet, außer im hohen Alter. Anzeige ab Wert ±1,25: „Limit verschoben“ (bzw. „Starke Saison“, wenn er am Potenzial steht) und „Leistung nicht gebracht“.
- **Sommer-Motivation** (`summerDrive`): Antwort-Faktoren beider Gesprächsteile × (1 + `DRIVE_PER_MORALE` × Moral aus dem Gespräch); schlechte Stimmung verstärkt bei Divas (× (1 + `DRIVE_DIVA` × Ausprägung)), gedämpft durch Professionalität; Spanne 0,6–1,35. Wirkt im Leistungstest wie die Sommerform (mehr Zuwachs, weniger Abbau bzw. umgekehrt). KI-Vereine und Neuzugänge ohne Gespräch: 1.
- **Gründe** stehen je Spieler im Bericht (`TestDay.lines[].reasons`: `noten±`, `eiszeit±`, `trainer`, `mentor`, `grenze`, `limit`, `alter`, `sprung`, `plan:<id>`, `motiviert`, `unmotiviert`, `diva`, `neu`, `urlaub`, `form±`) und werden als Schilder und im Kommentar des Trainers gezeigt (`components/testday/comments.ts`).
- Berichte am Verein: `Club.summer.review` (Saisonbewertung) und `Club.summer.testDay` (Leistungstest), beide `TestDaySchema` mit `kind`.

## Sportdirektor und Suchaufträge (Z-4, `core/director.ts`, Stellschrauben `DIRECTOR` in `config/scouting.ts`)

- **Staff-Rolle Sportdirektor** (`sportsDirector`, höchstens 1, Hauptwert Scouting, Grundgehalt 80 T€, Staff-Markt). KI-Vereine: 1. Liga alle, 2. Liga etwa die Hälfte, Oberliga etwa ein Fünftel (`DIRECTOR.AI_SHARE`, `ensureStaff`). Ohne Sportdirektor keine Suchaufträge (vorhandene ruhen).
- **Suchauftrag** (`ScoutingState.searches`, Reihenfolge = Priorität, höchstens 5): Positionen, Herkunft, Höchstalter, Mindeststärke, bis zu zwei Mindestwerte, Höchstgehalt, Laufzeit, Rolle, aktiv/pausiert. Anlegen in Kader › Planer oder im Markt „Als Suchauftrag speichern“ (übernimmt die Filterung).
- **Ablauf** (montags, Saison und Sommer; `scoutingRound`): Der Sportdirektor sucht unter den verfügbaren Spielern (`marketPlayers`: Vereinslose, auslaufende Verträge) – Alter/Position/Herkunft echt, Stärke und Mindestwerte mit der **Einschätzung der Scouts** (`estimateOf`), Gehalt mit der erwarteten Forderung – und gibt je Auftrag bis zu 3 Kandidaten an die Scouts (`ScoutingState.queue`; Besuch direkt nach der Beobachtungsliste, außerhalb der Region mit halber Wirkung). Schub für alle Scouts +15–50 % nach seinem Können; sein Scouting-Wert verkleinert auch den Schätzfehler. Erreicht ein Kandidat Stufe 3 und passt dann noch → **Meldung** (`ScoutingState.reports`, Meldungsart `director`, Fenster „Meldung des Sportdirektors“ mit Verhandeln; „Weiter“ hält in Saison und Sommer an; keine Frist).
- **Scouting im Sommer:** Scouts arbeiten seit Z-4 auch in der Sommerpause (montags in `offseasonDay`).
- **KI-Unschärfe** (`aiPerceived` in `scouting.ts`, genutzt in `market/ai.ts`): fremde Spieler sieht die KI mit bis zu ±15 % Fehler (`AI_BLUR`, um 0 gehäuft, je Verein/Spieler/Saison fest), ein Sportdirektor verkleinert ihn um bis zu 70 % (`AI_BLUR_CUT`); eigene Spieler genau → Fehlkäufe sind möglich.
- **Hinweis:** offene Kaderstellen der nächsten Saison ohne passenden Suchauftrag (`uncoveredNeeds`) stehen vor Sprüngen ab 14 Tagen in der Sommerpause und in der Urlaubspost. Chip „N Suchaufträge aktiv“ in der Wochenleiste und in der Sommerpause (Klick → Kader › Planer).

## Saison-Exit-Gespräche (`core/exitTalks.ts`)
- Am Tag der Exit-Gespräche bekommt jeder Spieler des Managers, der bleibt oder dessen Vertrag offen ist, ein Gespräch. Spieler, die schon woanders unterschrieben haben, nicht.
- **Zwei Teile (Z-3):** zuerst der **Rückblick** auf die Saisonbewertung (Themen `RUECKBLICK_SPEC` in `content/events/gespraeche.ts`: `r_up` aufgewertet, `r_flat` kaum verändert, `r_down` abgewertet, `r_old` abgewertet ab 31; Auswahl `reviewTopic`), z. B. „Super entwickelt – weiter so!“, „Gut – aber da geht noch mehr“, „Kopf hoch …“, „Das war zu wenig“; dann das **Anliegen** (bisherige Themen). Platzhalter `{dev}` (Veränderung) und `{grade}` (Notenschnitt), Bedingungen `verdict`, `hasGrade`.
- Thema aus der Saison: Vertrag läuft aus (`future`), ab 33 (`veteran`), Moral < 35 (`unhappy`), zu wenig Eiszeit/Einsätze für die Rolle (`icetime`), Leistung ≥ 1,5 × Erwartung und unterbezahlt (`raise`), < 0,65 × Erwartung (`slump`), bis 22 (`talent`), sonst `happy`.
- 2–4 Antworten je Thema; Ergebnis teils zufällig (Professionalität, Diva, Leader, Mentor, Teamplayer) und als Meldung zurück.
- Wirkung: Sommer-Motivation (`drive` × `reviewDrive`, mit der Moral verrechnet, siehe oben), Moral zum Saisonstart (`startMorale` + `reviewMorale`, beim Saisonwechsel angewendet), dazu je nach Antwort Gehalt +15 %, Punkteprämie +500 €, Versprechen (Top-6/Top-4/Stammtorhüter) im Vertrag, Vertragsauflösung zum Saisonwechsel (Abfindung 25 % eines Jahresgehalts) oder Kosten (Sommerprogramm 5–6 T€). In der Oberfläche nur Worte („motiviert für den Sommer“, „wenig Lust auf den Sommer“), keine Prozentwerte.
- Frist: Abflug in den Urlaub (`SUMMER.TALK_DAYS` = 7 Tage nach den Gesprächen); offene Gespräche (beide Teile) führt dann der Co-Trainer (Standardantwort `fallback`), Spieler ohne Sommerplan bekommen den Vorschlag des Co-Trainers.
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
- Nachverhandeln einmal: +5 % Gehaltsrahmen bei Erfolg (seit P-09 E36 ohne Zuschuss der Gesellschafter: eine Erlaubnis, kein Geld), sonst Vertrauen −4; Chance aus Vertrauen und Geschäftsführer.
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

**Balance:** Ticketerlöse mit Dauerkarten etwa −2–3 %, Geld kommt im August; Ø Ergebnis je Verein 280–450 T€, Auslastung ≈ 79 %, Heimvorteil Ø 0,040 (früheres Skript `econ-check` (heute `pnpm simlab`)).

## Noch offen in Sommer 1
- Staff-Verträge in der Kaderplanung (Staff-Verträge laufen weiter automatisch)
- Kapitänswahl als Aufgabe in der Kaderplanung (heute unter Kader › Kabine)
- Gastmannschaften (DEL-Verein, Oberligist, Turnier) als Testspielgegner

## Sommer 3 – Feinschliff (Schema v19)

**Kaderplanung → Sommerpläne** (`core/summerPlans.ts`, `OffseasonSchema.plans`)
- Seit Z-3 nur noch athletisch: Ausgewogen, Kraft, Schnelligkeit, Ausdauer, Beweglichkeit, Regeneration; Torhüter: Reflexe, Beweglichkeit. Technik, Defensivarbeit, Spielverständnis, Torwarttechnik und Konzentration sind entfallen (entstehen in der Saison, Saisonbewertung).
- Wirkung im Leistungstest am 01.08.: Schwerpunkt-Attribute wiegen 2,4-fach bei der Verteilung des Zuwachses innerhalb der Athletik (normiert – der Zuwachs bleibt gleich). Regeneration: Wachstum ×0,8, Abbau ×0,6.
- Co-Trainer-Vorschlag: ab 32 (Torhüter 34) Regeneration, sonst der schwächste Athletik-Schwerpunkt. Spieler ohne Plan bekommen ihn automatisch beim Abflug in den Urlaub. Der Urlaub „Sommerpläne“ aus der Vorstandssitzung gibt weiterhin +3 % obendrauf (im Leistungstest).

**Positionsumschulung** (`core/summerPlans.ts`, `Player.retrain`)
- Erlaubt: LW ↔ RW und LD ↔ RD (Seitenwechsel, ≈ 3 Monate), Flügel ↔ Center (≈ 6–7 Monate), LW ↔ LD und RW ↔ RD (≈ 10–12 Monate). Tempo nach Spielverständnis und Alter (≤ 23 schneller, ≥ 30 langsamer).
- Fortschritt monatlich in der Saison, im Sommerschritt drei Monate auf einmal. Bei 100 % wechselt die Position, dazu ein Schub für die neue Rolle (Center: Bullys +12, Passspiel +3; Abwehr: Stellungsspiel/Blocken +8, Stockarbeit +4; Sturm: Schussgenauigkeit +6, Scheibenführung +4). Nachricht im Ticker.
- Starten/abbrechen in der Kaderplanung (Tabelle der Sommerpläne) und jederzeit im Spielerprofil. Seit der Aufräumrunde 2 kostet eine fremde Position Leistung (siehe `docs/kalibrierung.md`, `positionFit`); eine laufende Umschulung auf genau diese Position verringert den Abzug anteilig zum Fortschritt.

**Saisonwechsel & Leistungstest → Nachwuchsjahrgang** (`core/combine.ts`, `data/academyYear.ts`, Pläne `core/youth/plans.ts`; seit Z-3 am 01.08., Kadereinteilung U17/U20 mit Frist 10.08. (`SUMMER.YOUTH_DEADLINE`, `youthDeadline`), „Weiter“ hält am Vortag; das Sommerfenster der Abwerbung öffnet schon beim Abflug in den Urlaub)
- Der Nachwuchsleiter stellt jeden Talent vor: Sterne und Stärke als Spanne (kleine Unschärfe), Perspektive, drei Stärken, zwei Baustellen, Trainingsfleiß, Bedarf auf der Position (Kadertiefe, junge Spieler), wie viele Spieler der Gruppe er schon übertrifft, Umschulungs-Optionen, Zitat und Empfehlung.
- „Co-Trainer entscheidet“: Empfohlene bekommen einen Fördervertrag (wenn Platz), ohne Empfehlung bleibt der Beste bei hohem Bedarf, der Rest wird freigegeben.

**Saisonwechsel & Leistungstest → Combine** (`core/combine.ts`, `Player.combine`; seit Z-3 zusammen mit dem Tag der Leistungstests aufgedeckt: je Spieler Messwerte mit ▲/▼ zum Vorjahr neben der athletischen Auf-/Abwertung)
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
