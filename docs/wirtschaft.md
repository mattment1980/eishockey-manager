# Wirtschaft: Einnahmen, Etat, Kalkulation, Schulden

Stand: 30.12.2026 (nach K-22 und T-14 Schicht 6). Entscheidungen zu Budget, Kader und Markt der KI (L1–L84) stehen in `ki-ueberarbeitung-leitfaden.md`, der Preis eines Spielers dort unter Schritt 1. Stadion und Zuschauer: `stadion.md`, Sponsoren: `sponsoring.md`, Messwerte: `t14-schicht6-freigabe.md`.

## Wirtschaft auf realen Daten (P-06, Matthias 07.12.2026) – gilt vor älteren Abschnitten

- **Grundsatz:** Der Etat ist nur Planungsgrundlage (darf auf 0 geplant werden); Entscheidungen und Schwellen hängen an realen Daten. Maßstab ist der **Umsatz** `revenueOf(club)` – Einnahmen der letzten Abschlussbilanz ohne Zuschüsse, ohne Vorsaison die geplanten Einnahmen. Keine Hilfsgrößen ohne Rücksprache (`docs/entscheidungen.md`).
- **Kreditlinie** = Umsatz × `DEBT.CREDIT_LINE` (Typ); Etatkürzung höchstens `CARRY_MAX` × Umsatz; Kreditgrenze beim Hallenbau und KI-Hallenbau ebenfalls am Umsatz.
- **Sanierungsfall:** Kontostand am Saisonende < 0 **und** Aussicht auf die neue Saison mit den bestehenden Verträgen < 0 (`nextSeasonOutlook`: Kontostand + erwartete Einnahmen − Gehälter × (1 + Sozialabgaben) − übrige Kosten). Tiefe = Minus ÷ Umsatz.
- **Vorstand, Finanznote:** (Ergebnis − Planergebnis) ÷ Einnahmen; Plan eingehalten = gut, übertroffen = sehr gut (`BOARD.FINANCE`).
- **Mäzen:** Vermögen je Verein fest (Millionär / Multimillionär / Milliardär, `BACKER.WEALTH`), sichtbar unter Geldgeber. Zuschuss = GRANT × Etatfaktor der Liga × (0,75 + Stimmung/200). Bitte mit freiem Betrag, einmal im Monat; Schwelle = CAP × Liga × `PATRON_FREE` × (0,5 + Stimmung/100); darunter Stimmung −(3 + 9 × Anteil an der Schwelle), darüber oder über dem Jahresbudget (CAP × Liga, rollierend 12 Monate) Stimmung −15 und kein Geld.
- **Abgaben:** keine Ligaumlage mehr – feste Liga-Lizenzgebühr `COSTS.LICENSE`; Verwaltung ohne Etat-Anteil (`ADMIN.LEAGUE` + Verträge + Umsatz × Stufe).
- **Jugend:** Kostenziel = Umsatz × `YOUTH_SHARE` × Typ; Mindestbetrag `YOUTH_MIN` × Ziel. Darunter oder bei Konto im Minus keine neuen Talente. Gedachter KI-Nachwuchstrainer nach den Akademiekosten (`ACADEMY.VIRTUAL_REF`), Staff beim Weltaufbau nach Gehaltsrahmen (`STAFF_QUALITY.FRAME_REF`).
- **GuV nach Kostenarten (A-25):** Finanzen zeigt je Posten Ist, Hochrechnung, Plan, Vorjahr und klappt in Kostenarten auf; gebucht über `book(…, sub)`, Gewichte `costSplits`, nur Manager-Verein.
- **Sponsoren:** Ligaklausel je Vertrag (`adjust` / `leagueOnly` / `none`, `sponsoring.md`); beim Ligawechsel keine Etat-Umrechnung mehr.

## Entscheidungen Matthias (30.11.2026)

