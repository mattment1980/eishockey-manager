# T-14 Schicht 6, Schritt 1 – Code-Analyse der Wirtschaft

> **Berichtigt am 28.12.2026, abends:** Die erste Fassung nannte alte Ziele. Seit A-140 gelten Verlust 40–57 %, Auslastung 86–95 / 78–90 / 70–83 %, Einnahmen Top 4 gegen Bottom 4 höchstens 2,5 und Absteiger in Stufe 2+ höchstens 25 %. **Verluste und Auslastung sind damit in allen Ligen grün.** Dazu Zahlen aus dem Entscheidungsprotokoll von S5-L8 (4.5) und O-48 berichtigt.

Stand 28.12.2026, Code `main` (`6ca47acc`). **Nur gelesen, nichts gerechnet:** keine Simulation, kein Test, kein Code geändert. Messwerte stammen aus dem Abschlusslauf der Schicht 5 (`S5-L8/ziele.csv`, Ziele aus `basen/schicht5.csv`), Überschläge sind als solche gekennzeichnet.

- **Je Stellschraube:** `wirtschaft-stellschrauben.csv` (821 Zeilen: Datei, Objekt, Schlüssel, Status, Lesestellen, Hinweis). Lesestellen über den TypeScript-Compiler gesucht, ohne `config/`, Labor und Tests. „neu“ und „Wert geändert“ aus dem Vergleich mit `release/v1.58` (Stand vor K-22), enthält also auch Schicht 5.
- **Grenze des Verzeichnisses:** Es zeigt, *ob* ein Wert gelesen wird. Ob die Lesestelle im Spiel erreicht wird, ist von Hand geprüft – für die KI-Entscheidungen, nicht für jede der 675 Zeilen mit „wirkt“.

> **Rohdaten ausgewertet (28.12.2026, `S5-L8/auswertung-schicht6.md`):** Punkt 2 unten trifft so nicht zu – nur 21 % der Stufe-1-Monate in Liga 3 sind planmäßiger Aufbau. Der Fehler in `planEnd` beträgt rund 1 % vom Umsatz, nicht 2–3 %. Die Pauschale (0,8 %) reicht mit Ereignissen und Medizin nur in Liga 1.

## 0 Das Wichtigste

1. **Rund die Hälfte der Vereine macht Verlust, weil der Plan das so vorsieht.** Er zielt auf Ergebnis 0. Wer über der Obergrenze liegt, gibt geplant ein Drittel davon aus. Das ist Bauart, kein Fehler. Ob es so bleiben soll, ist eine Frage der Designziele (Schritt 3).
2. **Sparstufe 1 ist in Liga 3 weitgehend das normale Aufbaujahr.** Wer die Saison spürbar unter seiner Untergrenze beginnt, landet in Stufe 1 und bleibt meist die ganze Saison darin.
3. **Vereine mit Ziel Klassenerhalt oder in einer Sparstufe bauen aus dem Überschuss nie eine Tribüne**, auch bei 96–99 % Auslastung. Das trifft im Mai rund 54 % aller Vereine, am stärksten Aufsteiger in Liga 1 (O-123, O-126).
4. **Volle Hallen lösen kaum höhere Preise aus.** Zwischen 70 und 100 % erwarteter Nachfrage ändert die KI den Preis nicht. Mit den neuen Zielen ist die Auslastung trotzdem im Band.
5. **Eine Stelle ändert das Konto ohne Buchung:** das Startpolster der Neulinge. Die Dauerprüfung kann es nicht sehen.
6. **59 von 821 Stellschrauben bewirken nichts** (12 davon sind reine Beschreibung). Darunter `CALC.PLAYOFF_REACH`, das Frage 10 im Testkonzept noch einstellen wollte: Die Frage entfällt.

## 1 Stellschrauben

| Status | Zahl | Bedeutung |
|---|---|---|
| wirkt | 675 | gelesen, Weg im Spiel erreichbar |
| neu | 78 | seit `release/v1.58`; 5 davon nur benannt, Wert vorher fest in der Logik |
| eingeschränkt seit K-22 | 6 | wirkt nur noch auf einem Teil des alten Wegs |
| wirkt nur beim Manager | 3 | Annahmen der Kalkulation |
| wirkungslos seit K-22 | 22 | Zweig wird nicht mehr erreicht |
| wirkungslos, schon vor K-22 | 14 | Zweig war vorher schon tot |
| kein Leser | 23 | steht nur in `config/` |

