# Wirtschaft: Einnahmen, Etat, Kalkulation, Schulden

Stand: 30.11.2026 · **Deployment 3 von 3 – alle online** (Wirtschafts-Block vor dem Test abgeschlossen) (Arbeitsplan im Claude-Projekt `arbeitsplan-wirtschaft.md`, Konzept `wirtschaft-marktwert.md`) · Stadion und Zuschauer: `stadion.md`, Sponsoren: `sponsoring.md`

## Wirtschaft auf realen Daten (P-06, Matthias 07.12.2026) – gilt vor älteren Abschnitten

- **Grundsatz:** Der Etat ist nur Planungsgrundlage (darf auf 0 geplant werden); Entscheidungen und Schwellen hängen an realen Daten. Maßstab ist der **Umsatz** `revenueOf(club)` – Einnahmen der letzten Abschlussbilanz ohne Zuschüsse, ohne Vorsaison die geplanten Einnahmen. Keine Hilfsgrößen ohne Rücksprache (`docs/entscheidungen.md`).
- **Kreditlinie** = Umsatz × `DEBT.CREDIT_LINE` (Typ); Etatkürzung höchstens `CARRY_MAX` × Umsatz; Kreditgrenze beim Hallenbau, KI-Hallenbau, Notbremse, Winter-Überschuss und Marktvorsicht ebenfalls am Umsatz.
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

## Geldflüsse (Ledger-Kategorien, `core/economy.ts`)

| Einnahmen | Ausgaben |
|---|---|
| Ticketing, Playoff-Ticketing, Catering (brutto), Fanshop, Sponsoring (Grundbeträge monatlich, Boni am Saisonende), Medien, Zuschüsse | Gehälter Spieler, Nebenleistungen, Prämien, Staff, Halle (je Heimspiel), Stadionbetrieb (Catering-/Shopkosten, Aktionen), Reisen, Verwaltung & Betrieb, **Zinsen** |

Typische Verteilung (Startwelt, Ø je Verein, Saison 1): Liga 1 – Einnahmen ≈ 13,8 Mio. € (Sponsoring 49 %, Tickets 28 %), Personal ≈ 60 %, Verwaltung ≈ 24 %. Liga 3 – Einnahmen ≈ 2,4 Mio. € (Tickets 43 %, Sponsoring 20 %).

## Marktwert (`core/marketValue.ts`, `MARKET_VALUE`)

**Marktwert = Ligabasis × Standort × Vereinstyp × Fanbasis × Erfolg × Image** – das Sponsoring-Potenzial pro Saison; Der Wert bleibt **verborgen** (Entscheidung Matthias): Unter Verein › Sponsoren zeigt die Karte „Ansehen bei Sponsoren“ nur eine von sechs Stufen nach Marktwert ÷ Ligabasis (`MARKET_VALUE.RATING`: ab 1,45 Sehr hoch, 1,2 Hoch, 1,0 Gut, 0,85 Mittel, 0,7 Niedrig, darunter Sehr niedrig) und je Faktor ▲/●/▼ mit kurzem Text (neutral, solange der Faktor weniger als 4 % von 1 abweicht – `FACTOR_NEUTRAL`).

| Baustein | Wert |
|---|---|
| Ligabasis | Liga 1: 6,0 Mio. € · Liga 2: 1,6 Mio. € · Liga 3: 430 T€ |
| Standort | Einwohnerklasse A 1,35 · B 1,15 · C 1,0 · D 0,87 · E 0,76; Spreizung `SPREAD` (1 = wie angegeben); fester Wert je Verein im Editor/CSV möglich; alte Spielstände: Klasse aus der Hallengröße |
| Vereinstyp | Tradition 1,12 · Konzern 1,08 · Mäzen 1,0 · Ausbildung 0,92 · Aufsteiger 0,88 |
| Fanbasis | 1 + (Fanbasis − 50) × 0,005 + (Treue aller Fans − 50) × 0,003 (`FANS_LOYALTY`) |
| Erfolg | relative Endplatzierung der letzten 3 Saisons (Gewichte 50/30/20 %), ±17,5 % |
| Image | 1 (Platz für „Stadionerlebnis“ mit Stadionausbau 12b und Vereinsereignisse) |
| Sponsorenarbeit | ohne Sponsorenmanager 0,93; mit: 1 + (Vermarktung − 10) × 0,012 (Wert 20 ≈ +12 %) – `SPONSOR_WORK` |