1. Vereine sollen **nur knapp im Plus** sein (Ziel 0 bis +2 % der Einnahmen), nicht +1 Mio. € pro Saison.
2. **Saisonkalkulation** im Finanzen-Reiter über **Annahmen-Schalter** (je fünf Stufen), keine freie Eingabe je Zeile; festschreibbar.
3. **Schulden müssen weh tun** – für Manager und KI gleich; die KI handelt vorsichtig.
4. **Kein Freistellen mit Abfindung.** Stattdessen im Sanierungsfall **kostenlose Vertragsauflösung wegen drohender Insolvenz**, Ersatz durch Talente. Gelingt die Sanierung nicht: **Zwangsabstieg**, in der untersten Profiliga **Insolvenz** (Nachrücker füllen die Plätze). Punktabzug gibt es nicht.
5. **Einnahmen bestimmen den Etat** (D2): Marktwert aus Standort, Vereinstyp (Tradition höher), Fans, Erfolg; Standortunterschied Faktor 2–3 als leicht änderbare Stellschraube; **echte Städte**, Spitznamen Fantasie ohne Präfix (Liste im Projekt `staedteliste.md`). 
6. **Marktwert nur qualitativ** anzeigen (sechs Stufen, Faktoren stärkt/neutral/bremst).
7. **D3:** drei Fansegmente, nicht an Platzbereiche gekoppelt, **Loyalität getrennt von Stimmung**; Sponsoren mit Loyalität; **Sponsorenmanager als eigene Rolle** neben dem Geschäftsführer; **Mäzen „spürbar“** (fester Zuschuss 10–15 %, Bitte einmal je Saison, Ausstieg unter Stimmung 20); Reiter „Standort“ mit Stadtbildern. Später mit Stadionausbau: Faktor „Stadionerlebnis“.

## Geldflüsse (Ledger-Kategorien, `base/ledger.ts`; Buchung `flow/economy.ts`)

| Einnahmen | Ausgaben |
|---|---|
| Ticketing, Playoff-Ticketing, Catering (brutto), Fanshop, Sponsoring (Grundbeträge monatlich, Boni am Saisonende), Medien, Zuschüsse | Gehälter Spieler, Nebenleistungen, Prämien, Staff, Halle (je Heimspiel), Stadionbetrieb (Catering-/Shopkosten, Aktionen), Reisen, Verwaltung & Betrieb, **Zinsen** |

Wann gebucht wird: Spieltage sofort, Gehälter und alles Feste mit dem Monatsschluss (`closeMonth`), Erfolgsboni am Saisonende, Dauerkarten beim Verkauf.

## Marktwert (`marketing/marketValue.ts`, `MARKET_VALUE`)

**Marktwert = Ligabasis × Standort × Vereinstyp × Fanbasis × Erfolg × Image** – das Sponsoring-Potenzial pro Saison; Der Wert bleibt **verborgen** (Entscheidung Matthias): Unter Verein › Sponsoren zeigt die Karte „Ansehen bei Sponsoren“ nur eine von sechs Stufen nach Marktwert ÷ Ligabasis (`MARKET_VALUE.RATING`: ab 1,45 Sehr hoch, 1,2 Hoch, 1,0 Gut, 0,85 Mittel, 0,7 Niedrig, darunter Sehr niedrig) und je Faktor ▲/●/▼ mit kurzem Text (neutral, solange der Faktor weniger als 4 % von 1 abweicht – `FACTOR_NEUTRAL`).

| Baustein | Wert |
|---|---|
| Ligabasis | Liga 1: 4,4 Mio. € · Liga 2: 1,6 Mio. € · Liga 3: 520 T€ (`LEAGUE_BASE`) |
| Standort | Einwohnerklasse A 1,35 · B 1,15 · C 1,0 · D 0,87 · E 0,76; bei den Sponsoren zählt der Standort nur halb (`SPREAD` 0,5, L20), bei den Zuschauern voll; fester Wert je Verein im Editor/CSV möglich; alte Spielstände: Klasse aus der Hallengröße |
| Vereinstyp | Tradition 1,12 · Konzern 1,08 · Mäzen 1,0 · Ausbildung 0,92 · Aufsteiger 0,88 |
| Fanbasis | 1 + (Fanbasis − 50) × 0,005 + (Treue aller Fans − 50) × 0,003 (`FANS_LOYALTY`) |
| Erfolg | gemessen am Saisonziel (L22): Ziel erreicht = 1, je Stufe darüber oder darunter ± 4,5 %, höchstens ± 18 %; letzte 3 Saisons mit 50/30/20 % |
| Image | 1 (Platz für „Stadionerlebnis“ mit Stadionausbau 12b und Vereinsereignisse) |
| Sponsorenarbeit | ohne Sponsorenmanager 0,93; mit: 1 + (Vermarktung − 10) × 0,012 (Wert 20 ≈ +12 %) – `SPONSOR_WORK` |

## Sponsorenangebote