### 1a Ohne Wirkung

| Stellschrauben | Warum | Was stattdessen gilt |
|---|---|---|
| `CALC.PLAYOFFS`, `PLAYOFF_GAME`, `PLAYOFF_REACH`, `PLAYDOWNS`, `BUDGET_PLAN.PLAYOFF_CAUTION` | nur ohne `K22.INCOME` (`forecast.ts:161`) | Chance je Runde beim Saisonziel (`postseason.ts`, `FINE.*_CHANCE`) |
| `CALC.SPONSOR_EXTRA`, `SPONSOR_EXTRA_BY_GOAL` | wie oben (`forecast.ts:113`) | Bonus × Chance, `CALC.SPONSOR_ACTIONS` |
| `MARKET_VALUE.SUCCESS` | `marketValue.ts:63` | `GOAL_STEP`, `GOAL_MAX` |
| `BUDGET_PLAN.TARGET`, `RESERVE_FROM`, `RESERVE_TARGET` | nur ohne Vereinsführung; schon vor K-22 | Korridor `lower`/`upper`, `BUILD_RATE`, `ONE_OFF_YEARS` |
| `SURPLUS_SPEND.*` (Winter-Aufstockung) | `MONTHS` leer; schon vor K-22 | Töpfe `SURPLUS_SHARE` |
| `AI_MONEY.CUT_FROM`, `CUT_MAX` | `aiCostCuts` gibt sofort zurück; schon vor K-22 | Sparstufe 3, `aiEmergency` |
| `AI_MONEY.RESCUE_FROM` | nur ohne Vereinsführung; schon vor K-22 | Sparstufe 2 |
| `AI_MONEY.UPGRADES_MAX`, `UPGRADE_STEP`, `UPGRADE_FROM_ROOM`, `SWAP_FROM_ROOM`, `MAX_CONTRACT_SHARE` | `transition.ts:398`, `marketAi.ts:200` | Platzplan `SLOT_PLAN` |
| `SQUAD.PAY_FACTOR`, `PRE_SHARE`, `SLOT_RESERVE`, `DEPTH_EXTRA`, `LEAD_DATES.PRE_DAYS` | alter Marktweg | Platzplan. Frage 8 (O-89) nennt `SLOT_RESERVE` als Ursache: **scheidet aus** |
| `DEBT.CUT_PER_DEBT`, `CUT_MIN`, `CUT_MAX` | Rückfall für Tests; schon vor K-22 | `restructureTargetPlanned` |
| `AI_VENUE.APPETITE` | nur ohne Vereinsführung; schon vor K-22 | Geduld ÷ 8 (**feste Zahl in `venueAi.ts:54`**) |
| `ACADEMY.AI_UP`, `AI_DOWN`, `AI_SURPLUS_FROM`, `AI_SURPLUS_PER` | nur ohne Finanzplan (`academyAi.ts:60–89`) | Nachwuchs-Topf, `AI_SURPLUS_MAX`, `AI_CUT_FROM` |
| `OFFICE_COST`, `MARKETING.SHOP`, `SHOPS.CITY_SIZE/CITY_REV/CITY_FANBASE/ONLINE_FIXED/ONLINE_REV` | kein Leser | `DEGRESSIVE.*` |
| `ST.AI_STRATEGY`, `DEMAND.PLAYOFF_ROUND`, `STAGE_KIND` | kein Leser | `aiPriceStrategy`, `DEMAND.PLAYOFF_STAGE`; `STAGE_KIND` ist nur Beschreibung |

**Ohne Stellschraube, aber tot:** der Zuschuss des Vorstands (`boardMeeting.ts:77`, hinter `return`), die zweite Schleife in `aiVenueSummer`, `aiGroundsSummer`. `lead.oneOff` greift nur noch ohne Finanzplan und bei der Ersatzsuche in der Saison; das Geld über der Obergrenze läuft über `money.withdrawal`.

### 1b Neu und wirtschaftlich wirksam (bisher nur gemessen, nicht eingestellt)

