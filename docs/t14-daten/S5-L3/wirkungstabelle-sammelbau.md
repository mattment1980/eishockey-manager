# Sammelbau K-22 (27.12.2026): Wirkungstabelle vor dem Bau

Stand: am Code von `k22-ki` gelesen (Spielcode a9719838), nichts gebaut, nichts simuliert. Vergleich im Lauf: direkter Vorgänger S5-L3, gleiche Welten.

## Spielwirkung

| Paket | Wert oder Regel | Stelle | Folge im Spiel | Kennzahl (S5-L3, Liga 1 / 2 / 3) |
|---|---|---|---|---|
| A-116 | Liste der anzupassenden Kernrollen | `people/staff.ts` neu neben `droppableStaff`; gelesen von `finance/moneyPlan.ts`, `club/clubPlan.ts` (`mayDrop`, `drafts`), `extendStaffContracts` | Staff billiger, mehr Geld für Spieler, Ziel sinkt seltener | Notpläne 1,4 / 1,1 / 1,4; Abstürze Liga 3 (10); Gehaltsschere |
| A-116 | Qualität nach `plan.frame` | `staffQualityFor` (liest heute den alten `salaryBudget`) | Absteiger stellen passend zur neuen Liga ein | Staffkosten vom Umsatz; Staff bezahlt ÷ geplant (neu auch für Kernrollen) |
| A-116 | schwächerer Physio, Athletiktrainer, Arzt | `training/conditioning.ts`, `injuries.ts`, `rehab.ts` | mehr Müdigkeit und Verletzungen | Frische im roten Bereich 1,9 / 5,4 / 7,5 %; Verletzungen 20 / 24 / 25 |
| A-116 | schwächerer Chef-, Co- und Torwarttrainer | `training/development.ts`, `loadPlan.ts`, Trainerwirkung in der Engine | langsamere Entwicklung, schwächere Führung | Stärke-Drift −0,1 / 0,0 / −0,1 |
| A-116 | Nachbesetzung | `data/generator.ts ensureStaff` füllt nur Medizin und Zusatzrollen, nicht Chef-, Torwart-, Co-Trainer und Scout | ohne eigene Einstellung bliebe die Stelle leer | Prüfung: keine unbesetzte Kernrolle |
| A-115 | Ausgleich des Minus durch den Mäzen | neu in der Planung am 1. August; Buchung `subsidy` | weniger tiefe Schulden, keine Zinsen und keine Tilgung auf den ausgeglichenen Teil (rund 2 % vom Umsatz mehr Spielraum) | tiefe Saisons der Mäzen-Vereine (45); Konto im Minus 12 / 16 / 18 % |
| A-115 | Stimmung −3 bis −12 | `lead/backers.ts` → `patronGrant`, `patronLimits`; `team/calm.ts` (Ruhe); `flow/eventWeek.ts` (Mäzen-Abend); `lead/stress.ts` (Stimmung unter 40: höhere Rücklage) | kleinerer Höchstbetrag, weniger Ruhe, mehr Ausstiege | Ausstiege 1,5 je Welt und 10 Saisons; Ruhe; Kontountergrenze |
| A-115 | keine Doppelzahlung | `planClub` läuft im Oktober, nach der Saison, am 1. und Mitte August | Zahlung und Stimmungsabzug nur einmal am 1. August, die übrigen Läufe rechnen nur vor | Test mit Sollwert von Hand |
| B-51 | `planned = Infinity` bei Konto < 0 | `finance/forecast.ts expectedIncome` → `expectedFrameNext`, `nextSeasonOutlook`, `restructureTargetPlanned`, `beginSeasonFinances` | Vorverträge und Sanierungsprüfung rechnen mit echtem Geld, Sanierungsfälle werden möglich | Sanierungsfälle (0); Vereine über 105 % 1,3 / 5,2 / 7,1 % |
| A-117 | Geldplan folgt dem Ziel auch nach oben | `club/clubPlan.ts plansToGoal` → `applyFrame` (Rahmen, `incomePlan`, `planEnd`) | mehr Einjahresgeld im Herbst; in einer Sparstufe nur bis zur Mindestbesetzung | Sponsorenboni 0,88 / 0,85 / 0,83; Vereine über 105 %; Konto im Minus |

## Nur Messung
A-114, A-118, A-119, A-120: ändern nur `data/lab/`. Neu berechnet auf den vorhandenen Läufen, soweit die Daten reichen; der Fingerabdruck des Spiels bleibt dabei gleich.

## Wechselwirkungen
- A-116 und A-117 geben beide mehr Geld für Spieler frei: Gehälter in Liga 3 können steigen → Ø Gehalt je Stärke, Vereine über 105 %.
- A-116 entlastet die Vereine, die sonst tief ins Minus rutschen; A-115 greift dann seltener, also auch weniger Ausstiege.
- B-51 senkt die erwarteten Einnahmen, A-115 bringt einen Teil davon wirklich.
- Ein Verein, der im Minus steht, streicht Zusatzstellen im Sommer weiterhin (`aiMoneyTight`), auch wenn der Mäzen am 1. August ausgleicht.

## Nicht geprüft
- Wirkung schwächerer Trainer auf einzelne Spiele: nur über Stärke und Tabelle, kein eigener Vergleich.
- Verein des Managers mit Mäzen: im Labor spielt kein Mensch; Prüfung durch Tests und im Browser.
- Einzelwirkung der vier Pakete: ein gemeinsamer Lauf trennt sie nicht.

## Offen (Matthias)
Auszahlung des Ausgleichs auf einmal am 1. August oder in zwölf Monatsraten wie der Zuschuss (`flow/economy.ts`, `grant / 12`).