Angebot = **Marktwert** × Anteil der Fläche × Stimmung der Partner (Sponsoren- und Fanstimmung, 0,85–1,15) × Ruf (nach Zwangsabstieg/Insolvenz 2 Saisons × 0,7, `STAIN`) × Zahlungsfreude des Typs × Zufall (0,9–1,1); danach Nachverhandlung und Boni wie bisher (`sponsoring.md`). Sponsoren hängen **nicht mehr am Etat** – damit schaukelt sich nichts mehr auf, und Krisenvereine verlieren nicht automatisch ihre Partner.

### Sponsoren-Loyalität (D3, `SPON_LOYALTY`, `marketing/sponsors/season.ts`)

- Jeder Vertrag hat **Loyalität** 0–100 und „Partner seit“. Neue Partner starten bei 20; Startwelt 20–65 je nach Jahren.
- Am Saisonende: Loyalität ± Tempo des Typs × (Zufriedenheit − 45) × 0,35 (höchstens ±15). Tempo: Mittelstand 1,2 · Brauerei 1 · Autohaus 0,9 · Bank 0,7 · Start-up 0,5 · Konzern 0,3.
- Wirkung: **Verlängerung** mit Aufschlag (Loyalität 100 ≈ +20 %, unter 30 leicht weniger), Verlängerungsangebot schon bei geringerer Zufriedenheit; **verzeihen** (Kündigungsschwelle sinkt um Loyalität × 0,12); ab 60 **bleibt** ein Partner mit Abstiegsklausel auch nach dem Abstieg.
- Anzeige qualitativ am Vertrag: lose Bindung / gewachsene Bindung / treuer Partner / enge Bindung, dazu „seit“.

### Sponsorenmanager (D3, Staff-Rolle `sponsorManager`, `SPONSOR_WORK`)

- Eigene Stelle neben dem Geschäftsführer (Entscheidung Matthias), Wert „Vermarktung“, Grundgehalt 60 T€ × Gehaltsniveau der Liga, höchstens einer.
- Wirkt als Faktor **Sponsorenarbeit** im Marktwert (siehe oben), hebt die Schmerzgrenze der Partner in Verhandlungen (+0,5 % je Wertpunkt, zusätzlich zum Geschäftsführer) und bringt ab Wert 13 im Sommer ein Angebot mehr je Fläche.
- KI: 70 % der Vereine haben einen (deterministisch je Verein, `ensureStaff`).

## Fans: drei Segmente (D3, `marketing/fans.ts`, `FANS`)

- **Treue Fans**, **Gelegenheit & Familien**, **Business** – je Anteil an der Fanbasis und **Loyalität** 0–100 (50 neutral). Nicht an Platzbereiche gekoppelt.
- Startwerte nach Vereinstyp (Tradition: viele, sehr treue Kernfans; Konzern: mehr Business, weniger Treue; Aufsteiger: Gelegenheitsfans wenig gebunden). Alte Spielstände: Startwerte, gespeichert ab dem ersten Saisonwechsel.
- **Loyalität ändert sich einmal je Saison** (`fansChange`, Saisonwechsel): Fanstimmung über die Saison, Tabellenplatz, Eigengewächse (treue Fans), Familienaktionen (Gelegenheit), Erlebnis in der Halle, Sponsorenstimmung (Business); Abstieg −8, Aufstieg +4 (× Tempo: treue Fans 0,5, Gelegenheit 1, Business 0,8); höchstens ±8, leichte Rückkehr zum Startwert. Gelegenheitsfans wachsen mit Erfolg (Anteil ±2 % je Saison).
- **Wirkung:** Nachfrage je Heimspiel ±6 % (Faktor „Treue der Fans“), negative Sportfaktoren (Tabelle, Form) gedämpft um Anteil × Loyalität der treuen Fans × 0,9, Preisempfindlichkeit (Elastizität × 1 ± 30 %), Dauerkarten ±25 % nach Loyalität der treuen Fans, Marktwert (siehe oben).
- Die kurzfristige **Fanstimmung** (`mood.fans`) bleibt wie bisher.

## Geldgeber je Vereinstyp (D3, `lead/backers.ts`, `BACKER`)