| Stellschraube | Wirkung |
|---|---|
| `SURPLUS_SHARE` | Aufteilung des Überschusses auf Kader / Halle und Geschäftsstelle / Nachwuchs je Lage |
| `MARKET_VALUE.SPREAD` 1 → 0,5 | Sponsorenabstand großer und kleiner Städte halbiert |
| `MARKET_VALUE.GOAL_STEP`, `GOAL_MAX` | Sponsorengeld nach Zielerreichung, höchstens ±18 % |
| `CALC.SPONSOR_ACTIONS`, `…_SEASONS`, `IN_SEASON_SEASONS` | geplante Aktionen und Rücklage für Anträge und Kurz-Lager |
| `PRICE_SEASON.RAISE_FROM` 0,95 → 1 | Preis steigt erst, wenn mehr Karten verkauft werden könnten, als Plätze da sind |
| `ST.PLAN_SPORT_SHARE` | sportliche Erwartung in der Zuschauerprognose |
| `GOAL_WEIGHTS`, `FINE.TOP6_CHANCE` | Saisonziel und damit geplante Playoffs, Boni und Lage |
| `DYNASTY.*` | Lage „Dynastie“: alles in den Kader |
| `ACADEMY.AI_CUT_FROM`, `OPERATOR.LOGE_SHARE`, `BACKER.STEP` | Sparschwelle Nachwuchs, Logenanteil, Schrittweite Mäzen |

Alt, aber jetzt tragend: `LEAD.BUILD_RATE` und `DEBT.CARRY_SHARE` (je 34 %), `LEAD.ONE_OFF_YEARS` (3), alle Werte des Stresstests (`LEAD.ATT_DOWN` … `SPONSOR_REPLACE_BAD`).

### 1c Erster Befund im Testkonzept – geprüft

| Aussage | Ergebnis |
|---|---|
| Einmalgeld, `MARKET_VALUE.SUCCESS`, alte Baulogik entfallen | **bestätigt** |
| Winter-Aufstockung entfällt mit K-22 | **berichtigt:** war schon vorher ausgeschaltet |
| Alte Baulogik entfällt ganz | **ergänzt:** Die Wunschliste (`aiVenueWishes`) und `fundingFor` arbeiten weiter; nur wer bezahlt, ist neu. `AI_VENUE.SPARE` und `RESERVE` wirken weiter auf das Gelände (P-23) |
| Zuschauer und Preise unverändert | **berichtigt:** `RAISE_FROM` 0,95 → 1, und die Entscheidung hängt an der Prognose statt an der Vorsaison |
| Kosten, Lizenz, Eskalation, Sanierung unverändert | **bestätigt**, der Korridor dahinter wird aber jetzt voll verplant |

## 2 Geldfluss

**Regel:** Das Konto ändert sich nur über `book()` (`base/ledger.ts:124`). Alle Zuweisungen auf `balance` durchgesehen, zwei Ausnahmen:

| Stelle | Was | Gebucht? | Sieht die Dauerprüfung es? |
|---|---|---|---|
| `generator.ts:187` | Startkonto der neuen Welt, 8–22 % vom Etat | nein | nicht nötig, einmalig |
| **`flow/economy.ts:138`** | **Neuling in Liga 3: Konto wird auf die Untergrenze angehoben** | **nein** | **nein** |

**Lücken der Dauerprüfung** (`moneyOf`, `probe.ts:102`):
- Sie vergleicht erst ab der zweiten Bilanz (`i > 0`). Das erste Jahr eines Neulings fällt heraus, also genau das Startpolster.
- Vereine ohne Abschlussbilanz (Regionalliga, Insolvenz) verschwinden mit Konto, Schulden und Kreditraten. In S5-L8 betraf das 94 Vereinssaisons. „Geld ohne Buchung: keines“ gilt nur für den überwachten Teil.

**Woher das Geld kommt, wohin es geht:**

| | Posten |
|---|---|
| Quellen von außen | Zuschauer, Catering, Fanshop, Sponsoren, Medien, Vermietung und Logen, Mäzen, Konzern, Spenden |
| Senken nach außen | Gehälter und Sozialabgaben, Betrieb, Halle, Zinsen, Strafen, Lizenz, Bau, Unterhalt Gelände |
| Umverteilung zwischen Vereinen | Nachwuchsförderung, Ausbildungsentschädigung, Abwerbung, halbes Gehalt bei Förderlizenz |
| Von Dritten bezahlt | Bauanteil der Stadt; Bauten des Betreibers (der Verein zahlt höhere Miete); Bausumme bei Kredit (gebucht werden nur die Raten) |

