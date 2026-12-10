# U23-Regel und Jugendökonomie (K-18 Stufe 1)

Stand 10.12.2026 · Konzept im Claude-Projekt `k18-konzept.md` (Entscheidungen 1a–6c) · Stellschrauben und Schalter `packages/core/src/config/k18.ts` · Entscheidungen des Baus und Messwerte `docs/k18-bauvermerke.md`.

Ziel: Junge deutsche Spieler machen einen Unterschied, gute sind rar, die Akademie lohnt sich. Stufe 2 (Förderlizenz, Ausbildungsentschädigung, Ausbau nach Ertrag) ist nicht gebaut.

## Regel auf dem Spielbericht

| Liga | Pflichtplätze | Zusatz |
|---|---|---|
| 1 | 3 deutsche U23-Feldspieler | einer der drei Plätze darf ein U24 sein |
| 2 | 3 deutsche U23-Feldspieler | davon mindestens 2 U21, kein U24 |
| 3 | keine | – |

- **Jahrgang:** Saison S/S+1 – U23 = Geburtsjahr ≥ S − 22, U21 = ≥ S − 20, U24 = genau S − 23. Der Status steht für die ganze Saison fest (`seasonAge`, `ageClass` in `core/u23.ts`).
- Es zählen nur **Feldspieler** mit **deutschem Pass** (Doppelpass zählt).
- Zählweise: 18 Feldspieler stehen auf dem Spielbericht; in Liga 1 sind höchstens 15 davon „Ältere“. Ein Pflichtplatz, den niemand besetzen kann, bleibt leer. Dann reicht es nicht für vier Sturmreihen – gespielt wird mit drei (15 Feldspieler erfüllen die Regel immer). **Gesperrt wird nie.**

## Eine Prüfung für alle Stellen

Ausländer- und U23/U21-Regel werden überall mit derselben Funktion geprüft (`checkDressed` / `checkPlan` in `core/u23.ts`; Regeln und Zusammenhang eines Vereins über `core/lineupRules.ts`):

| Stelle | Was passiert |
|---|---|
| `autoMatchplan` (Generator, `rebuild.ts`, Neuaufbau nach Transfer und Ausfällen, Saisonziel, Vorschau, Knopf „Automatisch“) | beste Aufstellung, dann **günstigster Tausch** mit der Bank, bis die Regel erfüllt ist (`repairYoung`) |
| `coverPlan` (Ausfall-Ersatz, „KI stellt auf“) | kein Ersatz über der Ausländergrenze; unter den übrigen zuerst, wer die Pflichtplätze füllt |
| Spieltag (`matchInputFor` → `youngRuleFor` → `applyYoungRule` in `core/shortage.ts`) | Reihenfolge unten; Rest: drei Reihen |
| `sanitizePlan` | Über-/Unterzahl nur mit Spielern, die Eiszeit haben (auch nach dem Wechsel auf drei Reihen) |
| Saisonziel, Vorschau, KI-Bewertung | Stärke der Aufstellung, die wirklich aufläuft (`ruleStrength` in `core/planStrength.ts`) |
| Oberfläche | Zähler, Kennzeichen, Hinweise – keine Sperre |

## Wer besetzt die Pflichtplätze? (Manager und KI gleich)

1. eigene junge Deutsche **mit Vertrag** (auch Fördervertrag) – echte Spieler gehen immer vor;
2. **Hochgezogene** aus der U20 (nur Manager; kostenlos, zählen dauerhaft – aber nicht unter der Lizenzschwelle);
3. **Platzhalter** aus der eigenen Akademie: nur für dieses Spiel, nie im Kader, ohne Statistik und Entwicklung; höchstens 3 und nur so viele, wie nach den Vertragsspielern offen sind.

Wer auffüllen kann, muss auffüllen. Leer bleibt ein Pflichtplatz nur, wenn wirklich niemand da ist. Leere Plätze werden als „Reihe ohne Eiszeit“ dargestellt (4. Reihe = Kopie der ersten, Anteil 0), wie bei Personalnot.