| Vereinstyp | Geldgeber | Regel |
|---|---|---|
| Mäzen | fester Zuschuss | Vermögensstufe × Etatfaktor der Liga × (0,75 + Mäzen-Stimmung/200) (P-06, Ø wie früher 11 % des Ligaschnitts); Teil der erwarteten Einnahmen, monatlich gebucht („Zuschüsse“) |
| Mäzen | um Geld bitten | P-06: freier Betrag, einmal im Monat; bis zur Schwelle sicher, darüber nichts (siehe oben) |
| Mäzen | Stimmung | je Saison nach Vorstandsvertrauen ±10, Rückkehr Richtung 60; **unter 20 steigt er aus** (Zuschuss entfällt dauerhaft) |
| Konzern | Konzernzuschuss | einmal je Saison 8 % des Umsatzes der Vorsaison, Chance 80 % (weniger bei geringem Vertrauen), kostet 8 Vertrauen (Nein: 3) |
| Tradition | Spendenaufruf | nur bei Konto im Minus, einmal je Saison: Fanbasis × 1.800 € × Loyalität der treuen Fans / 50 × Etatfaktor der Liga; Fanstimmung −3 |
| Ausbildung, Aufsteiger | toleranter Vorstand | Vertrauensverlust durch Schulden halbiert |

Anzeige und Knöpfe: Karte „Geldgeber“ unter Verein › Finanzen und › Standort. Die KI fragt bei Konto im Minus selbst (`aiBackerMonth`).

## Reiter „Standort“ (Verein › Standort)

Stadtbild (eigenes Bild `city/<stadt>` oder nach Größe `city/typ-grossstadt|mittelstadt|kleinstadt`, sonst Platzhalter; Liste mit Prompts im Projekt `bilder-standort.md`), Einwohnerklasse, Vereinstyp, Liga, Fanbasis; Ansehen bei Sponsoren; Fansegmente mit Treue; Geldgeber.

## Finanzplan eines Vereins (K-22)

Einen Etat, der im August festgelegt und dann ausgegeben wird, gibt es bei der KI nicht mehr. Sie plant ab Oktober für die nächste Saison und rechnet im Mai, am 1. August, Mitte August und nach dem endgültigen Saisonziel neu.

| Schritt | Was passiert | Datei |
|---|---|---|
| 1 Ziel | Wunschziel aus Anspruch, Geld und Kader, je Teil der Rang in der Liga (L34) | `lead/goalRank.ts` |
| 2 Geldplan | Einnahmen in drei Klassen, Kosten, eine Reserve; daraus Budgets für Spieler und Staff | `finance/moneyPlan.ts` |
| 3 Platzplan | nötige Stärke für das Ziel, je Platz eine Gehaltsspanne „von/bis“ | `club/squadPlan.ts`, `lead/slotPlan.ts` |
| 4 Abgleich | reicht das Geld nicht: Konto über der Untergrenze, dann schwächere offene Plätze, dann Staff, dann niedrigeres Ziel | `club/clubPlan.ts` |
| 5 Überschuss | nach Lage in feste Anteile für Kader, Halle/Geschäftsstelle, Nachwuchs (`SURPLUS_SHARE`, L44) | `club/surplus.ts` |
| 6 Markt | der Plan wird am Markt ausgeführt | `club/planMarket.ts`, `club/marketAi.ts` |

**Einnahmen im Geldplan**
- **sicher:** Sponsorenverträge, Medien, Mäzen, Vermietung, eigene Medien, Nachwuchsförderung
- **erwartet:** Hauptrunde, Fanshop, Hälfte des Marktwerts freier Werbeflächen (`BUDGET_PLAN.FREE_SLOT_EXPECT`), ab Saisonziel Viertelfinale eine kurze Playoff-Runde
- **riskant:** weitere Playoffs und Erfolgsboni der Sponsoren, jeweils mal ihrer Chance beim Saisonziel und abzüglich der Prämien, die im selben Fall fällig werden. Dieses Geld geht nur in Einjahresverträge.

**Zuschauer** lernt der Verein aus der eigenen Vorsaison (`planUplift`, L67, L71, L79), **Sponsorenaktionen** und **Ausgaben während der Saison** aus den letzten drei Jahren (L66, L68).

**Reserve:** ein einziger Puffer, die Untergrenze aus dem Stresstest je Verein (`lead/stress.ts`, L14, L61). Liegt das Konto darunter, baut der Verein jedes Jahr einen Teil der Lücke auf (`LEAD.BUILD_RATE`); über der Obergrenze gibt er den Rest über mehrere Jahre aus (`LEAD.ONE_OFF_YEARS`).

**Tilgung:** Bei einem Minus zum Saisonende sinkt das Budget um 34 % der Schulden (`DEBT.CARRY_SHARE`), höchstens um 25 % des Umsatzes.

