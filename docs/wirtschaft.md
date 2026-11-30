# Wirtschaft: Einnahmen, Etat, Kalkulation, Schulden

Stand: 30.11.2026 · **Deployment 2 von 3** (Arbeitsplan im Claude-Projekt `arbeitsplan-wirtschaft.md`, Konzept `wirtschaft-marktwert.md`) · Stadion und Zuschauer: `stadion.md`, Sponsoren: `sponsoring.md`

## Entscheidungen Matthias (30.11.2026)

1. Vereine sollen **nur knapp im Plus** sein (Ziel 0 bis +2 % der Einnahmen), nicht +1 Mio. € pro Saison.
2. **Saisonkalkulation** im Finanzen-Reiter über **Annahmen-Schalter** (je fünf Stufen), keine freie Eingabe je Zeile; festschreibbar.
3. **Schulden müssen weh tun** – für Manager und KI gleich; die KI handelt vorsichtig.
4. **Kein Freistellen mit Abfindung.** Stattdessen im Sanierungsfall **kostenlose Vertragsauflösung wegen drohender Insolvenz**, Ersatz durch Talente. Gelingt die Sanierung nicht: **Zwangsabstieg**, in der untersten Profiliga **Insolvenz** (Nachrücker füllen die Plätze). Punktabzug gibt es nicht.
5. **Einnahmen bestimmen den Etat** (D2): Marktwert aus Standort, Vereinstyp (Tradition höher), Fans, Erfolg; Standortunterschied Faktor 2–3 als leicht änderbare Stellschraube; **echte Städte**, Spitznamen Fantasie ohne Präfix (Liste im Projekt `staedteliste.md`). Noch offen (D3): Fans und Sponsoren mit Loyalität, Mäzen & Co., Reiter „Standort“.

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
| Fanbasis | 1 + (Fanbasis − 50) × 0,005 |
| Erfolg | relative Endplatzierung der letzten 3 Saisons (Gewichte 50/30/20 %), ±17,5 % |
| Image | 1 (kommt mit Ereignissen) |

Gemessen (Startwelt): großer/kleiner Standort je Liga Faktor 2,3 (Liga 1: Hamburg 11,3 Mio. €, Tübingen 4,9 Mio. €).

## Sponsorenangebote

Angebot = **Marktwert** × Anteil der Fläche × Stimmung der Partner (Sponsoren- und Fanstimmung, 0,85–1,15) × Zahlungsfreude des Typs × Zufall (0,9–1,1); danach Nachverhandlung und Boni wie bisher (`sponsoring.md`). Sponsoren hängen **nicht mehr am Etat** – damit schaukelt sich nichts mehr auf, und Krisenvereine verlieren nicht automatisch ihre Partner.

## Saisonplanung (Saisonbeginn, `beginSeasonFinances`)

- **Saisonziel** nach Kaderstärke in der Liga.
- **Erwartete Einnahmen** (`expectedIncome`): Sponsoren aus laufenden Verträgen + 15 % erwartete Boni/Nachträge (`CALC.SPONSOR_EXTRA`) + die Hälfte des Marktwerts freier Flächen; Medien; Heimspiele (Tickets, Catering netto) und Fanshop; Playoff-Heimspiele nach Saisonziel.
- **Etat = erwartete Einnahmen × 0,99** (`BUDGET_PLAN.TARGET`) − Sanierungskürzung der Vorsaison.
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
| 2 | Konto unter der **Kreditlinie** (Anteil am Etat je Vereinstyp: Konzern 6 %, Ausbildung/Aufsteiger 8 %, Tradition 10 %, Mäzen 12 %) | **Transfersperre** für neue Spieler (nur Verlängerungen), −4 % Vertrauen je Monat; Nachricht bei Beginn und Ende |
| 3 | Saisonende im Minus | Ausgaben der neuen Saison um den Fehlbetrag gekürzt (höchstens 25 % des Etats); Finanznote der Saisonbilanz höchstens „schwach“ |
| 4 | Saisonbilanz (Anfang Mai) unter −15 % des Etats | **Sanierungsfall** (siehe unten); Finanznote „mangelhaft“ |

### Sanierungsfall (`core/restructuring.ts`)

- **Ziel:** Gehälter der neuen Saison (laufende Verträge, Vorverträge, Staff) unter Gehaltsrahmen × (1 − Kürzung); Kürzung = Tiefe des Minus, 10–35 % (`CUT_*`).
- **Kostenlose Vertragsauflösung** wegen drohender Insolvenz: keine Abfindung. Zusage-Chance = 45 % + 80 % × (Marktgehalt / aktuelles Gehalt − 1) − 8 % je Jahr über 30, begrenzt 5–95 % (`ACCEPT_*`); jeder Spieler wird einmal gefragt; Zusage → sofort vereinslos.
- Ersatz: Talente (Talenteabend) und günstige Vereinslose. Die KI fragt in Kaderplanung und Sommertraining die im Verhältnis zum Marktwert teuersten Spieler und verpflichtet für die neue Saison nur bis zum Ziel.
- **Prüfung beim Saisonwechsel** (`data/transition.ts`): Ziel verfehlt → **Zwangsabstieg** eine Liga tiefer (ein sportlicher Aufstieg verfällt); in der untersten Profiliga → **Insolvenz** (Regionalliga, Spielbetrieb abgemeldet). Frei gewordene Plätze: bestplatzierte Vereine der Liga darunter rücken nach, ganz unten neue Vereine aus der Regionalliga.
- Manager: Zwangsabstieg → bleibt im Amt, Vertrauen höchstens 25 %; Insolvenz → Game Over.
- Oberfläche: Karte „Sanierungsfall“ in der Sommerpause (Saisonbilanz, Kaderplanung, Sommertraining) mit Fortschritt, Kandidaten, Zusage-Einschätzung; Aufgabe in der Phasen-Checkliste.

## KI-Vorsicht am Markt (`AI_MONEY`, `market/ai.ts`)

- Hochgerechnetes Saisonende unter 0 → Gehaltsspielraum um den Fehlbetrag × 1,5 gekürzt (Lücken weiter mit günstigen Spielern füllbar).
- Kein Aufrüsten bei schlechter Hochrechnung oder Transfersperre; kein Einzelvertrag über 12 % des Gehaltsrahmens.
- Im Sanierungsfall Verpflichtungen für die neue Saison nur bis zum Sanierungsziel.

## Behobene Altfehler (30.11.2026)

- **Ligaklausel:** Laufende Sponsorenverträge folgen bei Auf-/Abstieg dem Niveau der neuen Liga (vorher machten Aufsteiger in Liga 1 bis zu 7 Mio. € Verlust).
- **Verwaltung als Ausgleichsposten** gab den ganzen Etat aus, auch wenn das Geld nicht hereinkam – jetzt gedeckelt durch die erwarteten Einnahmen.

## Messung (`npx tsx scripts/wirtschaft-check.ts 6 2026`)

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
