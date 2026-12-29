# KI-Vereinsführung (P-09, Konzept K-14)

Stand: 09.12.2026 · Konzept im Claude-Projekt `k14-konzept.md` (E1–E50) · Bauentscheidungen `docs/p09-bauvermerke.md` · Code `packages/core/src/lead/`

Die KI eines Vereins besteht aus drei Ebenen. Die **Vereinsführung** entscheidet über Geld (Rahmen, Polster, Investitionen, Leitlinien, Anträge), die **Kaderplanung** über Personen (wer, zu welchen Bedingungen), der **Trainer** über Aufstellung und Eiszeit. Sportlicher Erfolg ist das Ziel, Wirtschaft das Mittel. Die Regeln gelten für KI und Manager gleich; beim Manager ist der Korridor des Vorstands Maßstab, keine Sperre.

## Schalter (E23) – entfernt

Die Schalter alt/neu je Baustein (`config/p09.ts`, B0–B7, F1–F8) und der alte Code sind seit T-08 (10.12.2026) entfernt; Rücksprung auf die alten Regeln nur über `baseline/k13`. Bauten ohne neue Plätze (F7) und Startkader neuer Vereine (F8): `docs/t08-vermerke.md`.

## Charakter (E2, E46) – `lead/character.ts`

Je Vereinstyp Geduld (Amortisation höchstens 2 / 4 / 6 / 8 Jahre) und Risikofreude (Boden des schlechten Falls 0 € / halbe / ganze Kreditlinie), dazu eine feste Eigenart je Verein (±1 Jahr, ±¼ Linie). Konzern geduldig und vorsichtig, Mäzen ungeduldig und risikofreudig, Tradition mittel, Ausbildung sehr geduldig und vorsichtig, Aufsteiger mittel und vorsichtig. Das Vertrauen verschiebt die Haltung zur Sommerplanung (niedrig: ungeduldiger, risikofreudiger), ab Eskalationsstufe 1 nie Richtung mehr Ausgaben.

## Stresstest und Korridor (E7, E24, E32, E41, E48) – `lead/stress.ts`, `economy.ts planLead`

- Schlechter Fall der Saison: Zuschauer −12 % auf Spieltagserlöse ohne Dauerkarten, keine Playoffs, Prämien +2 % der Spielergehälter, freie Sponsorenflächen zur Hälfte; beim Mäzen abzüglich des halben erbittbaren Betrags.
- Strukturrisiken (Obergrenze): Abstieg bei Saisonziel Klassenerhalt, auslaufende Sponsoren abzüglich vorsichtigen Ersatzes, Mäzen-Ausstieg bei schlechter Stimmung.
- Korridor des Kontostands zum Saisonende: Untergrenze = max(0, Boden + schlechter Fall), Obergrenze = Untergrenze + Strukturrisiken (Ziel-Polster).
- Rahmen aus sicheren Einnahmen (Vertragliches, Hauptrunde, ab Ziel Viertelfinale zwei Playoff-Heimspiele ohne Dauerkartenplätze), Tilgung nach einem Minusjahr (Tilgungspfad, 34 % je Saison), unter der Untergrenze Aufbau 34 % der Lücke, über der Obergrenze Einmalgeld (⅓ des Überschusses je Saison). Neue Vereine starten mit einem Polster in Höhe ihrer Untergrenze. Einmalgeld (⅓ des Geldes über der Obergrenze) darf seit O-30 (11.12.2026) auch Mehrjahresverträge der nächsten Saison tragen; die Catering-Planung lernt aus der Vorsaison wie die Ticketplanung.

## Eskalation (E10, E11, E41) – `lead/escalation.ts`