Gemessen (Startwelt): großer/kleiner Standort je Liga Faktor 2,3 (Liga 1: Hamburg 11,3 Mio. €, Tübingen 4,9 Mio. €).

## Sponsorenangebote

Angebot = **Marktwert** × Anteil der Fläche × Stimmung der Partner (Sponsoren- und Fanstimmung, 0,85–1,15) × Ruf (nach Zwangsabstieg/Insolvenz 2 Saisons × 0,7, `STAIN`) × Zahlungsfreude des Typs × Zufall (0,9–1,1); danach Nachverhandlung und Boni wie bisher (`sponsoring.md`). Sponsoren hängen **nicht mehr am Etat** – damit schaukelt sich nichts mehr auf, und Krisenvereine verlieren nicht automatisch ihre Partner.

### Sponsoren-Loyalität (D3, `SPON_LOYALTY`, `sponsors/season.ts`)

- Jeder Vertrag hat **Loyalität** 0–100 und „Partner seit“. Neue Partner starten bei 20; Startwelt 20–65 je nach Jahren.
- Am Saisonende: Loyalität ± Tempo des Typs × (Zufriedenheit − 45) × 0,35 (höchstens ±15). Tempo: Mittelstand 1,2 · Brauerei 1 · Autohaus 0,9 · Bank 0,7 · Start-up 0,5 · Konzern 0,3.
- Wirkung: **Verlängerung** mit Aufschlag (Loyalität 100 ≈ +20 %, unter 30 leicht weniger), Verlängerungsangebot schon bei geringerer Zufriedenheit; **verzeihen** (Kündigungsschwelle sinkt um Loyalität × 0,12); ab 60 **bleibt** ein Partner mit Abstiegsklausel auch nach dem Abstieg.
- Anzeige qualitativ am Vertrag: lose Bindung / gewachsene Bindung / treuer Partner / enge Bindung, dazu „seit“.

### Sponsorenmanager (D3, Staff-Rolle `sponsorManager`, `SPONSOR_WORK`)

- Eigene Stelle neben dem Geschäftsführer (Entscheidung Matthias), Wert „Vermarktung“, Grundgehalt 60 T€ × Gehaltsniveau der Liga, höchstens einer.
- Wirkt als Faktor **Sponsorenarbeit** im Marktwert (siehe oben), hebt die Schmerzgrenze der Partner in Verhandlungen (+0,5 % je Wertpunkt, zusätzlich zum Geschäftsführer) und bringt ab Wert 13 im Sommer ein Angebot mehr je Fläche.
- KI: 70 % der Vereine haben einen (deterministisch je Verein, `ensureStaff`).

## Fans: drei Segmente (D3, `core/fans.ts`, `FANS`)

