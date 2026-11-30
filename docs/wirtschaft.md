# Wirtschaft: Einnahmen, Etat, Kalkulation, Schulden

Stand: 30.11.2026 · **Deployment 1 von 3** (Arbeitsplan im Claude-Projekt `arbeitsplan-wirtschaft.md`, Konzept `wirtschaft-marktwert.md`) · Stadion und Zuschauer: `stadion.md`, Sponsoren: `sponsoring.md`

## Entscheidungen Matthias (30.11.2026)

1. Vereine sollen **nur knapp im Plus** sein (Ziel 0 bis +2 % der Einnahmen), nicht +1 Mio. € pro Saison.
2. **Saisonkalkulation** im Finanzen-Reiter über **Annahmen-Schalter** (je fünf Stufen), keine freie Eingabe je Zeile; festschreibbar.
3. **Schulden müssen weh tun** – für Manager und KI gleich; die KI handelt vorsichtig.
4. **Kein Freistellen mit Abfindung.** Stattdessen im Sanierungsfall **kostenlose Vertragsauflösung wegen drohender Insolvenz**, Ersatz durch Talente. Gelingt die Sanierung nicht: **Zwangsabstieg**, in der untersten Profiliga **Insolvenz** (Nachrücker füllen die Plätze). Punktabzug gibt es nicht.
5. Langfristig (Deployments 2–3): **Einnahmen bestimmen den Etat** – Marktwert aus Standort, Vereinstyp, Fans, Erfolg; Fans und Sponsoren mit Loyalität; Mäzen & Co.

## Geldflüsse (Ledger-Kategorien, `core/economy.ts`)

| Einnahmen | Ausgaben |
|---|---|
| Ticketing, Playoff-Ticketing, Catering (brutto), Fanshop, Sponsoring (Grundbeträge monatlich, Boni am Saisonende), Medien, Zuschüsse | Gehälter Spieler, Nebenleistungen, Prämien, Staff, Halle (je Heimspiel), Stadionbetrieb (Catering-/Shopkosten, Aktionen), Reisen, Verwaltung & Betrieb, **Zinsen** |

Typische Verteilung (Startwelt, Ø je Verein, Saison 1): Liga 1 – Einnahmen ≈ 13,8 Mio. € (Sponsoring 49 %, Tickets 28 %), Personal ≈ 60 %, Verwaltung ≈ 24 %. Liga 3 – Einnahmen ≈ 2,4 Mio. € (Tickets 43 %, Sponsoring 20 %).

## Saisonplanung (Saisonbeginn, `beginSeasonFinances`)

- **Saisonziel** nach Kaderstärke in der Liga.
- **Sponsoren-Planwert** = Lücke zwischen Ausgaben und übrigen Einnahmen, geteilt durch (1 + erwarteter Mehrertrag `PLAN.SPONSOR_UPLIFT`, 15/25/35 % je Liga). Auf ihm beruhen alle Sponsorenangebote (*Übergang – wird in Deployment 2 durch den Marktwert ersetzt*).
- **Gehaltsrahmen** mindestens `PLAN.SALARY_BUDGET_MIN` (68 %) des Etats.
- **Verwaltung** = Etat − Fixkosten, aber höchstens erwartete Einnahmen − Fixkosten + Toleranz (`PLAN.ADMIN_GAP_TOLERANCE`) + Reinvestition.
- **Etatkürzung/Reinvestition** (`Club.finances.carry`): Fehlbetrag der Vorsaison kürzt die Ausgaben (positiv), ein Überschuss über 1 % des Etats wird zu 70 % im Betrieb reinvestiert (negativ, `BUDGET_FOLLOW`). Beides nur für eine Saison, nie in Gehaltsrahmen oder Sponsorenplanung (sonst schaukelt es sich auf).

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

Stand Deployment 1, 6 Saisons:

| | Ergebnis Ø (% der Einnahmen) | Personal | Verwaltung |
|---|---|---|---|
| Liga 1 | −1 bis +3 % | 57–61 % | 24–30 % |
| Liga 2 | ≈ 5–6 % (Saison 1: 10 %) | 54–60 % | 18–25 % |
| Liga 3 | ≈ 5–9 % (Saison 1: 15 %) | 44–54 % | 15–23 % |

Sanierungsfälle 0–8 je Sommer, 1 Zwangsabstieg in 6 Saisons, keine Insolvenz. Liga 3 zerfällt in reiche und arme Vereine (bis 11 von 26 im Minus bei Ø +5 %) – wird mit Marktwert und Etat aus Einnahmen (Deployment 2) angegangen.