## Playoff-Einnahmen (L65, `finance/postseason.ts`)

- Heimspiel: Nachfrage + `DEMAND.PLAYOFF_STAGE` je Runde, Preis mit Playoff-Zuschlag. Dauerkarten gelten weiter und bringen nichts zusätzlich.
- Planung: Chance je Runde beim Saisonziel × Heimspiele einer Serie nach dem Format der Liga × Ertrag je Spiel (Tageskarten und Catering abzüglich aller Spielkosten und der eigenen Auswärtsfahrten).

## Saisonkalkulation und Liquiditätsplan des Managers (Verein › Finanzen)

- **Annahmen** (`finance/budget.ts`, `CALC`): Zuschauer (−15 % … +12 %), Playoffs (keine … Finale; Vorschlag nach Saisonziel), Prämien (sehr niedrig … sehr hoch), Transferreserve (0 … 15 % des Etats). Die gewählte Playoff-Runde zählt voll, nicht mit ihrer Chance.
- **Festschreiben** speichert die Planwerte (`Club.finances.plan`); danach je Position Plan, Ist und Hochrechnung mit Ampel.
- **Liquiditätsplan** (`liquidityForecast`): gebuchte Monate, danach der Plan bis Juli. Im laufenden Monat kommt zu den Buchungen dazu, was noch aussteht: offene Heimspiele und der Monatsschluss (B-64).

## Schulden – vier Stufen (`DEBT`)

| Stufe | Auslöser | Folge |
|---|---|---|
| 1 | Konto im Minus (Monatsabschluss) | Zinsen 8 %/Jahr monatlich (`interest`), −2 % Vorstandsvertrauen je Monat |
| 2 | Konto unter der **Kreditlinie** (Anteil am Umsatz der Vorsaison je Vereinstyp: Konzern 6 %, Ausbildung/Aufsteiger 8 %, Tradition 10 %, Mäzen 12 %) | **Transfersperre** für neue Spieler (nur Verlängerungen), −4 % Vertrauen je Monat (nicht während einer Krise); Nachricht bei Beginn und Ende |
| 3 | Saisonende im Minus | Ausgaben der neuen Saison um den Fehlbetrag gekürzt (höchstens 25 % des Etats); Finanznote der Saisonbilanz höchstens „schwach“ |
| 4 | Saisonende im Minus und Aussicht auf die neue Saison mit bestehenden Verträgen ebenfalls im Minus (P-06) | **Sanierungsfall** (siehe unten); Finanznote „mangelhaft“ |

### Sanierungsfall (`club/restructuring.ts`)

- **Ziel:** Gehälter der neuen Saison (laufende Verträge, Vorverträge, Staff) unter dem, was der Verein laut Planung zahlen kann (`restructureTargetPlanned`: erwartete Einnahmen − übrige Kosten − Tilgungsrate, mit den Startpreisen der neuen Saison).
- **Kostenlose Vertragsauflösung** wegen drohender Insolvenz: keine Abfindung. Zusage-Chance = 45 % + 80 % × (Marktgehalt / aktuelles Gehalt − 1) − 8 % je Jahr über 30, begrenzt 5–95 % (`ACCEPT_*`); jeder Spieler wird einmal gefragt; Zusage → sofort vereinslos.
- Ersatz: Talente (Talenteabend) und günstige Vereinslose. Die KI fragt in Kaderplanung und Sommertraining die im Verhältnis zum Marktwert teuersten Spieler und verpflichtet für die neue Saison nur bis zum Ziel.
- **Prüfung beim Saisonwechsel** (`data/transition.ts`): Ziel verfehlt → **Zwangsabstieg** eine Liga tiefer (ein sportlicher Aufstieg verfällt); in der untersten Profiliga → **Insolvenz** (Regionalliga, Spielbetrieb abgemeldet). Frei gewordene Plätze: bestplatzierte Vereine der Liga darunter rücken nach, ganz unten neue Vereine aus der Regionalliga.
- Manager: Zwangsabstieg → bleibt im Amt, Vertrauen höchstens 25 %; Insolvenz → Game Over.
- Oberfläche: Karte „Sanierungsfall“ in der Sommerpause (Saisonbilanz, Kaderplanung, Sommertraining) mit Fortschritt, Kandidaten, Zusage-Einschätzung; Aufgabe in der Phasen-Checkliste.

## Sparen während der Saison