- **Treue Fans**, **Gelegenheit & Familien**, **Business** – je Anteil an der Fanbasis und **Loyalität** 0–100 (50 neutral). Nicht an Platzbereiche gekoppelt.
- Startwerte nach Vereinstyp (Tradition: viele, sehr treue Kernfans; Konzern: mehr Business, weniger Treue; Aufsteiger: Gelegenheitsfans wenig gebunden). Alte Spielstände: Startwerte, gespeichert ab dem ersten Saisonwechsel.
- **Loyalität ändert sich einmal je Saison** (`fansChange`, Saisonwechsel): Fanstimmung über die Saison, Tabellenplatz, Eigengewächse (treue Fans), Familienaktionen (Gelegenheit), Erlebnis in der Halle, Sponsorenstimmung (Business); Abstieg −8, Aufstieg +4 (× Tempo: treue Fans 0,5, Gelegenheit 1, Business 0,8); höchstens ±8, leichte Rückkehr zum Startwert. Gelegenheitsfans wachsen mit Erfolg (Anteil ±2 % je Saison).
- **Wirkung:** Nachfrage je Heimspiel ±6 % (Faktor „Treue der Fans“), negative Sportfaktoren (Tabelle, Form) gedämpft um Anteil × Loyalität der treuen Fans × 0,9, Preisempfindlichkeit (Elastizität × 1 ± 30 %), Dauerkarten ±25 % nach Loyalität der treuen Fans, Marktwert (siehe oben).
- Die kurzfristige **Fanstimmung** (`mood.fans`) bleibt wie bisher.

## Geldgeber je Vereinstyp (D3, `core/backers.ts`, `BACKER`)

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

## Saisonplanung (Saisonbeginn, `beginSeasonFinances`)

- **Saisonziel** nach Kaderstärke in der Liga.
- **Erwartete Einnahmen** (`expectedIncome`): Sponsoren aus laufenden Verträgen + 15 % erwartete Boni/Nachträge (`CALC.SPONSOR_EXTRA`) + die Hälfte des Marktwerts freier Flächen; Medien; Heimspiele (Tickets, Catering netto) und Fanshop; Spiele nach der Hauptrunde nach Chance je Runde und Ligaformat, netto nach allen Kosten (`finance/postseason.ts`, K-22 L65); Mäzen-Zuschuss.
- **Erwartete übrige Kosten** enthalten Unvorhergesehenes: Strafen, Abfindungen und Ereignisse (`EVT.PLAN_SHARE` 1,0 % des Umsatzes); Ereignisbeträge wachsen mit dem Umsatz (`EVT.MONEY_REF`).
- **Startwelt:** Der Etat der ersten Saison wird geplant, wenn Staff und Sponsorenverträge stehen (`generateWorld`) – vorher endete die erste Saison deutlich im Plus (Liga 1 +770 T€ → jetzt +460 T€).
- **Etat = erwartete Einnahmen × (1 − Ziel)** (`BUDGET_PLAN.TARGET` 0, bei dünnem Polster `RESERVE_TARGET`) − Tilgungsrate der Schulden (`DEBT.CARRY_SHARE` 34 % des Minus je Saison, P-08). Überschuss der Vorjahre (`SURPLUS_SHARE`) vorerst aus: Die Regel hat bis P-08 wegen eines Fehlers im Saisonwechsel nie gewirkt; Entscheidung mit dem Thema Einnahmen Liga 1/2.
- **Gehaltsrahmen** = Etat − Verwaltung (mind. 12 %) − Halle − Reisen, höchstens 72 % des Etats.
- **Verwaltung & Betrieb** = Etat − Gehälter − Halle − Reisen, mindestens 12 % des Etats (Geschäftsstelle, Nachwuchs, Spielbetrieb, Umfeld). Weil der Etat aus den Einnahmen kommt, gibt ein Verein ungefähr aus, was er einnimmt.
- Entfallen (Übergangslösungen aus D1): Sponsoren-Mehrertrag je Liga, Reinvestition, Verwaltungs-Toleranz.

## Saisonkalkulation (`core/budget.ts`, Reiter Verein › Finanzen)