**Nicht oder nur pauschal geplant:** Zinsen (8 % auf das Minus), Strafen und Abfindungen (gemeinsam 0,8 % vom Umsatz über `EVT.PLAN_SHARE`). Gemessen 0,27 / 0,37 / 0,24 % Strafen und Abfindungen (L1 / L2 / L3), dafür reicht die Pauschale. Für Schuldner fehlen die Zinsen.

**`planEnd` ist etwas zu hoch angesetzt** (am Code hergeleitet). Der erwartete Kontostand zieht Punkt- und Playoff-Prämien der Spieler nicht ab und enthält die Saisonrücklage noch als vorhandenes Geld. Einsetzen der Formeln (`economy.ts:91`, `clubPlan.ts:235`, `moneyPlan.ts:94`) ergibt:

> `planEnd` ≈ Konto + Aufbau + Tilgung − Entnahme + Saisonrücklage + Punkt- und Playoff-Prämien

Überschlägig höchstens 2–3 % vom Umsatz (Rücklage 0,7–0,9 %, alle Prämien 1,0–1,6 %). Es lesen ihn: Finanznote des Vorstands, Zusage der Mannschaftsprämie, Kurz-Lager, Trennung von Störenfrieden, Aufbaujahr. Das Labor zieht die Rücklage ab, die Prämien nicht.

## 3 Wirkungstabelle

„–“ = keine Kennzahl; diese Zeilen sind Pflichtpunkte für die Abdeckungsliste.