**Stärke der Platzhalter:** U20-Stärke der eigenen Akademie minus `K18.FILL_GAP` (KI: `academy.strength.u20`; Manager: Mittel der 15 besten Feldspieler der echten U20), ± `FILL_SPREAD` je Spiel (`fillStrength` in `core/youthStandard.ts`).

**Lizenzschwelle:** Auffüllen gibt es nur über der Schwelle – in Liga 1/2 der Mindeststandard (unten), in Liga 3 der bisherige Mindestbetrag der Jugendarbeit.

**Personalnot** (Verletzte, Gesperrte) bleibt wie bisher: Jeder Verein bekommt Platzhalter, jetzt in der Stärke seiner U20. Diese zählen nicht für die Pflicht. Bekannte Lücke: Vereine unter der Schwelle bekommen bei Verletzungen weiter Nachwuchshilfe.

## Kosten von drei Reihen

Die Engine rechnet Müdigkeit selbst. Das gewürfelte Spiel und alle Bewertungen mit `teamStrength` kennen sie nicht – dort wird je Sturmreihe ohne Eiszeit ein geeichter Abschlag abgezogen (`K18.LINE_COST`, `threeLinesCost`). Messung und Befund: `docs/k18-bauvermerke.md`, Abschnitt „Engine-Eichung“; Skript `scripts/k18-eichung.ts`.

## Mindeststandard der Akademie (Liga 1 und 2)

Feste Ausstattung je Liga als Lizenzauflage (`K18.STANDARD_TABLE`, Prüfung `standardItems`):

| Liga | Auflagen |
|---|---|
| 1 | Übungsleiter nach Bedarf · Nachwuchstrainer U20 und U17 (nur Manager-Vereine) · Leistungszentrum Stufe 1 · Gastfamilien |
| 2 | Übungsleiter nach Bedarf · Nachwuchstrainer U20 und U17 (nur Manager-Vereine) |

- Darunter: **kein Jahrgang**, **kein Auffüllen** der Pflichtplätze, Hochgezogene zählen nicht für die Pflicht, **Strafe** je Saison (`K18.STANDARD_PENALTY`, vorerst 0 – Höhe legt Matthias nach Stufe 1 fest; gebucht bei den Lizenzkosten).
- **Aufsteiger** haben eine Saison Frist (`academy.standardGrace`): So lange gilt die Schwelle der alten Liga. **Absteiger** bekommen sofort den niedrigeren Standard.
- **KI:** fällt beim Abbau und Stilllegen nicht unter den Standard (erst ab Eskalationsstufe 3) und rüstet Fehlendes nach (Übungsleiter und Gastfamilien sofort, Leistungszentrum über Bau oder Wiedereröffnen). Der Manager entscheidet selbst.
- **Startwelt:** Alle Akademien der Liga 1 und 2 erfüllen den Standard; der Manager startet mit den verlangten Nachwuchstrainern.

## Markt und Altersklassen

- **Saisonalter in Markt und Planung** (`marketAge` in `core/u23.ts`): Segment „jung“, Altersfaktoren der Gehaltstabelle, Potenzialaufschlag, Rolle „Talent“, Wünsche nach Alter (Laufzeit, Sicherheit), Abstiegsklausel und Abstieg verweigern, Abgang Vereinsloser, Auflösung in Sanierung und Notprogramm, Vorstandsnote „Entwicklung der Jungen“, Bedarf im Combine, Zeithorizont-Bewertung, Laufzeit, Eiszeit für Junge (E28). Alle Grenzen springen einmal im Jahr, am Saisonwechsel. Das Segment „jung“ ist einen Jahrgang schmaler (= U23 der Regel). **Entwicklung, Körper (Verletzung, Abbau, Karriereende) und Anzeige bleiben beim echten Alter.**
- **Weniger Angebot:** Vereinslose am Bodenwert verlassen die Welt ab `K18.LEAVE_AGE` (18, vorher 19). **Feste Regel:** Fällt Stärke oder Anteil Deutscher in Liga 3 spürbar, wird zuerst dieser Schalter zurückgenommen.
- **Erstverhandlungsrecht** (`firstTalkUntil` in `market/offers.ts`): Im letzten Vertragsjahr verhandelt bis `K18.FIRST_TALK_UNTIL` (31.12.) nur der Ausbildungsverein mit seinem Eigengewächs; andere bieten erst danach. Eine Regel, kein Bonus.
- Der Fördervertrag aus der eigenen Jugend (12.000 €, 3 Jahre) bleibt.