- Annahmen (`CALC`): **Zuschauer** (sehr vorsichtig −15 % … sehr optimistisch +12 %), **Playoffs** (keine … Finale; Vorschlag nach Saisonziel), **Prämien** (sehr niedrig … sehr hoch), **Transferreserve** (0 … 15 % des Etats).
- Plan je Position aus Spielplan, Verträgen, Sponsoren (+12 % erwartete Boni), Stadionpreisen; Monatswerte anteilig.
- **Festschreiben** speichert die Planwerte (`Club.finances.plan`); danach je Position Plan, Ist und Hochrechnung (Ist + Rest nach denselben Annahmen) mit Ampel.
- Gemessen: Plan im Mittel ≈ 0 (Liga 1 −19 T€, Liga 2 +16 T€, Liga 3 +147 T€), Ist leicht darüber – bewusst vorsichtig.

## Schulden – vier Stufen (`DEBT`)

| Stufe | Auslöser | Folge |
|---|---|---|
| 1 | Konto im Minus (Monatsabschluss) | Zinsen 8 %/Jahr monatlich (`interest`), −2 % Vorstandsvertrauen je Monat |
| 2 | Konto unter der **Kreditlinie** (Anteil am Umsatz der Vorsaison je Vereinstyp: Konzern 6 %, Ausbildung/Aufsteiger 8 %, Tradition 10 %, Mäzen 12 %) | **Transfersperre** für neue Spieler (nur Verlängerungen), −4 % Vertrauen je Monat (nicht während einer Krise); Nachricht bei Beginn und Ende |
| 3 | Saisonende im Minus | Ausgaben der neuen Saison um den Fehlbetrag gekürzt (höchstens 25 % des Etats); Finanznote der Saisonbilanz höchstens „schwach“ |
| 4 | Saisonende im Minus und Aussicht auf die neue Saison mit bestehenden Verträgen ebenfalls im Minus (P-06) | **Sanierungsfall** (siehe unten); Finanznote „mangelhaft“ |

### Sanierungsfall (`core/restructuring.ts`)

- **Ziel:** Gehälter der neuen Saison (laufende Verträge, Vorverträge, Staff) unter Gehaltsrahmen × (1 − Kürzung); Kürzung = Tiefe des Minus, 10–35 % (`CUT_*`).
- **Kostenlose Vertragsauflösung** wegen drohender Insolvenz: keine Abfindung. Zusage-Chance = 45 % + 80 % × (Marktgehalt / aktuelles Gehalt − 1) − 8 % je Jahr über 30, begrenzt 5–95 % (`ACCEPT_*`); jeder Spieler wird einmal gefragt; Zusage → sofort vereinslos.
- Ersatz: Talente (Talenteabend) und günstige Vereinslose. Die KI fragt in Kaderplanung und Sommertraining die im Verhältnis zum Marktwert teuersten Spieler und verpflichtet für die neue Saison nur bis zum Ziel.
- **Prüfung beim Saisonwechsel** (`data/transition.ts`): Ziel verfehlt → **Zwangsabstieg** eine Liga tiefer (ein sportlicher Aufstieg verfällt); in der untersten Profiliga → **Insolvenz** (Regionalliga, Spielbetrieb abgemeldet). Frei gewordene Plätze: bestplatzierte Vereine der Liga darunter rücken nach, ganz unten neue Vereine aus der Regionalliga.
- Manager: Zwangsabstieg → bleibt im Amt, Vertrauen höchstens 25 %; Insolvenz → Game Over.
- Oberfläche: Karte „Sanierungsfall“ in der Sommerpause (Saisonbilanz, Kaderplanung, Sommertraining) mit Fortschritt, Kandidaten, Zusage-Einschätzung; Aufgabe in der Phasen-Checkliste.

## Reserve und Sanierungshebel (P-08, `core/rescue.ts`)