Monatlich aus der Hochrechnung, Abstand 2 % des Umsatzes; nach Ausscheiden oder verpassten Playoffs rechnet die Hochrechnung keine weiteren Heimspiele nach der Hauptrunde (B-13, `postseason.ts`). Stufe 1 (Hochrechnung unter der Untergrenze, oder schon der Saisonplan erreicht die Untergrenze nicht – „Aufbaujahr“ mit Polsteraufbau in Raten oder Tilgung; B-13, ändert E41): keine Investitionen, keine Anträge, Mindestbesetzung. Stufe 2 (schlechter Fall des Saisonrests unter dem Boden): Geldgeber, Gehaltsverzicht, Notprogramm; nervöse Vorstände legen Anlagen still; eine Krise kostet einmal 5 Vertrauen statt der monatlichen Abzüge und gibt sie zurück, wenn der Verein wieder in keiner Stufe ist; Pendeln zwischen Stufe 1 und 2 zählt nicht (A-152). Stufe 3 (Hochrechnung unter der Kreditlinie und Konto im Minus): Notausgang – Verträge auflösen, verhandelt (50 % Abfindung) oder erzwungen (80 %), mit Verlust an Glaubwürdigkeit; der Manager hat dieselbe Eingabe (`emergencyRelease`). Stufe 4: Sommer-Sanierung. Der Nachwuchsjahrgang fällt erst ab Stufe 3 aus. Routine-Auflösungen (Notbremse, Tausch, Abgeben über dem Rahmen) gibt es nicht mehr.

## Saisonziel (E35, E42) – `lead/goal.ts`

Vorläufig zur Sommerplanung (nur Rahmen), endgültig mit dem Ende des Monats des Deadline Day (31.08.). Rang aus der bestmöglichen Aufstellung, geschätzt vom Cheftrainer: Rang 1–2 Meisterschaft, 3–5 Halbfinale, 6–8 Viertelfinale, 9–11 Pre-Playoffs, dahinter Klassenerhalt (`PLAN.GOAL_RANKS`, E4.21). Beim Manager: endgültiges Ziel plus Verschiebung aus der Vorstandssitzung.

## Kaderplanung (E1, E12–E14, E28, E29) – `lead/squad.ts`, `market/ai.ts`

Vier Leitlinien mit drei Stufen (Zeithorizont, Zahlungsbereitschaft, Absicherung, Kaderbreite), gesetzt zur Sommer-, Herbst- und Winterprüfung, je Planungspunkt höchstens eine Stufe höher. Harter Rahmen ohne Überbieten; Bietfaktor 0 / +10 / +20 % über Markt; Laufzeit und Klauseln nach Zeithorizont und Absicherung; Einzelvertrag höchstens 15 / 12 / 10 % des Rahmens. Vorplanung ab einem gezogenen Termin, gebunden wird höchstens der erwartete Rahmen der nächsten Saison. Anträge in der Saison (sportliche Chance, langer Ausfall eines Stammspielers) nur ohne Eskalation, nur bis Saisonende und nur bis zur Untergrenze. Eiszeit für Junge nach dem Zeithorizont.

## Vertrauen, Anspruch, Aufträge (E4–E6, E31–E37, E44) – `lead/trust.ts`, `board.ts`

Finanznote gegen den erwarteten Fall der Planung (mit Anträgen): einhalten ist das Beste. Planungsnote: Planung mehr als 3 Plätze der Pyramide unter dem Anspruch kostet 2 / 4 / 6 Vertrauen je Jahr in Folge (Ruhe bei Aufsteigern und Sanierung); der Anspruch passt sich in etwa zehn Jahren an. Unter Vertrauen 45 stellt der Vorstand einen Auftrag (sportlich bzw. lagebezogen), erfüllt +12, verfehlt −6, nur mit Mindestleistung, ein Abstieg erfüllt nie. Zurücksetzer nach 12 Monaten unter 30 nur bei KI-Vereinen ohne Geldgeber. Paket „Angriff“ nur mit Konto über der Obergrenze, ohne Zuschuss.

## Wissen (E13, E15–E17) – `lead/knowledge.ts`, `lead/value.ts`

Je Schätzung eine Rolle (Scouts/Sportdirektor, Geschäftsführer, Nachwuchstrainer, Cheftrainer), Fehler ohne Schlagseite, Streuung nach Können. Kandidaten nach Wert über den Zeithorizont je Euro, ohne Pauschalbonus für eigene Spieler. Abstiegsklausel nach Alter.

## Investitionen (E8, E18–E21, E26, E27, E47) – `lead/invest.ts`, `venue/ai.ts`, `club/academyAi.ts`