| Wert | Stelle | Folge im Spiel | Kennzahl heute |
|---|---|---|---|
| **Plan und Korridor** | | | |
| `LEAD.BUILD_RATE` | `moneyPlan.ts:89`, `economy.ts:79` | Tempo, mit dem ein Konto zwischen 0 und Untergrenze wächst; unter 0 wirkt es nicht | Überschuss, unter Untergrenze |
| `DEBT.CARRY_SHARE`, `CARRY_MAX` | `forecast.ts:206` | Tilgung eines Minus | Konto im Minus; Saisons in Folge |
| `LEAD.ONE_OFF_YEARS` | `moneyPlan.ts:90` | Abbau über der Obergrenze = geplanter Verlust | Konto der vier Reichsten; geplanter Verlust – |
| `LEAD.RISK_FLOOR`, `ATT_DOWN`, `PLAYOFFS_LOST`, `BONUS_EXTRA`, `FREE_SLOTS_DOWN` | `stress.ts:58–65` | Höhe der Untergrenze | – (Untergrenze in % vom Umsatz je Liga und Typ) |
| `RELEGATION_SHARE`, `SPONSOR_REPLACE_BAD` | `stress.ts:50` | Abstand zur Obergrenze | – |
| `DEBT.CREDIT_LINE` | `stress.ts:35`, `forecast.ts:42` | Boden, Stufe 3, Transfersperre | Transfersperren |
| `EVT.PLAN_SHARE` | `forecast.ts:270`, `budget.ts:143` | Pauschale für Strafen und Unvorhergesehenes | Strafen, Abfindungen (Info) |
| **Sparstufen** | | | |
| `LEAD.HYSTERESIS` | `leadEscalation.ts:52, 66`, `economy.ts:331` | Abstand beim Ausstieg, Toleranz im Aufbaujahr | Monate in Stufe 1 und 2; Wechsel 1↔2 – |
| `TRUST_ENTER_STAGE2`, `DEBT.TRUST_*` | `leadEscalation.ts:165`, `economy.ts:335` | Vertrauen, damit Trainerwechsel | Krisenkennzahlen Schicht 3 |
| `DEBT.INTEREST_YEAR` | `economy.ts:334` | Kosten der Schulden, nicht im Plan | – |
| **Überschuss** | | | |
| `SURPLUS_SHARE` | `surplus.ts:89, 123` | was in Kader, Halle, Nachwuchs geht | – (Töpfe je Lage; Rest `inv.rest`) |
| `AI_VENUE.SOLDOUT_SHARE`, `QUEUE_SHARE`, `ROOM_CAP` | `venueAi.ts:55, 89, 96` | was sich die KI wünscht | Ausbau der Hallen – |
| `AI_VENUE.LOAN_SHARE`, `RESERVE`, `VENUE.LOAN_MAX_*` | `venueAi.ts:37`, `build.ts:183` | bar, Kredit oder gar nicht | – |
| **Zuschauer und Preise** | | | |
| `PRICE_SEASON.*` | `stadiumPricing.ts:25` | Preis ±5 % je Saison, gedeckelt je Haltung | Auslastung; Preis gegen üblichen Preis – |
| `DEMAND.LEVEL`, `CATCHMENT.POTENTIAL`, `START_FILL` | `catchment.ts` | Grundnachfrage | Auslastung |
| `FAN_POTENTIAL.*`, `FANS.*` | `planning.ts:150 ff.` | Fanbasis zieht zum Grundniveau, damit gleichen sich Hallen über die Jahre an | Entwicklung der Fanbasis – |
| **Sponsoren, Mäzen** | | | |
| `MARKET_VALUE.LEAGUE_BASE`, `SPREAD`, `GOAL_*` | `marketValue.ts` | Marktwert, Abstand reich zu arm | Einnahmen Top 4 zu Bottom 4 |
| `PROMOTION.PHASE` | `promotion.ts:15` | Aufsteiger: 35 / 70 % des Sprungs | Umsatz des Aufsteigers – |
| `BACKER.*` | `backers.ts` | Zuschuss, Ausgleich, Ausstieg | Mäzen-Zeilen |
| `SPON.STARTUP_BANKRUPT`, `QUIT_BELOW` | `season.ts:93, 97` | Ausfall in der Saison | – |
| **Kosten** | | | |
| `E.ARENA_*`, `COSTS.*`, `DEGRESSIVE.*` | `finance/costs.ts`, `business/costs.ts` | feste Kosten, bei kleinen Vereinen hoher Anteil | Kosten je Posten (Geldfluss, ohne Ziel) |
| `VENUE.*_COST`, `MOTHBALL`, `UPKEEP_SHARE` | `venue/money.ts` | Unterhalt; nach Abstieg Last der alten Liga | – |
| `ROOMS.LICENCE_FINE`, `SECURITY.FINE*`, `ADMIN.MISHAP_FINE` | `economy.ts`, `incidents.ts` | Strafen | Strafen (Info) |
| **P-23** | | | |
| `GROUNDS.POINT_PRICE`, `STATUE_*`, `UPKEEP_SHARE` | `grounds/prices.ts`, `money.ts` | Bausumme und Unterhalt | `p23.md` (nie über viele Saisons, O-63) |
| `GROUNDS.CLAIM_*`, `TRUST_*` | `lead/prestige.ts` | Erwartung, Vertrauensabzug | wie oben |
| **Ausnahmen und Auf-/Abstieg** | | | |
| `LICENCE.MIN_BALANCE`, `MAX_OVERRUN` | `licence.ts:37` | wer aufsteigen darf | verweigerte Lizenzen – |
| `AI_MONEY.SHED_MAX`, `LEAD.RELEASE_FEE_*` | `transition.ts:545`, `leadEscalation.ts` | Notauflösung nach Abstieg, Abfindung | Abfindungen (Info); Sommer-Trainerwechsel getrennt – (O-95) |

## 4 Erste Erklärungen für die offenen Punkte

**Sicherheit:** *Code* = folgt aus den Regeln. *Vermutung* = braucht die Rohdaten aus S5-L8 (Schritt 5).

### 4.1 Verluste: 55 / 54 / 55 % der Vereine
- *Code:* Alle erwarteten Einnahmen werden verplant. Überschuss plant nur, wer unter der Untergrenze liegt oder Schulden hat. Dazu streuen Tabelle, Playoffs und Zuschauer um den Plan: Die eine Hälfte landet darüber, die andere darunter.
- *Code:* Wer über der Obergrenze liegt, plant sogar einen Verlust.
- *Folge:* Mit dem neuen Ziel (40–57 %) ist das in Ordnung. Deutlich weniger Verluste gingen nur, wenn der Plan absichtlich etwas übrig lässt. Das widerspräche L61 (kein Sparziel).