- **Reserve:** 10 % des Umsatzes je Vereinstyp (`AI_MONEY.RESERVE`). Darunter bietet die KI ohne Aufschlag, nur Einjahresverträge, kein Nachwuchs-Mindestbetrag.
- **Hebel bei drohendem Minus** (Hochrechnung unter −2 % des Umsatzes, `RESCUE_FROM`): Notprogramm der Geschäftsstelle und **Gehaltsverzicht** – einmal je Saison bittet der Verein die Spieler um 15 % bis Saisonende (`WAIVER_SHARE`); Zusage nach Moral, Eigengewächs, Alter (`WAIVER_BASE`), Zusage kostet 4 Moral; zum Saisonwechsel volles Gehalt (`Contract.waiver`). Vorerst nur KI; die Eingabe für den Manager kommt mit der Oberfläche des Gehaltsmarkts.
- **Sanierungsziel** aus der Planung der neuen Saison (`restructureTargetPlanned`: erwartete Einnahmen − übrige Kosten − Tilgungsrate). Sanierungsfall und -ziel rechnen mit den Startpreisen der neuen Saison (K-13 1f, `withStartPrices`).

## Ausgabenmanagement der KI (P-08, Grundsatz Matthias 07.12.2026)

Probleme einer Liga werden über das Ausgabenverhalten der betroffenen Vereine gelöst, nicht über Planungsregeln für alle Ligen.
- **Kader in zwei Schritten** (`data/transition.ts fillRosters`): vor dem Saisonstart bis zur Mindestbesetzung (`AI_MONEY.CUT_KEEP` 13/8/2), nach dem Saisonstart mit dem Gehaltsrahmen der **neuen** Saison bis zum Ziel (25) und Restgeld für Verbesserungen. Genau im Rahmen, Nebenleistungen (Wohnung, Auto, Flüge) zählen mit. Ohne Bezahlbares: Nachwuchs zum Fördervertrag (`YOUTH.SALARY`). **In der Saison** (P-27 V1, O-57, `club/squadMinimum.ts`): Abgaben ohne Entscheidung des Managers (KI, Co-Trainer – Freigabe, Unruhestifter, Sanierung, Notausgang) nie unter `CUT_KEEP` (verliehene zählen nicht); fällt ein KI-Verein trotzdem darunter, zieht er Akademiespieler per `tempUp` hoch. **Neulinge aus der Regionalliga** (B-25): Kader bis `CUT_KEEP`, Nebenleistungen nach Marktstandard, Sponsoren-Startverträge und Basis-Teams wie ein Startverein; die Anpassung ans Geld (`fitClubsToMoney`) senkt die Stärke nur, solange es Gehalt spart.
- **Ohne freien Rahmen** nur bis zur Mindestbesetzung, auch während der Saison.
- **Abgeben:** Personal über dem Rahmen → Auflösung mit Abfindung (`RELEASE_FEE`), wenn es Geld spart – zu Saisonbeginn (`shedToFrame`, höchstens `SHED_MAX`, Neuzugänge ausgenommen; auf der Mindestbesetzung rückt Nachwuchs nach) und monatlich (`aiCostCuts`).
- **Staff bei knapper Kasse** (`aiMoneyTight`: Personal über Rahmen oder Konto im Minus): nur Kernrollen (Cheftrainer, Torwarttrainer, Arzt, Physio, Athletik) und je weiterer Rolle die günstigste Person; Sportdirektor, Geschäftsführer, Sponsorenmanager, Zeugwart werden nicht verlängert und nicht neu besetzt.

**Stand P-08 (08.12.2026)**, Finanz-Diagnose 4 Welten × 12 Saisons, Saisons 9–12: Ergebnis Liga 1 / 2 / 3 7,5 / 4,4 / 3,8 %; schwächstes Drittel Liga 3 −2,7 % (Personal 110 % des Rahmens, 22 % starten mit Minus); 5 Insolvenzen in 4 Welten (vorher 14). Polster Liga 1/2 wächst (Median zu Saisonbeginn ~45–55 % des Umsatzes) – nächstes Thema. Messen: `scripts/finanz-diagnose.ts`, `scripts/finanz-vergleich.py`; Maßstab für Minus ist der Saisonbeginn (am Saisonende sind viele Vereine saisonal im Minus).