## Kaderplanung der KI

- **Zielbestand** (`market/youngPlan.ts`): 4 junge deutsche Feldspieler je Verein in Liga 1 und 2 (Liga 1: höchstens 1 U24; Liga 2: mindestens 3 U21), nach dem Jahrgang der geplanten Saison; Aufsteiger planen nach den Regeln der neuen Liga.
- **Pflichtwert:** kein fester Bonus, sondern der echte Unterschied in der Aufstellung – ein echter Spieler gegen die Alternative des Platzes (Platzhalter der eigenen Akademie bzw. drei Reihen mit Abschlag), gewichtet mit der Eiszeit der vierten Reihe; nur für Vertragsjahre, in denen der Spieler zählt (Altersklippe).
- **Übernahme nach Wert** (`aiKeepByValue` in `core/youth.ts`): Ein Talent des Jahrgangs bekommt den Fördervertrag, wenn sein Wert über die Laufzeit die Kosten trägt (statt fester Zahl 1–2); Grenzen Kadergröße und `K18.KEEP_MAX`; Potenzial unscharf. Liga 3 unverändert.

## Oberfläche

- **Reihen:** Zähler „Ausländer x von n · U23 x von 3 (· U21 x von 2)“, Kürzel U21/U23/U24 am Namen (⏳ = fällt nächste Saison raus, ↑ = hochgezogen), Hinweis bei fehlenden Pflichtplätzen, Knopf „Automatisch“ nach der gemeinsamen Prüfung.
- **Spieltag:** Hinweis, was der Co-Trainer tut (Tausch, Auffüllen, drei Reihen).
- **Kader und Markt:** Kürzel, Schnellfilter „Junge Deutsche“, Hinweis „Erstverhandlung“ bzw. Sperrgrund beim Angebot.
- **Nachwuchs › Akademie:** Karte „Mindeststandard der Liga“ mit Erfüllt/Fehlt, Frist, Wirkung und Stärke der Nachwuchsspieler, die auffüllen.
- Handbuch und Seiten-Touren ergänzt. Neue Meldungsarten gibt es nicht (Texte in den vorhandenen Arten).

## Schalter

`K18.ON` (alles) und je Baustein `RULE`, `STANDARD`, `FILL`, `THREE_LINES_COST`, `SEASON_AGE`, `LEAVE`, `FIRST_TALK`, `AI_PLAN` – im Code nur über `k18('…')`. Mit `ON = false` ist das Verhalten das der Version vor K-18 (`pnpm check:full --k18-aus` vergleicht mit `scripts/fingerprint-basis-vor-k18.txt`). Einzelschalter: `npx tsx scripts/k18-schalter.ts`. In der Simlab als Variante, z. B. `pnpm simlab '{"K18.LEAVE":false}'`.

## Messen

`pnpm simlab` schreibt die Kennzahlen der Stufe 1 in die Gruppe „K-18 Jugend“ (Regel bindet, Pflichtplätze nach Art, drei Reihen, Mindeststandard, Platzhalter, Eigengewächse, Übernahmen, Verbleib beim Ausbildungsverein, Stau nach Alter, Liga 3). Strategien: `nur-gehaelter` (unter dem Standard), `standard` (genau darauf), `plus-nachwuchs`, `kontrolle`.