### 4.2 Liga 3 startet im Minus (O-122, O-67)
- *Code:* Stufe 1 gilt, sobald das erwartete Konto unter der Untergrenze endet, beim Einstieg **ohne Toleranz**. Aufgebaut werden aber nur 34 % der Lücke. Wer deutlich darunter beginnt, kann sie in einer Saison nicht schließen.
- **Beispiel:** Verein mit 2,0 Mio. € Umsatz, Untergrenze 160 T€, Konto 60 T€. Lücke 100 T€, geplanter Aufbau 34 T€, erwartetes Ende 94 T€. Er steckt in Stufe 1, obwohl er genau nach Plan wirtschaftet.
- *Überschlag:* Eine Lücke von rund 1–4 % vom Umsatz genügt; Saisonrücklage und nicht ausgegebenes Budget gleichen den Rest aus. Hinaus geht es erst 2 % über der Untergrenze.
- *Code:* Stufe 1 heißt: kein Überschuss-Topf, keine Bauten, keine Anträge, keine Kurz-Lager.
- *Code:* Unter 0 € entfällt der Aufbau. Bei 0 € legt der Verein 34 % der ganzen Lücke zurück, bei −1 € fast nichts (schon belegt in `S5-L3/schulden-ursache.md`).
- **`planFloor` (A-124), der erste Prüfpunkt:** ist nicht die Ursache. Er begrenzt nur Ausgaben in der Saison (Anträge, Sommer- und Kurz-Lager, Trennung von Störenfrieden); nach einem Minus zählt dabei auch der Tilgungspfad. Die Stufe bestimmt er nicht.
- *Vermutung:* Liga 3 trifft es stärker, weil feste Kosten einen größeren Anteil haben und die Startkonten näher an der Untergrenze liegen.

### 4.3 Überschuss Liga 3 (−0,1 %)
- *Code:* Folge von 4.1. Ab Saison 7 ist die Zeile grün (−0,06 %). Zinsen und Abfindungen drücken leicht, nicht genutztes Spielerbudget (rund 5 %) hebt leicht.

### 4.4 Auslastung (L2 87 %, L3 80 %; mit den neuen Zielen grün)
- *Code:* Die KI erhöht erst ab 100 % erwarteter Nachfrage und senkt erst unter 70 %. Dazwischen passiert nichts. Eine zu 86 % gefüllte Halle ist für sie in Ordnung.
- *Code:* Der Preis ist am üblichen Preis gedeckelt: fanfreundlich × 1,0, ausgewogen × 1,1, gewinnorientiert × 1,18. Fanfreundlich sind vor allem Ausbildungsvereine und viele Konzernvereine.
- *Code:* Die Startwelt füllt 76 / 72 / 66 %, danach steigt die Nachfrage. Hallen in Liga 2 und 3 wachsen kaum mit.
- Kein Handlungsbedarf aus der Auslastung selbst. Ob die KI Preise zu träge anpasst, bleibt eine Zeile der Abdeckungsliste (A37).

### 4.5 Aufsteiger in Liga 1 (O-123, O-126)
- *Code:* Mit Saisonziel Klassenerhalt gilt die Lage „survive“ (`surplus.ts:36`): Halle 0, Nachwuchs 0. Auch der Rest nach dem Kader geht nicht an die Halle (`surplus.ts:122`).
- *Code:* Was der Kader nicht braucht, geht stattdessen in **Reisen und Ausrüstung, dann in Prestigebauten** (`surplus.ts:129–137`). Die ausverkaufte Tribüne steht in dieser Reihenfolge gar nicht.
- *Code:* Lizenzauflagen baut er trotzdem, auf Kredit. Eine Betreiberhalle wächst von selbst.
- *Code:* Sponsoren und Medien steigen in zwei Stufen (35 / 70 %).
- *Gemessen* (S5-L8, Entscheidungsprotokoll): Im Mai sind 29 von 53 Vereinen je Welt in dieser Lage (Ziel Klassenerhalt oder Stufe 1+). Kein einziger ihrer Bauten steht im Protokoll. Je Welt und Saison entstehen 1,3 Tribünenblöcke, aber 9,1 Raumausbauten.
- *Folge:* Ein Kreislauf. Kleine Halle → wenig Einnahmen → Ziel Klassenerhalt → kein Ausbau. Das ist der wahrscheinlichste Haupthebel. Die Größe ist nicht gemessen.