## KI-Vorsicht am Markt (`AI_MONEY`, `market/ai.ts`)

- Hochgerechnetes Saisonende unter 0 → Gehaltsspielraum um den Fehlbetrag × 1,5 gekürzt (Lücken weiter mit günstigen Spielern füllbar).
- Kein Aufrüsten bei schlechter Hochrechnung oder Transfersperre; kein Einzelvertrag über 12 % des Gehaltsrahmens.
- **Rahmen ausgeben** (30.11.2026): Sollkader 25 (14/9/2). Ab 4 % freiem Rahmen rüstet die KI auf (je 5 % mehr ein Spieler, höchstens 5, Kader höchstens 27): in der Kaderplanung für die nächste Saison, während der Saison mit Vereinslosen und beim Saisonwechsel nach dem Auffüllen (`summerUpgrades`). Neuer Spieler mindestens 1,0 besser als der Schwächste seiner Position. Ziel ≈ 95 % Nutzung (`MARKET_PRICE.TARGET` 0,95).
- Im Sanierungsfall Verpflichtungen für die neue Saison nur bis zum Sanierungsziel.
- **Vorverträge im erwarteten Rahmen** (K-13 1f, O-26): Wer laut Hochrechnung unter seiner Reserve ins Saisonende geht, bindet ab November für die nächste Saison höchstens den erwarteten Rahmen der nächsten Saison (`expectedFrameNext`: erwartete Einnahmen, Zielergebnis nach Polster, übrige Kosten, Tilgungsrate aus dem hochgerechneten Minus). Gesunde Vereine planen wie bisher mit dem laufenden Rahmen.
- **Aufsteiger aus der Regionalliga** bekommen dieselbe Akademie-Grundausstattung wie die Vereine der Startwelt (`newcomerAcademy`; vorher Standardwerte mit 178 T€ je Saison, rund ein Viertel ihres Umsatzes).

## Behobene Altfehler (30.11.2026)

- **Ligaklausel:** Laufende Sponsorenverträge folgen bei Auf-/Abstieg dem Niveau der neuen Liga (vorher machten Aufsteiger in Liga 1 bis zu 7 Mio. € Verlust).
- **Verwaltung als Ausgleichsposten** gab den ganzen Etat aus, auch wenn das Geld nicht hereinkam – jetzt gedeckelt durch die erwarteten Einnahmen.

## Gehälter und Kosten (Lieferung 2, 30.11.2026)

Ersetzt die Pauschale „Verwaltung“ und die Gehälter nach Liga (Abschnitt Saisonplanung oben gilt für Etat und Einnahmen weiter).
- **Gehaltsrahmen** = (Etat − erwartete übrige Kosten) / (1 + Sozialabgaben); umfasst Spieler und Staff.
- **Kostenposten** (`core/costs.ts`, `COSTS`): Sozialabgaben/Versicherungen (Anteil der Gehälter – skaliert Liga 1 von selbst), Nachwuchs (je Fan + Profil, × Investition), Spieltag (Grundbetrag + je Zuschauer, Hochrisikospiele teurer), Ticketgebühren, Reisen × Ligadistanz, Ausrüstung (je Spieler + Anteil Gehälter, Ausrüster deckt Teil), Medizin je Verletztem (Physio spart), Lizenz und Schiedsrichter je Liga (einzige Posten fest nach Liga), Geschäftsstelle (Grundbetrag + Anteil), Marketing (Anteil, × Investition). Ereigniskosten unter „Sonstiges“.
- **Gehalt nach Stärke** (`strengthPayFactor`): unter Anker 1 Oberliga-Niveau × `LO_FACTOR`, bis Anker 2 linear zu Liga-2-Niveau, bis Anker 3 gewölbt zu Liga-1-Niveau, darüber steil weiter bis `TOP_MAX`. Je Niveau ein **Marktpreis-Index** (`world.market.priceIndex`), jeden Sommer aus der Ausnutzung der Gehaltsrahmen der KI-Vereine (freies Geld treibt die Preise).
- **Startwelt** (`fitClubsToMoney`): Staff-Qualität nach Etat, dann Kaderstärke so verschoben, dass der Kader ≈ 95 % des Rahmens kostet; gilt auch für Aufsteiger aus der Regionalliga.
- **Ligavertrag**: Verträge gelten nur für die Liga (bei Abstieg frei), wenn Liga 1 und Grundfaktor ≥ 1,3 oder Abstiegsgefahr (ab November bis zur Entscheidung, letzte 3; L29). Der Manager sieht in Abstiegsgefahr im Verhandlungsfenster den Hinweis „Ligavertrag empfohlen“.
- **Investitionen** (`INVEST`): Nachwuchs/Marketing niedrig (×0,65), normal, hoch (×2); KI „hoch“, wenn Rahmen < 95 % genutzt, „niedrig“ bei Minus.
- **Frust**: Eiszeit unter Erwartung → Moral sinkt; Moral < 35 → Attribute bauen ab.