- **Sparstufen** der Vereinsführung (0–3) richten sich nach der Hochrechnung des Kontos (`club/leadEscalation.ts`, Doku `ki-vereinsfuehrung.md`).
- **Ab Stufe 2** (`club/rescue.ts`): Notprogramm der Geschäftsstelle und einmal je Saison die Bitte um **Gehaltsverzicht** – 15 % bis Saisonende (`WAIVER_SHARE`). Jeder Spieler entscheidet nach Moral, Eigengewächs und Alter; Zusage kostet 4 Moral. Der Manager kann beides auch selbst auslösen, ebenfalls erst in der Krise.
- **Saisonwechsel** (`shedToFrame` in `data/transition.ts`): Passen die Gehälter nicht in den neuen Rahmen, löst die KI bis zu 6 Verträge gegen Abfindung auf, wenn es Geld spart (`SHED_MAX`, `RELEASE_FEE`).
- **Mindestbesetzung** 13/8/2 (`AI_MONEY.CUT_KEEP`, `club/squadMinimum.ts`): Darunter gibt niemand ohne Entscheidung des Managers Spieler ab. Fehlen am 1. August Spieler, bekommen Jugendspieler einen Vertrag (L72); in der Saison zieht die KI Akademiespieler hoch. Obergrenze je Gruppe 18/10/4 (`GROUP_MAX`).
- **Staff bei knapper Kasse** (`aiMoneyTight`): nur Kernrollen und je weiterer Rolle die günstigste Person; Sportdirektor, Geschäftsführer, Sponsorenmanager und Zeugwart werden nicht verlängert und nicht neu besetzt.
- **Neulinge aus der Regionalliga** starten mit Kader, Akademie und Sponsoren wie ein Verein der Startwelt (`newcomerAcademy`, `fitClubsToMoney`).

## Behobene Altfehler (30.11.2026)

- **Ligaklausel:** Laufende Sponsorenverträge folgen bei Auf-/Abstieg dem Niveau der neuen Liga (vorher machten Aufsteiger in Liga 1 bis zu 7 Mio. € Verlust).
- **Verwaltung als Ausgleichsposten** gab den ganzen Etat aus, auch wenn das Geld nicht hereinkam – jetzt gedeckelt durch die erwarteten Einnahmen.

## Gehälter und Kosten (Lieferung 2, 30.11.2026)

Kosten und Startgehälter; wie Preise danach entstehen, steht im Leitfaden zu K-22 (Schritt 1).
- **Gehaltsrahmen** = (Etat − erwartete übrige Kosten) / (1 + Sozialabgaben); umfasst Spieler und Staff.
- **Kostenposten** (`finance/costs.ts`, `COSTS`): Sozialabgaben/Versicherungen (Anteil der Gehälter – skaliert Liga 1 von selbst), Nachwuchs (je Fan + Profil, × Investition), Spieltag (Grundbetrag + je Zuschauer, Hochrisikospiele teurer), Ticketgebühren, Reisen × Ligadistanz, Ausrüstung (je Spieler + Anteil Gehälter, Ausrüster deckt Teil), Medizin je Verletztem (Physio spart), Lizenz und Schiedsrichter je Liga (einzige Posten fest nach Liga), Geschäftsstelle (Grundbetrag + Anteil), Marketing (Anteil, × Investition). Ereigniskosten unter „Sonstiges“.
- **Gehalt nach Stärke** (`strengthPayFactor`): unter Anker 1 Oberliga-Niveau × `LO_FACTOR`, bis Anker 2 linear zu Liga-2-Niveau, bis Anker 3 gewölbt zu Liga-1-Niveau, darüber steil weiter bis `TOP_MAX`. Gilt nur als Startpreis; danach folgt der Basispreis den Abschlüssen (`market/basePrice.ts`).
- **Startwelt** (`fitClubsToMoney`): Staff-Qualität nach Etat, dann Kaderstärke so verschoben, dass der Kader ≈ 95 % des Rahmens kostet; gilt auch für Aufsteiger aus der Regionalliga.
- **Ligavertrag**: Verträge gelten nur für die Liga (bei Abstieg frei), wenn Liga 1 und Grundfaktor ≥ 1,3 oder Abstiegsgefahr (ab November bis zur Entscheidung, letzte 3; L29). Der Manager sieht in Abstiegsgefahr im Verhandlungsfenster den Hinweis „Ligavertrag empfohlen“.
- **Frust**: Eiszeit unter Erwartung → Moral sinkt; Moral < 35 → Attribute bauen ab.