### 4.6 Absteiger in Liga 3 (O-131)
- *Code:* Einnahmen fallen sofort, Kosten später. Kreditraten und Hallengröße bleiben, Räume kosten stillgelegt weiter, Personal mit laufendem Vertrag behält sein Gehalt (L81 ersetzt nur auslaufende Kernrollen). Nach oben wird der Sprung gestreckt, nach unten nicht.
- *Code:* Dazu bleibt die Stufe-1-Regel aus 4.2.

### 4.7 Top 4 gegen Bottom 4 in Liga 1 (2,58 zu 1, Ziel höchstens 2,5)
- *Code und S5-L8:* Den Abstand tragen Zuschauer, Catering und Playoffs, nicht mehr die Sponsoren (`SPREAD` 0,5). Hallengröße × Preis × Playoff-Spiele verstärken sich gegenseitig. Die Aufsteiger aus 4.5 ziehen das untere Ende herunter.

### 4.8 Einsortierte Punkte

| Punkt | Befund |
|---|---|
| **O-48** Flattern 1↔2 | Der Abstand ist fest (2 % vom Umsatz). Der schlechte Fall (`seasonRisk` × Restsaison) schrumpft dagegen monatlich, und die Hochrechnung springt mit jedem Heimspiel. Die Wechsel stehen in den Rohdaten von S5-L8, eine Zielzeile fehlt |
| **O-32** Neulinge | Einmaliges Startpolster genau auf der Untergrenze, danach keine Hilfe. Schon ein kleiner Verlust führt in Stufe 1 |
| **O-63, T-15** P-23 | `P23.ON` schaltet Bau, Unterhalt, Verfall und Vertrauensabzug ab. Halle und Nachwuchs hängen an `K22`, nicht daran. Ohne P-23 bleibt der Prestige-Topf auf dem Konto. Der Vergleich ist sauber |
| **O-34** K-18 | Aus dem Code nicht zu klären, nur über Läufe |
| **O-89** Nachwuchsspieler | `SLOT_RESERVE` scheidet als Ursache aus. Es bleiben Staffkosten nach dem Abstieg und das Spielerbudget |
| **O-95** Trainerwechsel | Abfindung wird gebucht, aber nicht getrennt ausgewiesen; im Plan nur in der Pauschale |
| **A-60** Werbedreh | Die Beschreibung ist überholt: Der Betrag wächst mit dem Umsatz (× 0,3 bis 3, also 4.500–45.000 €). An den Sponsorvertrag ist er weiter nicht gekoppelt |
| **A-84** (Frage 10) | mit K-22 erledigt; `PLAYOFF_REACH` wirkt nicht mehr, Frage 10 streichen |
| **A-56, A-78** | Schalterabbau am Ende der Schicht. Die toten Stellschrauben aus 1a sinnvoll im selben Umbau entfernen, die `K22`-Schalter ebenso |

## 5 Vorschläge für die Backlog-Einträge

| Neu | Inhalt | Größe |
|---|---|---|
| B-59 | Startpolster der Neulinge buchen; Dauerprüfung auch im ersten Jahr und für Vereine ohne Abschlussbilanz | S |
| O-139 | `planEnd` zu hoch (Prämien, Rücklage) | S? |
| A-144 | Tote Stellschrauben und Wege abbauen, zusammen mit A-78 | M |
| A-145 | `docs/wirtschaft.md` an K-22 anpassen (alte Dateipfade, alte Playoff- und Etatregeln) | S |

Der Befund aus 4.5 steht bei O-123, der aus 4.2 bei O-122.

## 6 Nicht geprüft

- **Größenordnungen.** Keine Erklärung in Abschnitt 4 ist nachgerechnet. Erst die Rohdaten zeigen, wie viel jede ausmacht.
- **Vereine des Managers** nur am Rand; die Analyse folgt der KI.
- **Oberfläche:** ob die Finanzseiten diese Werte richtig zeigen.
- **Ereignisse:** Geldwirkung der einzelnen Ereignisse in `content/` nicht durchgesehen, nur ihre Umrechnung nach Vereinsgröße.
- **Ausbildungsentschädigung, Abwerbung, Förderlizenz:** Gegenbuchung beim anderen Verein nur gelesen, nicht nachgerechnet.
- **Feste Zahlen in der Logik** (wie Geduld ÷ 8) sind nicht vollständig gesucht.