## Knappheitsmarkt (`market/scarcity.ts`, `SCARCITY`, 30.11.2026)

Konzept Matthias: In der Spitze bestimmen Angebot und Nachfrage den Preis.
- **Zellen:** Stärkeband (12,5–14 „Spitzen“, ab 14 „Top“) × Positionsgruppe × Deutsch/Import = 12 Zellen.
- **Angebot:** Spieler der Zelle, die vereinslos sind oder deren Vertrag vor der Saison des Fensters endet (ohne Anschlussvertrag).
- **Nachfrage:** Vereine mit Spielbetrieb, die weniger als `WANT` Spieler ab dem Band in der Gruppe haben und deren freier Rahmen für die Saison mindestens das übliche Gehalt der Zelle (Median) deckt; Import-Zellen nur mit freier Ausländerlizenz.
- **Faktor** = 0,25 × ((Nachfrage + 1) / (Angebot + 1) − 1), begrenzt −15 % bis +60 %; wirkt auf `marketSalary` (Forderung, KI-Angebote, Nutzen eines Angebots).
- **Fenster:** 1. November (Kaderplanung für die nächste Saison) und Saisonwechsel (laufende Saison); dazwischen fest.
- **Sichtbar** nur über Nachrichten bei Ausschlägen ab +20 % bzw. ab −10 %, höchstens 3 je Fenster.

## Playoff-Einnahmen und Überschuss (W-07, 30.11.2026)

- **Playoff-Heimspiel:** Nachfrage + `DEMAND.PLAYOFF_STAGE` je Runde (W-14; Dauerkarteninhaber kommen ohne Zusatzkarte), Gästefans × `ST.AWAY_PLAYOFF`, Preis nur mit Playoff-Zuschlag (nicht zusätzlich Topspiel), akzeptiert bis `ST.ACCEPT_PLAYOFF`. Ergebnis: Umsatz 1,6–1,9× ein Hauptrundenspiel.
- **Planung (K-22 L65):** Chance je Runde beim Saisonziel × Heimspiele einer Serie × netto je Spiel. Netto = Tageskarten und Catering, abzüglich Halle, Spieltag, Ordner, Gebühren, Schiedsrichter, Vertrieb und Auswärtsfahrten. Dauerkarten gelten in den Playoffs weiter und bringen nichts zusätzlich.
- **Überschuss:** Beim Saisonstart fließt `SURPLUS_SHARE` (50 %) des Kontostands über `SURPLUS_RESERVE` (5 % der erwarteten Einnahmen) in den Etat – Gegenstück zur Etatkürzung nach einem Minus. Nicht beim Weltaufbau.
- Prüfen: früheres Skript `playoff-check` (heute `pnpm simlab`) (geplant gegenüber tatsächlich je Liga, Ergebnis nach Playoff-Heimspielen) und früheres Skript `wirtschaft-check` (heute `pnpm simlab`).