Betriebsstufen nach Art: Ertrag nach Amortisation (geschätzter Mehrertrag gegen Mehrkosten), Versicherung nach Risikofreude, Sport mit Einmalgeld höher; je Bereich und Saison höchstens eine Stufe hoch. Halle nach Amortisation gegen die Geduld, Akademie nach Geduld. Preishaltung nach Charakter, Ticketpreise einmal je Saison. Stilllegen von Anlagen mit kleinem Erhalt, Wiedereröffnen mit Gebühr und Wartezeit.

## Oberfläche Wissen und Manager (Baustein 7, E17, E49) – `lead/view.ts`, `lead/log.ts`

Unscharf ist nur, was niemand wissen kann; der Manager sieht es so, wie es seine Leute schätzen: Gehaltsvorstellung fremder Spieler als Spanne (Scouts, Sportdirektor; eigene genau), Markttrend in Worten (Sportdirektor), Ergebnis der Saisonkalkulation als Spanne (Zuschauer nach Geschäftsführer, Playoffs), nächste Betriebsstufe je Ertragsbereich als Spanne (Geschäftsführer). Krisenschritte des Managers ab Stufe 2: Gehaltsverzicht (`crisisWaiver`), Notprogramm (`savingsProgram`). Ereignisse der Vereinsführung erscheinen im Vereinsleben und im Feed (`lead.<art>`).

## Ruhe im Verein (P-12 b7) – `lead/teamFund.ts`, `flow/eventWeek.ts`, `flow/psychologist.ts`

Zwei Währungen: Die Vereinsführung entscheidet über Geld, der Trainer über Stärke heute gegen morgen. Bei schlechter Ruhe fragt die KI ihren Psychologen und bucht seinen Rat (Rat mit Variante und Spieler); ohne Psychologen Pressekonferenz in der Führungskrise, Mäzen-Abend bei verstimmtem Mäzen, sonst die einfachen Regeln. Bezahlte Maßnahmen nur aus dem Topf der Vereinsführung (Anteil am Umsatz nach Vereinstyp, nur ohne Eskalation); reicht er nicht, kostenlose Mittel. Die Aufstellung berücksichtigt Moralfolgen noch nicht (I-53). Ohne Psychologen rät schwächer und später der Co-Trainer; Psychologen gibt es auf dem Staffmarkt und bei einem Teil der KI-Vereine nach Liga. **Trainerwechsel** (`club/coachChange.ts`): der Vorstand entlässt in der echten Krise (Vertrauen unter seiner Geduld, Niederlagenserie, Unruhe oder deutlich hinter dem Ziel), nur mit Nachfolger derselben Klasse vom Markt und frühestens 20 Wochen nach dem letzten Wechsel. **Unruhestifter** (mindestens 3 sichtbare Feindschaften, Bindung unter 40): keine Verlängerung, Freigabe auf Wunsch, in der kaputten Kabine Auflösung „in beiderseitigem Einvernehmen“, wenn das Geld es trägt.

## Feinschliff (F1–F6, Bauvermerke 25–29)

F1 Absteiger in der Notlage lösen zum Saisonbeginn nur erzwungen auf (80 % Abfindung, Glaubwürdigkeit −0,12). F2 In der Startwelt geben die 7 schwächsten Vereine jeder Liga ihren 10 teuersten Spielern eine Abstiegsklausel. F3 Sponsorenboni nach Saisonziel geplant, der Anteil über „Pre-Playoffs“ zählt nicht zum Rahmen. F4 Mit Einmalgeld verlängert die KI eigene Spieler zur höchsten Zahlungsbereitschaft; Neuzugänge werden im Sommer nicht gleich wieder abgegeben. F5 Final- und Meisterprämie: Spieler werten sie mit Erfolgschance × 0,6, die KI tauscht mit Einmalgeld ab Ziel Halbfinale 10 % des Gehalts gegen eine Prämie gleichen Werts (erwartete Kosten höher – nimmt Einmalgeld aus dem Spiel). F6 Tausch im Sommer kostet 80 % Abfindung und etwas Glaubwürdigkeit.