## Messung (früheres Skript `wirtschaft-check` (heute `pnpm simlab`))

**Stand W-07 (30.11.2026)**, 6 Saisons: Ergebnis Liga 1 meist +1 bis +2 % (−1,4 bis +4,3), Liga 2 +0,4 bis +4,3 %, Oberliga +3,5 bis +5,3 % (fließt zur Hälfte zurück in den Etat), Sanierungsfälle 0–2 je Sommer, keine Insolvenz.

**Stand KI-Ausgaben + Knappheitsmarkt (30.11.2026, Zweig `gehaelter`)**, 6 Saisons: Rahmen genutzt 90–100 %; Ergebnis Liga 1 +1,1 bis +3,5 % (ein Ausreißer +6,1 %), Liga 2 −0,8 bis +3,1 % (ein Ausreißer +6,2 %), Liga 3 +2,4 bis +5,0 % (Playoff-Einnahmen weniger Vereine), Sanierungsfälle 0–6 je Sommer.

**Stand Deployment 3**, 6 Saisons:

| | Ergebnis Ø (% der Einnahmen), Saison 1 | Saison 2–6 | Personal | Verwaltung | Vereine im Minus |
|---|---|---|---|---|---|
| Liga 1 | +2,9 % | +0,6 bis +3,7 % | 51–54 % | 35–38 % | 1–2 von 14 |
| Liga 2 | +8,1 % | −0,4 bis +5,7 % | 52–58 % | 23–26 % | 0–3 von 14 |
| Liga 3 | +9,0 % | +1,7 bis +3,6 % | 40–46 % | 25–29 % | 1–4 von 26 |

Sanierungsfälle 0–8 je Sommer, 1 Insolvenz eines Regionalliga-Aufsteigers in 6 Saisons. Liga 3 stabiler als in D2 (dort −0,1 bis +1,5 %, bis 9 Vereine im Minus). Saison 1 in Liga 2/3 bleibt höher (Startwelt ohne Erfolgshistorie, Zuschauer über Erwartung) – beobachten.


**Stand Deployment 2**, 6 Saisons (Saison 1 ohne Erfolgshistorie höher):

| | Ergebnis Ø (% der Einnahmen), Saison 2–6 | Personal | Verwaltung |
|---|---|---|---|
| Liga 1 | +0,5 bis +3 % | 54–56 % | 32–34 % |
| Liga 2 | −1,4 bis +5 % | 54–58 % | 23–25 % |
| Liga 3 | −0,1 bis +1,5 % | 44–48 % | 23–26 % |

Sanierungsfälle 2–12 je Sommer (meist erfolgreich), 1 Insolvenz eines Regionalliga-Aufsteigers in 6 Saisons. Personal liegt noch unter dem Ziel 55–65 %, weil die Gehälter vom Markt kommen (Kader voll, Spieler verlangen ihren Marktwert) – Verwaltung & Betrieb nimmt den Rest. Mehr Personalanteil hieße höhere Gehälter im Markt (eigenes Thema).

Stand Deployment 1 (zum Vergleich):

| | Ergebnis Ø (% der Einnahmen) | Personal | Verwaltung |
|---|---|---|---|
| Liga 1 | −1 bis +3 % | 57–61 % | 24–30 % |
| Liga 2 | ≈ 5–6 % (Saison 1: 10 %) | 54–60 % | 18–25 % |
| Liga 3 | ≈ 5–9 % (Saison 1: 15 %) | 44–54 % | 15–23 % |

Sanierungsfälle 0–8 je Sommer, 1 Zwangsabstieg in 6 Saisons, keine Insolvenz. Liga 3 zerfällt in reiche und arme Vereine (bis 11 von 26 im Minus bei Ø +5 %) – wird mit Marktwert und Etat aus Einnahmen (Deployment 2) angegangen.
