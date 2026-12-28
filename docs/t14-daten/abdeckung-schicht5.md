# T-14 Schicht 5 – Abdeckungsliste „Kader und Markt“ (Fassung 2, 24.12.2026, nach K-22)

Fassung 1 (23.12.2026) beschrieb das Spiel vor der KI-Überarbeitung. Diese Fassung ist an K-22 angepasst (Zweig `k22-ki`, Entscheidungen L1–L29 in
`docs/ki-ueberarbeitung-leitfaden.md`), aus dem Code gelesen, **noch nichts gerechnet**. Alle Bänder mit „Vorschlag“ entscheidet Matthias (Abschnitt E),
DEL-Zahlen für Liga 1: `kader-markt-del.md` (24.12.2026), danach Gegenprüfung durch einen zweiten Chat („Was fehlt?“).

**Was sich gegenüber Fassung 1 ändert:** neuer Abschnitt K (26 Zeilen für die neuen Regeln) · A1, A4, A8–A11, A13, A20, A24, A25 umgeschrieben · A9 entfällt ·
C1, C2, C5, C6 durch K-22 überholt · E1 und E5 mit neuen Vorschlägen.

- **Art:** **DEL** = Band aus echten Zahlen (nur Liga 1 = DEL, E4), Recherche offen · **Design** = beschlossenes Ziel bzw. Entscheidung offen (E…) ·
  **genau** = Regel, muss immer stimmen · **ohne Ziel (V)** = Vorschlag „ohne Ziel“, Matthias entscheidet gesammelt (E10).
- **Heute** = Lauf S4-L2 (8 Welten × 11 Saisons, Code ff203f9), Liga 1 / 2 / 3; „–“ = nicht im Bericht.
- **Messung:** **B** = steht im Bericht · **R** = aus vorhandenen Rohdaten oder Endwelten von S4-L2 ableitbar, Auswertung fehlt · **F** = neuer Messfühler ·
  **S** = Standbild · **T** = Test am Code.

## A Mechanismen (Stellschrauben-Gruppen)

### A-I Gehaltsrahmen und freies Geld (O-58, O-92, O-27, O-98)

| # | Mechanismus | Stellschrauben | Kennzahl | Band | Art | Heute | Messung |
|---|---|---|---|---|---|---|---|
| A1 | Nutzung des Spielerbudgets (`plan.players`, ersetzt den Gehaltsrahmen als Maßstab, E5.1 erledigt) | Budget aus dem Finanzplan (K12), Platzplan (K6, K7) | gebundene Gehälter ÷ Spielerbudget am 31. Juli und am 1. September, je Liga; höchster Wert | 90–100 % an beiden Tagen (ohne Umbuchung zu sehen: N10); über 105 %: K9, K49 | Design, E1 entschieden | alter Rahmen: 76 / 84 / 80 %, richtig gerechnet 78 / 88 / 89 % (C11) | F |
| A2 | wie A1 | wie A1 | Personalkosten-Anteil am Umsatz | 55–65 %; Liga 3 nach Lauf 1 neu | DEL, E1 entschieden | 59 / 53 / 47 % | B |
| A3 | Geld bleibt liegen | wie A1, `AI_MONEY.RESERVE` | Kontostand Saisonende, Median vom Umsatz | 5–20 % | Design | 27 / 20 / 10 % | B |
| A4 | Reiche gegen arme Vereine | wie A1 | Nutzung des Spielerbudgets: vier Reichste; dazu N10 | ab 85 % ab Saison 3 (vier Reichste, K38) | Design, E1 entschieden | alter Rahmen Liga 1 Rang 1 / 2 / 3 / 14: 55 / 62 / 69 / 91 % (S4-L1) | F |
| A5 | Reich und erfolglos | wie A1 | Vereine mit Konto über 30 % vom Umsatz ohne Playoffs in 2 Saisons | ≤ 5 % | Design | – | R |
| A6 | Rahmen kauft Stärke (O-27) | `SALARY.*` (Startpreise), `SALARY_MARKET`, A8–A10 | Rahmen +15 % → Stärke, aus dem Hauptlauf (Steigung Budget gegen Stärke je Liga, je Welt und Saison); gepaart nur, wenn darunter | seit A-107: +15 % Budget ≥ 3 Punkte auf 52 Spiele; Stärke nur zeigen | Design, E2 entschieden | +0,02 bis +0,29 (alt) | F; bei Bedarf `simlab verein` |
| A7 | Finanzielle Spreizung über die Jahre (O-98) | A1, Preisgelder (Schicht 6) | Etat und Spielergehälter reichster ÷ ärmster je Liga und Saison; Verlauf: Platz 2–5 gegen die letzten fünf vor dem Letzten, je Staffel (A-127) | Etat ≤ 3,5; Gehälter ≤ 4; letzte Saison höchstens +10 % gegen Saison 3 | Design, E3 entschieden | Start 3,2 / 3,2 / 3,5; Verlauf – | R |

### A-II Kaderplanung der KI

| # | Mechanismus | Stellschrauben | Kennzahl | Band | Art | Heute | Messung |
|---|---|---|---|---|---|---|---|
| A8 | Offene Plätze nach Plan füllen (ersetzt Lücken und Aufrüsten) | `SLOT_PLAN.*`; mit Plan **ohne Wirkung:** `UPGRADE_FROM_ROOM`, `UPGRADE_STEP`, `UPGRADES_MAX`, `ROOM_VALUE`, `SQUAD.SLOT_RESERVE` | siehe K7; Grund, warum ein Platz offen bleibt | ohne Ziel (V), Diagnose zu K7 | ohne Ziel (V) | – | F |
| A9 | ~~Tausch im Sommer bei vollem Kader~~ | **entfällt**, ersetzt durch den Aufhebungsvertrag (K19) | – | – | – | – | – |
| A10 | Laufende Verträge ersetzen (O-58) | jetzt vorhanden (L25, L26) | siehe K19 | siehe K19 | Design | – | F |
| A11 | Gebote und Nachbessern | `SLOT_PLAN.OFFERS_WEEK`, `TRIES`, `RAISE`, `SQUAD.MAX_CONTRACT`; mit K-22 **ohne Wirkung:** `BID_MAX`, `PAY_FACTOR`, `SQUAD.RAISES`, `PRE_SHARE` (N8) | je Platz und Sommer einmal der letzte Grund, Zahl der vergeblichen Wochen daneben; Ablehnungen getrennt | ohne Ziel (V); „Budget“ darf nicht der häufigste Grund bleiben | Design, E10 entschieden, Ergebnis melden | „Budget“ rund 12.900 je Welt und Saison (C6) | B, F |
| A12 | Kadergröße und Positionen (Rest O-57) | `TARGET` 14/9/2, `CUT_KEEP` 13/8/2, `GROUP_MAX` 18/10/4, `DEPTH_EXTRA`, `maxRoster` 28 | Kadergröße Ø (ohne abgegebene Förderspieler); F / D / G je Verein; Vereinswochen unter der Mindestbesetzung | Liga 1: Ø 24–28 Spieler im September; Positionen ohne Ziel; Liga 2, 3 ohne Ziel (E4); unter Mindestbesetzung 0 | DEL + genau | Liga 3 26,0; Liga 1, 2 – | B (L3), R |
| A13 | Ersatz für Abgänge in der Saison (O-90) | Ereignis `lageFreigabe`, `TROUBLE_RELEASE`, `PROTECT_TOP`, `REPLACE_WITHIN`, `REPLACE_TRIES`; neu: der endgültige Plan füllt frei gewordene Plätze auch in der Saison, solange Budget da ist und die Eskalationsstufe 0 ist | Stammspieler, die in der Saison gehen; davon binnen 6 Wochen ersetzt; ohne Ersatz: Grund je Abgang; nach Wechselschluss und in Sparstufe oder Sanierung getrennt mit Fallzahl | ab 80 % derer, für die ein passender Vereinsloser da war und der Verein suchen durfte (Entscheidung 4) | Design, E5 entschieden | Einzelfall Hamburg 2031 (Kader 29 → 23) | R, F |
| A14 | Eigene Spieler verlängern (A-32) | `HOMEGROWN_DISCOUNT`, `BOND.UTIL_*`, `YOUNG.FIRST_TALK_UNTIL`, Vorplanung `LEAD_DATES` | Verlängerungen je Welt und Saison; Anteil der Auslaufenden, die bleiben | Liga 1: ohne Ziel, melden; Liga 2, 3 ohne Ziel (E4) | DEL, nur beobachten (P-14) | 218 Zusagen zu Gesprächen je Welt und Saison (C7) | F |
| A15 | Umbruch | wie A8, A14, A16 | Neuzugänge je Verein und Sommer | Liga 1: Ligaschnitt 6–10; Liga 2, 3 ohne Ziel (E4) | DEL | – | R |
| A16 | Vertragslaufzeiten | `contractYears` (Zeithorizont, Absicherung) | Anteil 1 / 2 / 3+ Jahre | Liga 1: ohne Ziel, immer melden; Liga 2, 3 ohne Ziel (E4) | DEL | – | R (`bis`) |
| A17 | Klauseln und Prämien | `RELEGATION_CUT`, `wantsRelegationClause`, `LEAGUE_CLAUSE_FROM`, `FINE.BONUS_*`, `FINE.START_CLAUSE_*`, `OUTLOOK` | Verträge mit Klausel; Prämientabelle gegen Messung | Tabelle ≤ 10 Punkte auf Rang 1–4 (E4.12), Rest ohne Ziel (V) | Design | Tabelle im Ziel; je Welt und Saison 370 Abstiegsklauseln, 229 Ligaverträge | B |
| A18 | Spielertypen und Stars (O-83, K8.5) | A8–A11, Importregel, `STRONG_IMPORTS` | a) Ø Punkte Top 10 · 50+ · 20+ Tore; b) Stars (ab 13) je Verein: höchster Verein, Anteil der drei reichsten und der drei mit den meisten Stars; c) Preis je Typ über die Jahre ≤ 1,5× | a) Bänder Schicht 2; b) ohne Ziel im ersten Lauf (E6); c) ≤ 1,5× | DEL / Design | a) Top 10 58 / 61 / 56 | B, R, S |

### A-III Preise

| # | Mechanismus | Stellschrauben | Kennzahl | Band | Art | Heute | Messung |
|---|---|---|---|---|---|---|---|
| A19 | Gehaltsniveau je Rolle | `SALARY.*`, `ANCHORS`, `TOP_SLOPE`, `LO_FACTOR`, `MID_CURVE` | Gehalt Spitze / Stamm / Ergänzung je Liga | Liga 1: ohne Ziel, immer melden; Stand nach 10–12 Saisons entscheidet (K53); Liga 2, 3 ohne Ziel (E4) (Quellen dünn) | DEL (Schätzung) | – | R |
| A20 | Preisverlauf über die Jahre | `BASE_PRICE.YEAR_SHARE`, `FULL_DEALS`, `WIDEN_MAX` (K1); mit K-22 **ohne Wirkung:** `STEP_MAX`, `SENS`, `DEAL_PULL`, `SMOOTH` | Preis je Stärkeband (9, 11, 13), für deutsche Stürmer, Verteidiger, Torhüter und ausländische Stürmer, letzte Saison ÷ Saison 3, geteilt durch dieselbe Änderung des Spielerbudgets je Liga, beide vom selben 1. September | 0,8–1,25 | Design, E7 entschieden | alte Preisformel, nur 8,5–9,5: 31 → 14 / 31 → 15 / 29 → 14 T€ | F |
| A21 | Torhüter (O-80) | `SALARY_MARKET` je Positionsgruppe, Auswahlwert der KI | Wirkung je € aus Basispreisen (Forderung, nicht bezahltes Gehalt), Torhüter ÷ Stürmer | ≤ 2,0× ab Saison 3 (A-110) | Design, E8 entschieden | 1,5–2,3× (19.12.) | S (`t14-preis.ts`) |
| A22 | Junge Deutsche | `POTENTIAL_EXP`, U23-Regel | Gehalt junger Deutscher (Stärke 10–12) ÷ beste Jahre | ohne Ziel (V), melden über 130 % | ohne Ziel (V) | 117 % | B |
| A23 | Ausländer | `ABROAD_TOP_SHARE`, `ABROAD_SLOPE`, `STRONG_IMPORTS`, `importSlots` 11/6/4 | Ausländer je Kader und je Aufgebot; Gehalt gegen Deutsche gleicher Stärke | Liga 1: nie über 11 im Kader, 9 je Spiel, sonst ohne Ziel; Liga 2, 3 ohne Ziel (E4); nie über dem Limit | DEL + genau | Liga 3: 11 % Ausländer im Kader | R, T |
| A24 | Vereinslose | `BASE_PRICE.FLOOR`, `LEAVE_MONTHS`, `YOUNG.LEAVE_AGE` (K3) | Vereinslose ab Stärke 11 zum Saisonstart | ohne Ziel, Verlauf über die Jahre zeigen; Aufhebungsverträge erhöhen die Zahl | ohne Ziel (E9) | 14,3 je Welt | B |
| A25 | Nachschub im Sommer | Nachwuchs der KI, Rückkehrer, `gapFillers` (nur echte Lücken × Bereitschaft), `STRONG_IMPORTS`; mit K-22 **ohne Wirkung:** `POOL_BUFFER`, `FRESH_BY_NEED` | Zugänge und Abgänge der Welt je Saison, nach Quelle | siehe K4 | Design | Testwelt 1. Sommer: 188 → 162 neue Spieler | F |

### A-IV Entscheidung der Spieler

| # | Mechanismus | Stellschrauben | Kennzahl | Band | Art | Heute | Messung |
|---|---|---|---|---|---|---|---|
| A26 | Nutzen eines Angebots | `UTILITY.*`, `PREFS`, `PERK_VALUE`, `MARKET_TRAITS`, `CALM_OFFER`, `BEST_FRIEND_OFFER`, `HORIZON_WEIGHT`, `GROWTH` | Gründe der Wahl (Geld, Rolle, Sport, Treue …): Anteil am Ausschlag | kein Grund über 60 %, E10 entschieden, Ergebnis melden | Design | – | F |
| A27 | Wechsel in tiefere Ligen | `STEP_DOWN`, `STEP_DOWN_MAX_AGE`, `PRESTIGE_DOWN` | Spieler ab 12,5 unter 30, die tiefer gehen, je Sommer | ≤ 1 (M-03) | Design, E9 entschieden | 3,8 (im Bericht nur „Info“) | B |
| A28 | Aufstieg der Besten | `CAP_WISH`, `CAP_WISH_SPORT`, Ausstiegsklausel | Spieler über der Ligagrenze, die bleiben | ohne Ziel (V) | ohne Ziel (V) | – | R |
| A29 | Wechselwünsche (Grundlinie Schicht 3) | `BOND.WISH` | Wechselwünsche je Verein | ohne Ziel; Ausreißer über 20 melden (O-65) | ohne Ziel (E3.9) | 1,3 / 2,1 / 1,7 (S3-L4) | B |

### A-V Junge Deutsche und Förderlizenz (K-18)

| # | Mechanismus | Stellschrauben | Kennzahl | Band | Art | Heute | Messung |
|---|---|---|---|---|---|---|---|
| A30 | U23-Regel | `YOUNG.SLOTS`, `TARGET_*`, `FILL_*` | Pflichtplätze mit Vertragsspielern; Platzhalter | Regel genau; Platzhalter ≤ 5 % | genau + Design, E10 entschieden, Ergebnis melden | 99,4 / 98,3 % | B |
| A31 | Anteil Junger | wie A30, `YOUNG_BONUS` | U23 im Kader je Verein; Eiszeit der U23 | Liga 1: ohne Ziel; Liga 2 ohne Ziel (E4) | DEL | 5,2 / 6,7; Eiszeit nur eigene 2,7 / 3,9 / 2,4 % | B |
| A32 | Drei Reihen gegen Platzhalter (O-33) | `LINE_COST`, `FILL_GAP`, `STANDARD_PENALTY` | Spiele mit drei Reihen wegen leerer Plätze; Strategie „nur Gehälter“ gegen Standard (A-06) | nie besser als Standard | Design | 0 / 0,1 %; Strategie-Lauf alt | B, Strategie-Lauf |
| A33 | Vereinslose junge Deutsche (O-47) | `KEEP_*`, `LEAVE_AGE`, A24 | Stärke 9 bis unter 11 je Welt | ≤ 2 | Design | 3,1 | B |
| A34 | Übernahme und Erstverhandlungsrecht | `KEEP_YEAR_GAIN`, `KEEP_POINT_EURO`, `KEEP_MAX`, `FIRST_TALK_UNTIL` | Eigengewächse im letzten Jahr, die bleiben | ohne Ziel (V) | ohne Ziel (V) | 32 / 21 / 16 % | B |
| A35 | Ausbildungsentschädigung | `FEE_*` | Zahlungen je Liga; Ertrag gegen Kosten der Akademie | ohne Ziel (V); Ertrag → Schicht 6 | ohne Ziel (V) | 142 / 52 / 47 T€; Ertrag 0,69 / 0,53 / 0,12 | B |
| A36 | Kooperation und Förderlizenz | `COOP_*` | Förderspieler, Rückrufe, gebrochene Zusagen | ohne Ziel (V); A-46 nach dem Lauf (E11) | ohne Ziel (V) | 5,0 / 0,7 geschickt je Saison; Rückrufe 52 % | B |

### A-VI Staff-Markt

| # | Mechanismus | Stellschrauben | Kennzahl | Band | Art | Heute | Messung |
|---|---|---|---|---|---|---|---|
| A37 | Preis und Güte | `STAFF_QUALITY`, `SALARY_POWER_ROLE`, `STAFF_TERM_DISCOUNT`, `COACH_CHANGE.SALARY` | Staff-Anteil am Rahmen; Können je Rolle und Liga | ohne Ziel (V); O-61 bestätigt | ohne Ziel (V) | 13 / 21 / 24 % der Personalsumme (aus dem Geldfluss) | B, S |
| A38 | Spitzentrainer für kleine Ligen (O-91) | **keine Regel**: `hireStaff` prüft nur Stelle und Höchstzahl (C4) | bester Cheftrainer, den ein Verein der Liga 2 / 3 holen kann, gegen Ø seiner Liga | **E12** | Design | Liga 2: Können 16 für 324 T€ | S |
| A39 | Freie Leute (O-93) | `STAFF_POOL`, `ensureStaff` | freie Cheftrainer und übrige Rollen (beide als Kurve) je Saison | stabil (± 2 über 10 Saisons), Vorschlag **E12** | Design | 22 → 34 in sieben Saisons (C3) | F (Zähler) |

### A-VII Nur für den Manager-Verein

| # | Mechanismus | Stellschrauben | Kennzahl | Band | Art | Heute | Messung |
|---|---|---|---|---|---|---|---|
| A40 | Berater-Anrufe und Tryout | `AGENTS.*` | Wirkung je € der Geheimtipps im Mittel gegen den Markt | im Mittel nicht besser als der Markt, E10 entschieden, Ergebnis melden | Design | 1,00 seit O-101 (`k22-ki`), vorher 1,11 | S |
| A41 | Transferfenster | `TRANSFER_WINDOW` | Termine stimmen überall | genau | genau | Tests aus Schicht 4 | T |

### A-VIII Nachmessen aus Schicht 3 und 4 (im ersten Welt-Lauf)

| # | Kennzahl | Band | Heute |
|---|---|---|---|
| A42 | Jobgefahr nach E4.25 | 10–25 % | 15 / 26 / 30 %; gerechnet 14 / 25 / 28–29 % |
| A43 | Gekippte Vereine ohne neue Krise, Liga 3 | ab 70 % | 51 % |
| A44 | Playoff-Überraschungen (A8 Schicht 4) | 20–30 / 22–34 / 22–34 % | 31 / 37 / 33 % |
| A45 | Titelchance, `OUTLOOK` | ≤ 10 Punkte auf Rang 1–4 | im Ziel; nach Änderung am Rahmen neu |
| A46 | Würfeltabelle: klare Siege (3+ Tore) | Test über 30 % | 29,6 % in einer Liga; Ursache klären, Test bleibt |
| A47 | Wirtschaft nach Änderung am Rahmen: Überschuss, Verlust, Minus | 1–3 % · ≤ 50 % · ≤ 25 % | 4,4 / 2,1 / 1,2 % · 40 / 42 / 51 % · 2 / 3 / 9 % |
| A48 | Krisen je Liga nach Änderung an O-90 | Bänder Schicht 3 | S4-L2, Bericht Schicht 3 |

## K Neue Regeln aus K-22

Jede Gruppe in `config/k22.ts` und jede Entscheidung L2–L29 hat hier eine Zeile. „Heute“ gibt es nur, wo Startwelt oder Testsommer schon Zahlen liefern.
Bänder sind **Vorschläge**, Entscheidung gesammelt in E1 und E13.

### K-I Preise und Abgang (L2–L6, L9, L27)

| # | Mechanismus | Stellschrauben | Kennzahl | Band | Heute | Messung |
|---|---|---|---|---|---|---|
| K1 | Basispreis folgt den Abschlüssen | `BASE_PRICE.YEAR_SHARE`, `FULL_DEALS`, `WIDEN_MAX`, `SALARY.*` (Start) | Abschluss ÷ Basispreis, Median je Liga; Verlauf in A20 | 0,9–1,1 | – | F |
| K2 | Forderung sinkt ohne Angebot | `FLOOR`, `EXPIRING_FROM_MONTH`, `ASK_DROP`; dazu `SALARY_MARKET.EARLY_EXIT_*` (N6: schwache Vereinslose senken 10 statt 5 % im Monat, wirkt auch auf K3) | Anteil der Abschlüsse bei höchstens 80 % des Basispreises; Abschlüsse je Monat | höchstens 25 %; Monate ohne Ziel | – | F |
| K3 | Karriereende, Ausland, Rückkehr | `LEAVE_MONTHS`, `RETIRE_AGE`, `ABROAD_MAX_YEARS`, `SIGNAL_WIDTH` | Abgänge je Saison nach Art; Anteil Rückkehrer | ohne Ziel, aber jede Art kommt vor | – | F |
| K4 | **Bestand der Welt** (O-99) | K3, K5, A25, `YOUTH.SIZE` | Spieler je Stärkeband 7–8, 9–10, 11–12, ab 13: letzte Saison ÷ Saison 3 (Einschwingen zählt nicht mit, Prüfbericht 3 Fund 4) | 0,9–1,1 | alt: Stärke 9–10 509 → 777 (1,53) | F |
| K5 | Talente ohne Vertrag hören auf | `TALENT_EXIT.*` | Talente je Sommer: übernommen, anderer Verein, aufgehört; 5-Sterne-Talente ohne Verein | ohne Ziel; keine 5-Sterne-Talente weg (genau) | Testwelt: 25 von 28 weg (eine Liga) | F |

### K-II Finanz- und Platzplan (L8, L10–L14, L19)

| # | Mechanismus | Stellschrauben | Kennzahl | Band | Heute | Messung |
|---|---|---|---|---|---|---|
| K6 | Plan gegen Ergebnis: Stärke | `SLOT_PLAN.OFFSET`, `RANGE` | Kaderstärke im September minus geplante Stärke, Ø und schwächstes Zehntel | Ø −0,3 bis +0,3; Zehntel ab −1,0 | – | F |
| K7 | Gerüst zuerst, Ergänzung zuletzt (L7) | `TIER`, `FINAL_FROM`, Phasentermine | belegte Plätze am 1. September; Gerüst belegt zum Saisonende | ab 97 % (rund 24 von 25); Gerüst ab 85 % | Testwelt Gerüst über 85 % | F |
| K8 | Planziel | L10, L19, `PLAN.GOAL_RANKS` | Wunschziel, Planziel, erreichtes Ziel je Liga: Verteilung | Ziel erreicht 40–60 % (E4.8); Verteilung ohne Ziel | 57 / 58 / 58 % (alt) | B, F |
| K9 | **Ziel sinkt nach den Verpflichtungen** (Fall Lindau) | Zeitpunkt Phase III, Einnahmenplan | Vereine, die Mitte August das Ziel senken; Vereine über 105 % Budget am 1. September | höchstens 20 %; höchstens 5 % | Testwelt: 1 von 14 über 105 % | F |
| K10 | Profile Stars, Breite, ausgewogen | `SLOT_PLAN.SPREAD` | Tabellenplatz minus Budgetrang, Ø je Vereinstyp | jeder Typ −1,5 bis +1,5 | – | F |
| K11 | Notplan unter Klassenerhalt | `WEAKER_STEP`, `WEAKER_MAX` | Saisons mit abgehängtem Verein: Kader im September mindestens 1,0 Stärkepunkte unter dem Schnitt der fünf schwächsten anderen der Staffel (`ksBehind`, A-128) | höchstens 25 % | – | F |
| K12 | **Trifft der Finanzplan zu?** | `moneyPlan`: sichere, erwartete, riskante Einnahmen (L13), Reserve (L14), `ONE_OFF_YEARS`, `BUILD_RATE` | Kontostand am Saisonende minus Plan (`planEnd`), in % vom Umsatz: Median, unteres Zehntel | Median −3 bis +3 %; Zehntel ab −12 % | – | F |
| K13 | Reserve aus dem Stresstest | `lead.lower`, Stresstest | Vereine unter ihrer Untergrenze am Saisonende; Vereinsmonate in Eskalationsstufe 2 oder höher | unter der Untergrenze höchstens 40 %, im Minus höchstens 20 %; Stufe ≥ 2 nicht mehr als `k22-aus` im selben Lauf (dort bleiben einige feste Regeln neu, der Bericht nennt sie, B-45) (Prüfbericht 3 Fund 2 und 3) | – | F, B |

### K-III Einnahmen (L20–L24)

| # | Mechanismus | Stellschrauben | Kennzahl | Band | Heute | Messung |
|---|---|---|---|---|---|---|
| K14 | Schere der Einnahmen, Liga 1 (L15) | `MARKET_VALUE.SPREAD` | vier reichste ÷ vier ärmste; reichster Verein | bis 2,3 zu 1; Spitze rund 20 Mio. € (17–23) | Startwelt 2,06 zu 1; 16,9 / 8,2 Mio. € | F |
| K15 | Erfolg bei Sponsoren gegen das Saisonziel | `GOAL_STEP`, `GOAL_MAX` | Faktor je Liga im Schnitt, je Saison und nach Einnahmen gewichtet (treibt die Regel das Geld der ganzen Liga?) | 0,97–1,03 | – (Verdacht: Meister zählt immer mindestens +1, kein Gegenstück unten) | F |
| K16 | Sponsorenboni nach Chance | `FINE.TOP6_CHANCE`, `CALC.SPONSOR_ACTIONS`, `OUTLOOK` | geplante ÷ gebuchte Boni je Liga | 0,9–1,1 | – | F |
| K17 | Mäzen zahlt nur nach Bedarf | L21, L24, `BACKER.*` | Anteil der Mäzenvereine mit Zuschuss, Betrag; Mäzene, die aussteigen | ohne Ziel; Ausstieg höchstens 1 je Welt in 10 Saisons (wie P-06) | Startwelten: niemand zahlt; alt Ø 1,9 / 0,4 / 0,2 Mio. € | B, F |
| K18 | **Halten Mäzenvereine ohne Zuschuss durch?** | wie K17 | Anteil der Vereinsmonate in Stufe 2 oder höher: Mäzenvereine in Saisons ohne Zuschuss gegen Vereine ohne Mäzen | höchstens 5 Punkte schlechter | – | F |

### K-IV Markt, Überschuss, Personal (L16, L17, L25, L26)

| # | Mechanismus | Stellschrauben | Kennzahl | Band | Heute | Messung |
|---|---|---|---|---|---|---|
| K19 | Aufhebungsvertrag der KI | `UPGRADE_MARGIN`, `RELEASE_FEE_FORCED`, `CRED_NEGOTIATED` | a) Aufhebungen je Verein und Sommer; b) Stärke des neuen minus Stärke des alten Spielers auf dem Platz; c) Abfindungen in % der Personalkosten; d) Rückkehr zum selben Verein | a) ohne Ziel; b) Ø ab +0,5; c) höchstens 2 %; d) 0 (genau) | Testwelt: 14 bei 7 von 14 Vereinen; Krefeld fünf Abfindungen für +0,12 | F |
| K25 | **Absteiger im ersten Jahr** (L28, L29) | `DANGER_FROM_MONTH`, `DANGER_PLACES`, `LEAGUE_CLAUSE_FROM`, `SQUAD.RELEGATION_CUT` | a) Gehälter der Bleibenden ÷ neues Spielerbudget im Mai; b) belegte Plätze am 1. September; c) Tabellenplatz im ersten Jahr (Ø, bester, schlechtester); dazu N4; d) Absteiger in Eskalationsstufe 2 oder höher; e) gebrochene Regel: ungültige Verträge nach dem 1. August; f) gebrochene Regel: neue Gebote ohne Ligavertrag aus Abstiegsgefahr, auch nach der Hauptrunde (A-94) | a) höchstens 100 % bei 80 % der Absteiger; b) ab 24; c) ohne Ziel; d) höchstens 20 %; e), f) 0 (genau) | – | F |
| K26 | Preis der Absicherung: bekommen Bedrohte noch Spieler? | wie K25 | Abschlüsse je Gebot für die neue Saison, ab November bis zum Saisonende: am Tag des Gebots auf den letzten drei Plätzen gegen den Rest der Liga | mindestens halb so hoch | – | F |
| K27 | **Saisonziel aus Anspruch, Geld und Kader** (L34) | `GOAL_WEIGHTS`, `PLAN.GOAL_RANKS` | a) Ziel erreicht je Liga (E4.8 neu messen); b) endgültiges Ziel gegen das im Mai verkündete Planziel; c) Jobgefahr und Trainerwechsel (hängen am Ziel) | a) 40–60 %; b) tiefer höchstens 30 %; c) Bänder aus Schicht 3 und 4 | – | F |
| K28 | Verfehltes Planziel kostet Vertrauen (L35) | `LEAD.PLAN_MISS` | Ø Abzug je Verein und Saison, gemessen am Vertrauen; Vereine mit −6 oder mehr | Ø höchstens 1,5; höchstens 10 % | – | F |
| K29 | **Austausch: erst Zusage, dann Aufhebung** (L30, L36) | `UPGRADE_MARGIN`, `RANGE`, `RELEASE_FEE_FORCED`, `OFFERS_WEEK` | a) geplante und vollzogene Austausche je Liga und Sommer; b) Stärkegewinn; c) Aufhebung ohne Zusage | a) mindestens die Hälfte vollzogen; b) Ø ab 1,0; c) 0 (genau) | – | F |
| K30 | **Budget genutzt** | alle Preis- und Planwerte | Gehälter ÷ Spielerbudget am 31. Juli und 1. September je Liga und Saison (steigt der Anteil, wenn die Basispreise folgen?) | 90–100 % ab Saison 3 | Testsommer 78 % (eine Liga, erste Saison) | F |
| K31 | **Kommen Gebote ans Ziel?** (L8, L33, L37) | `SLOT_PLAN.RAISE`, `OFFERS_WEEK`, `TRIES`, `DECISION.*` | a) Zusagen ÷ Gebote je Monat; b) Gebote, die am 1. August verfallen; c) Zusagen über dem „bis“; d) Spieler, die erst der Saisonwechsel automatisch zuteilt; davon ohne offenen Platz im Plan und Notfall-Nachwuchs eigens | a) ohne Ziel; b) höchstens 5 %; c) seit 25.12. ohne Ziel (L47 erlaubt bessere Spieler); dafür Preis gegen Marktpreis des Spielers: über 25 % höchstens 15 %, über dem Doppelten höchstens 1 %; d) höchstens 1 je Verein (L38), Absteiger als eigene Zeile, keiner über dem „bis“ | Testwelt: c) 1 von 82; d) 24 bei 14 Vereinen (vor L38) | F |
| K32 | **Bietertypen und Mehrwert** (L41, L47) | `BID_SHARE`, `SQUAD.MAX_CONTRACT`, `RAISE`, `LEAD.TASK_BELOW` | a) Vereine je Typ; b) Gehalt ÷ Basispreis je Stärke und Typ; c) Preise der Topspieler (A20); d) Platz gegen Budgetrang je Typ (K10); e) höchstes neues Einzelgehalt in % vom Spielerbudget der Saison, für die der Vertrag gilt; f) Mehrjahresverträge über dem dauerhaften Geld | a), b) ohne Ziel, b) höher bei hitzig; e) Verträge über 20 % höchstens 1 % der neuen Verträge, höchster Wert nur gemeldet (Prüfbericht 3 Fund 4); f) 0 (genau) | Testwelt: 6 von 88 Zusagen über „bis“, höchstens 8 % | F |
| K33 | **Ersatz bei langem Ausfall** (L39) | `REQUEST_OUT_DAYS`, `REQUEST_STARTERS`, `REQUEST_MARGIN` | a) lange Ausfälle von Stammspielern mit Ersatz in 4 Wochen; b) Kosten der Anträge in % vom Umsatz; c) Vereine in Stufe 1 oder höher gegen Vergleichsstand | a) ohne Ziel; b) höchstens 3 %; c) höchstens +5 Punkte gegen `k22-aus` im selben Lauf | Testwelt: Anträge 0,90 → 0,98 Mio. €, Stufe ≥ 1 5 → 6 von 14 | F |
| K34 | **Sponsoren nach Ligawechsel** (L42) | `SPON.CLAUSE_BY_TYPE`, `PROMOTION.PHASE`, `MARKET_VALUE.LEAGUE_BASE` | Budget im Mai ÷ Budget am 1. August: Auf- und Absteiger getrennt; Absteiger in Stufe 2 oder Sanierung im ersten Jahr (K25 d) | 0,7–1,1; K25 | gestellter Sommer: Absteiger 0,64 / 0,48, Aufsteiger 1,05 / 0,78 | F |
| K35 | **Maximum aus dem Budget und seine Folge** (L43, L45) | `GOAL_BUFFER`, `RANGE`, `UPGRADE_MARGIN` | a) Budget genutzt (K30); b) Gehälter reichster ÷ ärmster Verein je Liga und Saison; c) Preise der Topspieler (A20); d) Konto der vier Reichsten | b) höchstens 4 : 1, letzte Saison höchstens +10 % gegen Saison 3 (E3); d) kein Anstieg über 5 Saisons (Konto der vier Reichsten vom Umsatz, braucht 8 Saisons) | gestellter Sommer 4,6 / 2,7 / 3,8 : 1; vorher (eine Liga, 10 Saisons) 1,9 : 1 | F |
| K36 | **Anteile nach Lage** (L44) | `SURPLUS_SHARE` | a) Verteilung der Lagen; b) Geld je Topf; c) Ausgaben der Titelkandidaten für Halle, Geschäftsstelle, Nachwuchs | a), b) ohne Ziel; c) über 0 außerhalb der Dynastie | – | F |
| K37 | **Dynastie** (L46) | `DYNASTY.*` | a) Zahl und Länge je Liga; b) verschiedene Meister in 10 Saisons; c) Vertrauensabzug und Entlassungen | a) höchstens 1 zugleich je Liga im Schnitt; b) in 10 Saisons Liga 1 mindestens 3, Liga 2 mindestens 5, Liga 3 ohne Ziel (Matthias 24.12.2026, nach Recherche); c) Jobgefahr im Band | Prüf-Chat vor Fund 9: 3 Meister in 10 Saisons | F |
| K38 | **Je Liga:** **Kommt das Geld der Reichen an?** (Fund 10, L47) | `BID_SHARE`, `ONE_OFF_YEARS` | je Liga und Saison: Budget genutzt der vier Reichsten, der mittleren und der kleinen Vereine; Konto ÷ Obergrenze; Anteil der Spieler ab 12 bei den vier Reichsten; geplante gegen erreichte Stärke | Reiche ab 85 % ab Saison 3 (E1); sonst Einnahmen oben senken | eine Liga, 10 Saisons vor L47: Reichste 52 %, kleine 84–92 % | F |
| K39 | **Letzte Runde** (L48–L51) | `CLEAR_OFFERS`, `FINAL_CLUBS`, `AHEAD`, `FINAL_RAISE` | a) Abschlüsse ab Stärke 12 mit mindestens 2 Bietern (am Ende noch dabei; alle Bieter stehen daneben); b) Gehalt ÷ Forderung bei 1, 2, 3 Angeboten; c) letzte Gebote je Bietertyp und Stufe, Aussteiger; d) Preise Stärke 11 und 13 über die Jahre | a) über die Hälfte; b), c) ohne Ziel; d) wie A20 | Wegwerf-Test Prüf-Chat: a) 131 von 240; b) 0,98 / 1,25 / 1,43; d) Stärke 11 rund +60 % in 10 Jahren, ungeklärt | F |
| K40 | **Je Liga:** **Plan mit verfügbaren Spielern** (L52) | – (Regel) | a) geplante gegen erreichte Stärke; b) Rest im September; c) Ausgaben je Topf; d) Einnahmen der vier Reichsten über die Jahre; e) Planziele je Stufe im Mai (Titelanwärter) | a) wie K6 (Ø höchstens 0,3 daneben); d) Trend nach E3; übrige ohne Ziel | Ludwigshafen im Mai 13,0 → 11,9 geplant; Titelziele im Mai 2 → 1 (ein Sommer) | F |
| K41 | **Je Liga:** **Zweite Verteilung im August** (L53) | `SURPLUS_SHARE`, `FINAL_FROM` | a) Spielerbudget genutzt am 31. Juli und im September; b) übriges Geld im September je Verein; c) im August verteilt je Topf; d) Nachwuchsniveau und Einnahmen der vier Reichsten gegen den Ligaschnitt über die Jahre; e) Sprung des Budgets von Mai bis August (lernt der Plan?) | a) 90–100 % an beiden Tagen (E1); b) höchstens 5 % des Spielerbudgets je Liga (E1); e) sinkt über die Jahre; übrige ohne Ziel | ein Sommer: 93 % / 94 %; übrig 1,17 Mio. €; verteilt 1,86 Mio. € | F |
| K42 | **Nachwuchs: Ausbau und Stilllegung** (L54) | `AI_CUT_FROM`, `MOTHBALL` | a) Ausbau und Kürzung in beiden Richtungen innerhalb von zwei Jahren beim selben Verein; b) Raten für gestrichene Stufen; c) stillgelegte Stufen je Liga | a) höchstens 1 Verein je Liga und Saison; b) 0; c) ohne Ziel | Testsommer: 2 von 14 sparen | F |
| K43 | **Dauerkosten aus Einjahresgeld** (Ausnahme von L13) | – | Nachwuchs, Betriebsstufen und Raten, die aus Einjahresgeld bezahlt sind | ohne Ziel, beobachten | Mai in vier Welten 2,97 Mio. € bei 23 Vereinen (Prüfbericht 2) | F |
| K44 | **Das Jahr nach einem Ausbau** (L54) | – | Spielerbudget und Planziel gegen das Jahr davor | ohne Ziel | – | F |
| K45 | **Planziel gegen geplante Stärke** (L55) | `WEAKER_MAX` | Vereine, deren Plan mehr als 0,5 unter dem Bedarf ihres verkündeten Ziels liegt, in der Liga, in der sie dann spielen | 0; wer schon Klassenerhalt verkündet, zählt nicht | drei Startwelten: 6 von 162 | F |
| K46 | **Absteiger im Sommer** (L42, L55) | – | Budget von Mai bis August; wohin das Augustgeld geht | mehr in Kader als in Nachwuchs | – | F |
| K47 | **Letzte Runde und Fristen** (L49) | `AGAIN`, `LATEST` | a) Anteil, der in derselben Marktrunde wie das erste Gebot beginnt, je Monat; b) Stichtage ohne Zusage | a) ohne Ziel; b) höchstens 10 % | vor dem Umbau: 12. Juli 126 von 344, 19. Juli alle | F |
| K48 | **Mehr Spieler als Plätze nach einem Austausch** (L30, L51) | – | Zahl der Vereine | 0 | – | F |
| K49 | **Personal ÷ Rahmen am Saisonende** | – | Vereine über 105 %; im Rahmen zählen Nebenleistungen mit (`PERK_COST`, N7) | höchstens 5 % (E1) | K9 misst nur September | F |
| K50 | **Manager gegen KI** (L50, L53, L56) | – | a) Gehaltsrahmen gegen gleich große KI-Vereine nach dem 15. August; b) Fenster „Letzte Runde“ und „Noch kein Angebot“ je Saison | ohne Ziel | – | F |
| K51 | **Abschluss ÷ Basispreis** (L5) | `BID_SHARE`, `FINAL_RAISE` | je Stärke, Zahl der Bieter und Saison | **ohne Ziel** (Entscheidung 5): Ursache zu A20; Abgänge ohne Angebot stehen getrennt daneben | Verdacht Preisanstieg Stärke 11 | F |
| K52 | **Überschuss und Konto der vier Reichsten nach Mittelherkunft** (Matthias 24.12.2026) | alles in K-III, `ONE_OFF_YEARS`, `SURPLUS_SHARE` | je Liga und Saison, vier Vereine mit den höchsten Einnahmen gegen die Ligamitte: a) Überschuss und Konto am Saisonende in T€ und % vom Umsatz; b) Einnahmen je Quelle (Tickets und Dauerkarten je Platzkategorie, Playoffs, Catering, Fanshop, Sponsoren mit Boni, Medien, Nachwuchsförderung, Zuschüsse, Logen, Vermietung) und Vorsprung auf die Ligamitte je Quelle; c) Herkunft des Überschusses: Mehreinnahme gegen den Plan je Quelle, nicht genutztes Spielerbudget, Minderausgabe in den übrigen Kosten – Summe = Überschuss minus geplanter Überschuss (genau); d) Konto über die Jahre: Anfangsstand plus Summe aus c je Saison | a) Konto wächst nicht, Überschuss ohne Ziel (alle Vereine zusammen: 0–2 %, Prüfbericht 3 Fund 3); b), c), d) ohne Ziel | S4-L2, Liga 1 Top 4 der Tabelle: Einnahmen 20,2 Mio. €, davon Sponsoren 9,1; Mitte 15,8 und 7,3 | F; braucht A-87 (Zweig `t14-runde`) |
| K53 | **Preisverlauf je Stärkepunkt auf Monatsscheiben** (Matthias 24.12.2026) | `BASE_PRICE.YEAR_SHARE`, `FULL_DEALS`, `WIDEN_MAX`, `SALARY.*` (Startpreise) | Kurven über 12 Saisons: Basispreis je Stärke 7–14 in T€ und mit Start = 100; gegen das Spielerbudget je Liga; gezahlte Gehälter; sechs Spielergruppen bei Stärke 11 | ohne Ziel, immer vorlegen (Grenze für Stärke 9 / 11 / 13: A20) | – | F |
| K54 | **Zusatzpersonal: Plan gegen Saisonwechsel** (L17, L69, A-94) | `droppableStaff` | Gehälter der Zusatzstellen laut Plan am 31. Juli gegen bezahlt am 1. August: a) Vereine mit mehr als 10 % Abweichung; b) bezahlt ÷ geplant | a) höchstens 5 %; b) 0,95–1,05 (Vorschlag Bau-Chat) | Endwelt S5-L1b vor der Korrektur: 7 von 54 Vereinen | F |
| K20 | Überschuss: Lage und Töpfe | L16, Geduld, `AI_SURPLUS_MAX`, `MAX_ORDERS` | Überschuss je Topf (Kader, Halle/Geschäftsstelle, Nachwuchs, Prestige); nicht verwendeter Rest (Fehlbeträge getrennt, N3) | Aufteilung ohne Ziel; Rest wie E1 (höchstens 5 % des Spielerbudgets) | – | F |
| K21 | Eigenes Personalbudget | L17, `STAFF_QUALITY` | Staff-Anteil am Personal; Können je Rolle und Liga gegen Vergleichsstand | Können −0,5 bis +0,5 | 13 / 21 / 24 % (alt) | F |
| K22 | Abstand der Ligen und Startwelt | Startpreise vor der Planung, Rahmen kleiner | Durchschnittsstärke je Liga in Saison 1 gegen Vergleichsstand | −0,5 bis +0,5 | – | B |
| K23 | Geld der ganzen Liga | alles in K-III, Schicht 6 | Summe aller Konten je Liga: Veränderung je Saison in % vom Umsatz | 0–3 % | – | F |
| K24 | Gleiche Regeln für den Manager-Verein | L18, L26 | Budgets, Aufhebungsvertrag, Talente wie bei der KI | genau | Tests grün; **Knopf im Browser nicht angesehen** | T, Bildschirmfoto |

### K-V Zeilen aus der Gegenprüfung (24.12.2026, `abdeckung-schicht5-pruefung.md`)

Alle ohne Ziel, im ersten Lauf nur zeigen und melden.

| # | Mechanismus | Stellschrauben | Kennzahl | Band | Heute | Messung |
|---|---|---|---|---|---|---|
| N1 | Blick der KI beim Kauf (L47) | `KNOWLEDGE.player`, `aiPerceived` | gesehene minus echte Stärke der Neuzugänge, je Liga und Zahl der Bieter | ohne Ziel | Testwelt: 44 von 54 überschätzt, im Mittel 0,18 | F |
| N2 | Mäzen springt ein (L31) | L31, `BACKER.*` | Mäzenvereine: Wunschziel minus Planziel im Mai; Fälle über eine Stufe mit Zuschuss in % des Höchstbetrags | ohne Ziel | – | F |
| N3 | Offener Fehlbetrag (L32) | – | Vereine mit offenem Fehlbetrag am 1. September, Zahl und Betrag | ohne Ziel | Testwelt: 5 von 14, bis 92 T€ | F |
| N4 | Ausländer nach dem Abstieg | `importSlots`, `enforceImportLimits` | Ausländer, die am 1. August ersatzlos gehen, je Absteiger: Zahl und Stärke | ohne Ziel, zu K25 | – | F |
| N5 | Bestand nach Position, Herkunft, Alter (L4) | `RETIRE_AGE`, `gapFillers`, `STRONG_IMPORTS` | Spieler je Position, deutsch oder Ausland, bis 23 / 24–30 / ab 31: letzte ÷ erste Saison, dazu Verlauf | ohne Ziel, zu K4 | – | F |
| N10 | Geldstau der Reichen (Entscheidung 1) | `SURPLUS_SHARE`, `ONE_OFF_YEARS` | Kadergeld der vier Reichsten je Liga und Saison, das mangels Spielern in Halle, Nachwuchs, Reisen, Prestige oder auf dem Konto landet, in % des Kadergelds; gewollte Anteile (L44) zählen nicht mit | ohne Ziel, **immer melden** | – | F |
| N11 | Gemeinsames Wachstum (Entscheidung 2) | alles in K-III | Einnahmen und Spielerbudget je Verein und Liga, letzte Saison gegen Saison 3, dazu Verlauf | ohne Ziel | – | F |

N6, N7 und N8 stehen bei K2, K49 und A11, N9 in Abschnitt D.

## B Zahlen und Aussagen, die der Spieler sieht

| # | Ort | Zahl / Aussage | Zeile / Band |
|---|---|---|---|
| B1 | Verhandlung | Gehaltsvorstellung laut Berater (bei Fremden Spanne nach Scouts) | A19, A20; Spanne enthält den wahren Wert meist: T |
| B2 | Verhandlung | Rückmeldung (beleidigt, zu wenig, interessiert), Forderung, Tendenz, Frist | A26; Tendenz passt zur späteren Entscheidung: T |
| B3 | Verhandlung | Prioritäten und Gründe des Spielers, Bindung | A26, ohne Ziel (V) |
| B4 | Verhandlung | Kosten pro Jahr, Nebenleistungen, Klauseln, Prämien | genau: gleiche Summe wie die Buchung |
| B5 | Verhandlung | Ausbildungsentschädigung | A35, genau |
| B6 | Transfermarkt | Verfügbarkeit und Grund, Zahl der Angebote, „vereinslos“, „bis …“ | genau, T; Datum „1. November“ steht fest im Text (C8) |
| B7 | Transfermarkt | Markttrend des Sportdirektors in Worten | A20; Richtung stimmt meist: T |
| B8 | Kader, Planer, Finanzen | Gehalt, Laufzeit, Spieler- und Staff-Budget getrennt; ab Oktober Budgets der nächsten Saison | genau: Summe = Gehaltsrahmen (Test) |
| B9 | Finanzen, Saisonstart | Gehälter in % vom Rahmen, Ampel ab 95 / 102 % | A1; passt die Ampel zum Ergebnis aus E1? |
| B10 | Suchaufträge, Bericht des Sportdirektors | „≈ Gehalt“, Höchstgehalt | wie B1 |
| B11 | Staff | Gehaltsforderung, Abfindung, Verlängerung (+3 %, −3 % je Jahr) | A37, genau |
| B12 | Jugend, Kooperation | Förderspieler, Rückruf, Eiszeit-Zusage; **Statistik beim Partner fehlt** (A-46) | A36, E11 |
| B13 | Meldungen | Wechsel, Verlängerung, Auflösung, Zusage/Absage, Konkurrenz bessert nach, Versprechen | genau, T; Zahl je Woche ohne Ziel (V) |
| B15 | Spielerprofil | „Vertrag zum Saisonende aufheben“: Abfindung, Hinweis bei zu wenig Geld | genau: Betrag = Buchung (Test) |
| B16 | Meldungen | Abgang ins Ausland, Karriereende, Talent hört auf, Rückkehrer | genau, T |
| B14 | Berater-Fenster | Anpreisung, Forderung, Tryout-Preis | A40 |

„Marktwert“ eines Spielers zeigt das Spiel nicht; Ablösen gibt es nicht. Der Begriff steht nur bei Sponsoren und im Staff-Gespräch.

## C Funde beim Lesen (Stand vor K-22)

**Durch K-22 überholt:** C1 (Rahmen nicht bezahlbar → K12), C2 (Preisverfall → A20, K1), C5 (zwei Grenzen je Vertrag; im Sommer gilt jetzt nur noch `SQUAD.MAX_CONTRACT`), C6 (→ A11).
**Weiter offen:** C3, C4, C7–C11.

- **C1 Der volle Gehaltsrahmen ist nicht bezahlbar.** Aus dem Geldfluss von S4-L2 gerechnet (T€ je Verein und Saison, Mittelwerte; bei höherer Nutzung steigen Gehälter und
  Sozialabgaben, alles andere bleibt; Überschlag, kein Lauf):

  | | Liga 1 | Liga 2 | Liga 3 |
  |---|---|---|---|
  | Gehaltsrahmen | 8.570 | 2.630 | 1.060 |
  | Gehälter, Nebenleistungen, Staff heute | 6.660 | 2.322 | 939 |
  | **Nutzung wie im Spiel gerechnet (C11)** | **78 %** | **88 %** | **89 %** |
  | Ergebnis heute | +692 | +102 | +38 |
  | Ergebnis bei 90 % | rund −600 | rund +45 | rund +20 |
  | **Ergebnis bei 100 %** | **rund −1.650** | **rund −280** | **rund −110** |
  | Personalkosten-Anteil bei 90 / 100 % | 68 / 75 % | 54 / 59 % | 48 / 53 % |
  | Nutzung, die zu 2 % Überschuss passt | rund 81 % | rund 88 % | rund 88 % |

  Am Code gelesen, warum der Rahmen größer ist als das tragfähige Geld: (1) Er enthält **Einmalgeld**, ein Drittel des Kontos über der Obergrenze (`planLead`). (2) Punkt- und
  Playoff-Prämien sind **nicht abgezogen** (443 / 98 / 17 T€ je Verein). Dagegen wirken die vorsichtig geplanten Playoff-Einnahmen. Wie viel jeder Teil ausmacht, zeigt Schritt 4.
  Ältere Messung aus T-08 (3 × 8, 09.12.): Liga 1 nutzte ohne Einmalgeld 91 %, mit Einmalgeld 80 %; „die ganze Lücke ist Einmalgeld bei vollem Kader“.
  Kreislauf: Ungenutztes Geld füllt das Konto, das Konto vergrößert den Rahmen, die Nutzung sinkt weiter. Reiche Vereine mit 55 % (A4) bleiben ein eigenes Problem.
- **C2 Gehälter im unteren Band halbieren sich.** Ø Gehalt bei Stärke 8,5–9,5 fällt im Lauf von rund 31 auf 14 T€, nahe an das Mindestgehalt (12 T€). Die Zeile steht als „Info“
  im Bericht, Startwelt inbegriffen. Ob mittlere und starke Spieler ebenso fallen, misst heute nichts. Verdacht: Überangebot (rund 180 vereinslose deutsche U23 je Welt).
- **C3 Ursache von O-93 gefunden (am Code).** Jede Saison steigen zwei Vereine in die Regionalliga ab, ihr Staff wird frei (`applyLeagueMoves`); die zwei Neulinge bekommen neu erzeugten Staff.
  Staff verlässt die Welt nie. Das ergibt genau +2 Cheftrainer je Saison und trifft auch die anderen Rollen.
- **C4 Ursache von O-91 (am Code).** `hireStaff` prüft nur, ob die Stelle frei ist. Liga, Ruf und Gehaltsrahmen zählen nicht, eine Absage gibt es nicht.
- **C5 Zwei Grenzen für den Einzelvertrag:** in der Vorplanung nach Leitlinie 15 / 12 / 10 % (`SQUAD.MAX_CONTRACT`), im Sommer fest 12 % (`AI_MONEY.MAX_CONTRACT_SHARE`).
  Auch das Soll weicht ab: Vorplanung `squadTarget` (Kaderbreite), Sommer immer `TARGET`.
- **C6 Wer sucht, hat kein Geld; wer Geld hat, sucht nicht (Verdacht).** „Budget“ ist mit Abstand der häufigste Ablehnungsgrund, obwohl im Schnitt 11–22 % des Rahmens frei sind.
  Belegen lässt sich das erst je Verein (Schritt 4).
- **C7 Richtwert „≈ 290 Verlängerungen“ ist nicht vergleichbar:** Der Bericht zählt Gespräche mit Interesse, nicht Unterschriften.
- **C8 Feste Zahlen in der Logik** (Eckpfeiler B4): Schwellen der Verhandlung (−0,35 / −0,1 / 0,15; Geduld 3), Entscheidungsfristen (20 / 45 / 75 Tage), Nachbessern +7 %, 4.000 € je Punkt
  (viermal, dazu `YOUNG.KEEP_POINT_EURO`), Ausstiegsklausel 35 %, Karriereende nach Alter, Nachschub 60–400, Ausländeranteil 45 %, Nachwuchs 78 ± 5; „1. November“ in `Market.tsx`.
- **C9 Tote Stellschrauben:** `AI_MONEY.CUT_FROM`, `CUT_MAX` (`aiCostCuts` kehrt sofort zurück); `UTILITY.LOYALTY*` wirkt nur mit `P12.ON` aus, steht aber im Labor-Katalog.
  Umgekehrt fehlen dort die Hebel dieser Schicht (`AI_MONEY`, `SQUAD`, `SALARY_MARKET` bis auf einen).
- **C10 O-90 am Code:** Bittet ein Spieler um Freigabe, entscheidet der Charakter des Trainers. Stärke, Ersatz und Geld zählen nicht; der Schutz der drei Besten gilt nur, wenn die KI ihn als
  Unruhestifter abgeben will. Grenze ist allein die Mindestbesetzung 13 / 8 / 2.

- **C11 Der Bericht misst die Nutzung zu niedrig.** `lab/run.ts` zählt nur Spielergehälter und Staff, das Spiel (`frameUse`, KI, Anzeige) auch die Nebenleistungen. Aus 76 / 84 / 80 %
  werden rund 78 / 88 / 89 %. Gleicher Fehler in den Werten je Verein (`payroll`), also auch in den 55 % des reichsten Vereins. Alte Läufe bleiben untereinander vergleichbar.
  Korrektur nur im Labor, vor dem ersten Lauf.

## D Nicht in Schicht 5

- Engine, Anzeige-Gewichte, Zustand (`STATE`, `TANK`, `MOOD`, `BOND` außer `UTIL_*`, `CALM`, `TROUBLE_RELEASE` nur mit Matthias) → gesperrt.
- `PLAN`, `DEBT`, `CALC`, `MARKET_VALUE`, `BACKER`, `BUDGET_PLAN`, `COSTS`, `PROMOTION`, `WAIVER_*`, `RESCUE_FROM` → Schicht 6; die Folgen von A1 dort nachprüfen.
- `LEAD`-Werte des Stresstests (`RISK_FLOOR`, `ATT_DOWN`, `FREE_SLOTS_DOWN` …): bestimmen die Reserve in K13, eingestellt werden sie in Schicht 6 (N9).
- `ACADEMY`, `BASIS`, `YOUTH_*`, `POACH`, Jahrgangsgröße, Stärke-Drift → Schicht 7. Nachwuchsspieler je Verein (O-89) → Schicht 6.
- `COACH_CHANGE` (Schub, Vertrauen), `PSYCH_STAFF`, `FAN_FAV`, `PROMISE_MORALE` → Schicht 3, fertig.
- `TEAM_FUND`, `LEAD.TASK_*`, `CHARACTER` → Schicht 3/4/6. Auslandsligen → P-13. Markt-Umbau → P-14.

## E Entscheidungen (Matthias)

| # | Frage | Zeilen |
|---|---|---|
| E1 | **Budget und Geld – entschieden (Matthias 24.12.2026, Variante B).** Spielerbudget je Liga zu 90–100 % genutzt, am 31. Juli und im September; vier Reichste ab 85 % ab Saison 3; Geld ohne Verwendung im September höchstens 5 % des Spielerbudgets je Liga; Vereine über 105 % höchstens 5 %, im September und am Saisonende; Finanzplan im Median auf ±3 % genau; Überschuss 1–3 % (seit 25.12. 0–2 %, L61), Konto 5–20 %, Personalkosten 55–65 % vom Umsatz (Liga 3 nach Lauf 1 neu). Dazu Überschuss und Konto der vier Reichsten nach Mittelherkunft (K52). Überschuss Liga 3 erst ab Saison 7, −0,5 bis 2 % (A-129, Matthias 27.12.2026) | A1–A5, K9, K12, K13, K23, K30, K38, K41, K49, K52 |
| E2 | **Mehr Budget kauft Stärke – entschieden (Matthias 24.12.2026, Variante B).** Ziel: +15 % Spielerbudget bringen in allen drei Ligen mindestens +0,3 Stärke. Zuerst aus dem Hauptlauf ablesen (Budget gegen Stärke aller Vereine je Liga); der gepaarte Vergleichslauf folgt nur, wenn der Wert darunter liegt | A6 |
| E3 | **Abstand zwischen Reich und Arm – entschieden (Matthias 24.12.2026, Variante B).** Reichster ÷ ärmster Verein je Liga und Saison: Etat höchstens 3,5 : 1, Spielergehälter höchstens 4 : 1; keiner der beiden Werte liegt am Ende des Laufs mehr als 10 % über Saison 3. Wird Liga 1 rot: Einnahmen oben senken, Quelle nach K52 | A7, K14, K35 |
| E4 | **Umfang der Recherche – entschieden (Matthias 24.12.2026).** DEL-Zahlen nur für Liga 1; aus der DEL2 nur die Zahl der verschiedenen Meister (K37 b). Kadergröße, Verlängerungen, Neuzugänge, Laufzeiten, Gehälter, Ausländer und Junge in Liga 2 und 3: ohne Ziel, beobachten. **Meister (Recherche 24.12.2026):** letzte 10 vergebene Titel DEL 2016–2026 (2020 keiner): 3 verschiedene (Berlin 5, München 4, Mannheim 1), über alle Zehnerfenster seit 2010 3–5; DEL2 2016–2026: 7 verschiedene, seit 2014 6–7. Quellen: sport1.de (Endspiele seit 1981), dewiki.de/Lexikon/DEL2. **Bänder Liga 1 (Matthias 24.12.2026, Variante B):** nur bei guter Quelle – Neuzugänge im Ligaschnitt 6–10 je Sommer, Kadergröße im September 24–28, Ausländer nie über 11 / 9. Ohne Ziel: Positionen, Laufzeiten, Verlängerungen, Gehälter, U23. Gehälter (Startwelt Ø 206 T€ gegen DEL rund 120–150 T€) werden erst nach 10–12 Saisons an den Preiskurven K53 beurteilt; Gehalt und Laufzeiten nach dem Lauf immer melden. Zahlen: `kader-markt-del.md` | A12, A14–A16, A19, A23, A31, K37 |
| E5 | **Stammspieler, die in der Saison gehen – entschieden (Matthias 24.12.2026, Variante B, L57).** Ein Abgang wird wie eine lange Verletzung behandelt: Ersatz bis Saisonende, höchstens für das frei gewordene Gehalt. Ziel: 80 % binnen 6 Wochen, sofern ein passender Vereinsloser da ist | A13 |
| E6 | **Bündelung der Stars – entschieden (Matthias 24.12.2026, Variante A).** Im ersten Lauf nur messen, keine Grenze: Stars je Verein, höchster Verein, Anteil der drei Vereine mit den meisten Stars, je Liga und Saison. Danach neu entscheiden. Vergleich Startwelten 2026 / 7 / 11, Liga 1 ab Stärke 13: 85 / 81 / 75 Stars, höchster Verein je 14, Anteil der drei 44 / 52 / 48 % | A18 |
| E7 | **Gehälter über die Jahre – entschieden (Matthias 24.12.2026, Variante B).** Preisänderung ÷ Änderung des Spielerbudgets der Liga zwischen 0,8 und 1,25, von Saison 3 bis zur letzten Saison, je Liga und getrennt für Stärke 9, 11 und 13 (nur Bänder, die in der Liga vorkommen). Gemeinsamen Anstieg von Geld und Preisen zeigt N11 (K23 misst nur die Konten), die Ursache K51 | A20, K23, K51 |
| E8 | **Torhüter – entschieden (Matthias 24.12.2026, Variante A).** Höchstens 1,5-mal so viel Wirkung je € wie Feldspieler, geprüft ab Saison 3. Startpreise bleiben; der Markt soll es über die Gebote nach Mehrwert (L47) selbst richten. Bleibt die Zeile rot: Startpreise der Torhüter anheben | A21 |
| E9 | **Spieler ohne Verein und Wechsel nach unten – entschieden (Matthias 24.12.2026).** Wer ohne Verein in der Liste steht, spielt erzählerisch im Ausland und ist wechselwillig. Deshalb keine Grenze für Vereinslose ab Stärke 11, nur messen (läuft die Liste über die Jahre voll oder leer?). Wechsel in tiefere Ligen: höchstens 1 Spieler ab Stärke 12,5 unter 30 je Welt und Sommer. Texte: A-88, Entwicklung im Ausland: I-73 | A24, A27 |
| E10 | **Kleinere Punkte aus Abschnitt A – entschieden (Matthias 24.12.2026, Variante A).** Vier Grenzen: „Budget“ ist nicht der häufigste Ablehnungsgrund (A11); kein Grund entscheidet über 60 % der Zusagen (A26); höchstens 5 % der U23-Pflichtplätze mit Platzhaltern (A30); Geheimtipps der Berater im Mittel nicht besser als der Markt (A40). **Das Ergebnis dieser vier wird Matthias nach dem Lauf immer gemeldet, auch wenn es grün ist.** Der Rest ohne Ziel, nur beobachten; Hinweis, wenn junge Deutsche über 130 % verdienen (A22) | A8, A9, A11, A17, A22, A25, A26, A28, A30, A34–A37, A40, B3, B13 |
| E11 | **Förderspieler – entschieden (Matthias 24.12.2026, Variante A).** Statistik bei beiden Vereinen, im Profil und in der Kaderliste getrennt gezeigt; das Saisongespräch rechnet mit allen Spielen. Eiszeit und Saisonnote zählen den Partner schon heute, Auszeichnungen bleiben je Liga. Umbau nach dem ersten Lauf (A-46), kein Einfluss auf die Bänder | A36, B12 |
| E12 | Staff-Markt: Absage für kleine Vereine, Zahl freier Leute (O-91, O-93). Unabhängig von K-22, einzeln nach Lauf 1 | A38, A39 |
| E13 | **Bänder in Abschnitt K – entschieden (Matthias 24.12.2026, Variante A).** Alle Bänder wie in den Tabellen, außer K51 (seit 24.12.2026 ohne Ziel, Entscheidung 5 der Gegenprüfung), mit Bereinigung: Restgeld nur nach E1, Plan gegen Ergebnis überall höchstens 0,3, Einnahmen der Reichsten nach dem Trend aus E3. Ohne Vergleichszahl und deshalb unsicher: zwei Bieter (K39 a), Stichtage ohne Zusage (K47 b). Werden sie rot, zuerst die Grenze prüfen, dann das Spiel | K1–K53 |

## F Querbezüge

- Rahmen (A1) → Aufrüsten (A8–A10) → Bündelung der Stars (A18) → Playoff-Überraschungen (A44) → Titelchance und Prämien (A45, A17).
- Rahmen (A1) → Personalkosten (A2) → Konto (A3) → Einmalgeld → wieder Rahmen (A1): Kreislauf, siehe C1. Dazu A47 und Schicht 6.
- Nachschub (A25) → Vereinslose (A24, A33) → Preise (A20) → Kaufkraft kleiner Vereine (A6) → Drift der Ligen (Schicht 7).
- Abgänge (A13) → Stärke → Krisen (A48, A43) → Jobgefahr (A42).

- Preise (K1, A20) → Abschlüsse am Boden (K2) → Abgänge (K3) → Bestand (K4) → wieder Preise: der neue Kreislauf, wichtigste Prüfung über mehrere Jahre.
- Sponsorenfaktor (K15) → Geld der Liga (K23) → Budgets → Preise (A20).

## G Werkzeuge und Ablauf

**Zu bauen (nur Labor, Spiel unverändert):** ein Fühler `lab/k22.ts`, der je Saison an drei Terminen liest (nach der Saisonbilanz, 1. September, Saisonende): Plan, Konto,
Kader, Zugänge und Abgänge der Welt nach Art, Aufhebungen, Boni, Mäzen, Überschuss je Topf, Sponsorenfaktor. Bericht `k22.md` mit allen Zeilen aus K und den umgeschriebenen A-Zeilen.
Dazu C11 korrigieren. Fingerabdruck des Spiels muss gleich bleiben.

**Vergleichsstand:** derselbe Code mit `K22.PRICES`, `PLAN`, `INCOME`, `MARKET` aus, auf derselben Welt. Zwei Teile haben keinen Schalter und wirken in beiden Ständen:
`MARKET_VALUE.SPREAD` 0,5 (im Vergleich auf 1 stellen) und die Startpreise vor der Planung der Startwelt. S4-L2 dient nur als grobe Orientierung.

| Lauf | Ziel in einem Satz | Umfang | Wo | Dauer (Schätzung) |
|---|---|---|---|---|
| **S5-L1 Funktion** | Läuft das neue System fünf Jahre ohne groben Fehler (Kader voll, Geld stabil, Bestand und Preise ohne Absturz)? | 1 Welt × 5 Saisons, neu und Vergleichsstand | Laptop, 2 von 8 Kernen | rund 30 min |
| S5-L2 Messung | Liegen alle Zeilen im Band? | 4 Welten × 12 Saisons, neu und Vergleichsstand | Laptop, 8 Kerne | rund 62 min je Stand |
| S5-L3 Bestätigung | Halten die Bänder nach dem Einstellen? | 8 Welten × 11 Saisons, nur neu | Laptop | rund 1 h |

Dauer hergeleitet aus S4-L2 (88 Welt-Saisons auf 8 Kernen in 57 Minuten, gut 5 Minuten je Welt-Saison und Kern). **Simuliert wird immer auf dem Laptop** (Matthias 24.12.2026, Vorgehen `laptop-rechnen.md` im Claude-Projekt). Laufbudget: diese drei, jeder weitere Lauf nur nach Rückfrage.
**S5-L1 urteilt nicht über Bänder:** Fünf Saisons einer Welt sind dafür zu wenig. Er sucht nur Fehler und Abstürze.

**Vor S5-L1:** Matthias' Ja (Fingerabdruck nach dem Labor-Umbau gleich, 25.12.2026). DEL-Bänder, Gegenprüfung und Bänder in `lab/analyse.ts` liegen vor.

**Nicht geprüft in S5-L1:** Strategie-Lauf (A32), Budget +15 % (A6), Torhüter je € (A21), Staff-Markt (A38, A39), Manager-Verein (K24), alles mit Band über zehn Saisons.

## H Messfühler (gebaut 24.12.2026, nach der Gegenprüfung berichtigt 25.12.2026, `k22-ki`, noch kein Lauf)

**Wo steht welche Zeile?** Alle Zielzeilen stehen auch in `bericht.md` und gehen in den Vergleich zweier Stände ein.

| Bericht | Zeilen | Code |
|---|---|---|
| `k22-geld.html` | N11, K35 d, A1, A3, A4, A5, A7, K6, K9, K12, K13, K14, K23, K30, K49, K52 | `lab/money.ts`, Ziele `km…` |
| `k22.html` | A20 (Kurven), K53 | `lab/k22.ts` |
| `k22-markt.html` | A6, A8, A10, A11, A12–A16, A18 b und c, A19, A20 (Grenze), A21, A23–A28, A31, A37, A39 (Zahl freier Trainer), K1–K5, K7, K8, K10, K11, K15–K20, K25–K29, K31–K48, K51, N1–N5, N10 | `lab/squads.ts`, `lab/squadValues.ts`, Ziele `ks…` |
| `bericht.md`, `t10.md`, `schicht3.md`, `schicht4.md` | A2, A17, A18 a, A22, A23 (Aufgebot je Spiel), A29, A30, A32–A36, A42–A48, K13 (Monate in Stufe 2), K22 | vorhanden |

**So wird gemessen (Auslegungen, bitte mitprüfen):**

- Saison = August bis Juli. Ein Sommer zählt bis zum 31. Juli zur alten, ab dem 1. August zur neuen Saison.
- „Vier Reichste“ = höchste Einnahmen der Saison ohne Zuschüsse, je Ligaebene; Liga 3 beide Staffeln zusammen. Budgetrang (K10) je Staffel.
- Die erste Saison zählt nicht. „Ab Saison 3“ gilt für A4, A18 c, A20, A21, K38, K39 a, K51 und K52 a.
- **Ampel:** Unter 20 Fällen steht „zu wenige Fälle“. A7, A18 c, A20, K4, K35 und K37 b sind nur grün, wenn der Mittelwert und mindestens 3 von 4 Welten im Band liegen, sonst höchstens gelb; bei zwei oder drei Welten müssen alle passen. Jede Welt steht im Bericht (`lab/verdict.ts`).
- **Feste Regeln:** Neben den Verstößen steht die Zahl der geprüften Fälle; ohne Fälle „keine Daten“.
- **Vereine, die die drei Ligen verlassen** (Regionalliga, Insolvenz): Stand vom letzten Spieltag statt Abschlussbilanz. Buchungen aus der Sommerpause fehlen dort. Der Bericht nennt ihre Zahl.
- A6: Steigung der Kaderstärke über dem Spielerbudget aller Vereine einer Liga, je Welt und Saison gerechnet und gemittelt, umgerechnet auf +15 %. Das ist ein Zusammenhang, kein Beweis; darunter folgt der gepaarte Lauf (E2).
- A11: gezählt werden nur Plätze, die am 1. September wirklich frei sind, mit dem letzten Grund bis dahin; ohne Versuch „nicht gesucht“ (A-126). „Budget“ = es gab einen passenden, aber keinen bezahlbaren Spieler.
- A13: Reihenfolge je Abgang: ersetzt, sonst letzter Grund der Suche, sonst „nach Wechselschluss“ (kein Markttag mehr davor), sonst „Sparstufe“, sonst „kein Versuch“. Bis zur Vorplanung zählt die Suche des Kaderplans in derselben Gruppe.
- A20: Eine Stärke zählt, wenn mindestens 2 % der Abschlüsse der Liga in ihrer Spielergruppe und Nähe liegen (vorher 5 % ohne Gruppen).
- A21: Wirkung je € aus den Basispreisen (Forderung) deutscher Spieler von 24 bis 30, Stärke 9 bis 13, gegen Stürmer (Rechnung wie `scripts/t14-preis.ts`).
- A26: nur Entscheidungen mit mindestens zwei Angeboten; Grund = der Teil des Nutzens mit dem größten Vorsprung vor dem zweitbesten Angebot.
- K1, K51: Gehalt ohne Rabatte, geteilt durch den Basispreis dieses Spielers.
- K10: Vereinstypen mit unter 20 Fällen zählen nicht in die Zielzeile, stehen aber mit Fallzahl in der Tabelle.
- K12, K52: Finanzplan vom 1. September; Playoffs stehen im Plan abzüglich ihrer Spieltagskosten, im Ist brutto.
- K19, K29: Es zählt nur die strengere Grenze für den Stärkegewinn (ab 1,0).
- K32 e: höchstes **neues** Einzelgehalt; alte Verträge können nach einem Abstieg darüber liegen. K32 f: Es gilt der höhere Betrag aus dem Plan am Tag des Gebots und am Tag der Unterschrift.
- K43: Obergrenze (alle dauerhaften Ausgaben aus dem Überschuss), nicht der genaue Anteil aus Einjahresgeld.
- N2: Ob der Höchstbetrag gereicht hätte, sieht der Fühler nicht: Kostet die nächste Stufe mehr, als der Mäzen geben kann, zahlt er für diese Stufe nichts. Der Bericht zeigt deshalb die Fälle und den Zuschuss in % des Höchstbetrags, ohne Urteil.
- N10: Was im Mai übrig bleibt, zählt noch nicht: Es sucht im Sommer weiter Spieler und wird im August erneut verteilt.

**Nicht im Lauf gemessen:**

| Zeile | Grund | Weg |
|---|---|---|
| A38, E12 | Entscheidung erst nach Lauf 1 | Standbild |
| A40 | Geheimtipps gibt es nur beim Manager | `scripts/t14/geheimtipps.ts`, ohne Lauf. Seit O-101 (`k22-ki`): 1,00-facher Marktwert je € (Schnäppchen 1,18, solide 0,80, Flops 0,59), vorher 1,11 → Grenze aus E10 eingehalten |
| K37 c (Entlassungen in der Dynastie) | kein Fühler je Verein; gemessen wird nur der Vertrauensabzug für das Planziel | Jobgefahr der ganzen Liga in `schicht3.md` |
| A20 für ausländische Verteidiger und Torhüter | zu wenige Abschlüsse je Stärke | nur A18 c und Kurve K53 |
| A41, K24, K29 c, K42 b | feste Regeln | Tests |
| K50, B1–B16 | nur beim Manager, im Welt-Lauf gibt es keinen | Tests, Browser |
| A32 (Strategie „nur Gehälter“) | eigener Strategie-Lauf | offen, nicht Teil von S5-L1 |
| K21, K22, K13 (gegen Vergleichsstand) | braucht zwei Stände | Lauf mit Variante `k22-aus` |

Im Vergleichsstand `k22-aus` fehlen alle Zeilen, die den Kaderplan brauchen (Budgetnutzung, Plan gegen Ergebnis, Plätze, Austausche).

**Schon an der Startwelt 2026 auffällig (Standbild, kein Lauf):** A21 Torhüter 2,07 (Grenze 1,5, gilt ab Saison 3); A6 in Liga 2 und 3 nur +0,22 / +0,19 (Ziel +0,3), Liga 1 +0,31.

**Umfang der Läufe:** Matthias will die Gehälter nach 10–12 Jahren sehen (K53), das Meister-Band braucht 10 gezählte Saisons. S5-L2 hat deshalb 12 Saisons.

## S5-L2a: Wirkungstabelle und Vorbereitung (25.12.2026, `k22-ki` efcf5521)

**Ziel:** Schwerpunkte finden, bevor der große Lauf startet. **Umfang:** 1 Welt (2026) × 10 Saisons, dazu `k22-aus`. Geändert seit S5-L1b (36a81e8c):

| Geändert | Stelle | Folge im Spiel | Kennzahl |
|---|---|---|---|
| Playoff-Einnahmen nach Ligaformat (L65) | `finance/postseason.ts` | Spielerbudget, erwartetes Konto | Tickets nach der Hauptrunde: geplant ÷ gebucht; Konto gegen Finanzplan |
| Sponsorenaktionen aus den Büchern (L66), Derbys und Zuschauerfaktor (L67) | `finance/forecast.ts` | Spielerbudget | Sponsorenaktionen: geplant ÷ gebucht; Konto gegen Finanzplan |
| Rücklage für Anträge und Kurz-Lager (L68) | `finance/moneyPlan.ts` | etwas kleineres Spielerbudget ab Saison 2 | Rücklage ÷ bezahlt; Vereine im Minus |
| Verfallene Vorverträge zählen nicht (B-41) | `nextSeasonContract` | Absteiger füllen ihren Kader | Absteiger: vom Saisonwechsel zugeteilte Spieler; Vereine über der Ausländergrenze |
| Nachwuchs nur bei echter Lücke kürzen (B-42) | `planGap` | weniger Hin und Her in der Akademie | Vereine mit Ausbau und Kürzung im Nachwuchs binnen zwei Jahren |
| Plan und Saisonwechsel streichen dasselbe Personal (B-43, L69) | `droppableStaff` | Personalkosten wie geplant | Zusatzpersonal: bezahlt ÷ geplant und Abweichung über 10 % |
| Abstiegsgefahr bis Saisonende (B-44) | `relegationDanger` | Verträge mit Ligabindung auch im März und April | Neue Gebote ohne Ligavertrag aus Abstiegsgefahr |
| Austausch wieder offen nach Ausstieg (B-46) | `planRound` | kein 26. Spieler auf 25 Plätzen | Vereine mit mehr Spielern als Plätzen am 31. Juli; vollzogene Austausche |

**Nicht geprüft:** B-47 (im Lauf wird nie geladen, nur Test), Manager-Verein, Oberfläche, Startwerte anderer Welten, O-112, O-113.

**Vorbereitung:** `check:full` ohne Fehler (943 Tests; Fingerabdruck weicht gewollt ab, Basis nicht gespeichert). Probe 1 Welt × 1 Saison auf dem Laptop ohne Absturz, Dauerprüfungen ohne Befund, alle Berichte da. Tickets nach der Hauptrunde sind in Saison 1 nur gut halb so hoch geplant wie gebucht: Dort gibt es noch keine Dauerkarten, der Plan rechnet schon mit ihnen; Saison 1 zählt nicht mit.

## S5-L2: Wirkungstabelle und Vorbereitung (26.12.2026, `k22-ki`)

**Ziel:** Freigabeentscheidung für K-22 in Schicht 5 vorbereiten: alle Zielzeilen mit genug Fällen, besonders Auf- und Absteiger, Sparstufen, Meister. **Umfang:** 8 Welten (2026–2033) × 12 Saisons, dazu `k22-aus`; Vergleich mit S4-L2 auf denselben Welten. Geändert seit S5-L2a (efcf5521):

| Geändert | Stelle | Folge im Spiel | Kennzahl |
|---|---|---|---|
| Plan bezahlt offene Zusatzstellen | `wantedStaff`, `moneyPlan`, `ensureStaff` | weniger Geld für Spieler, Konto wie geplant | Zusatzpersonal: bezahlt ÷ geplant und Abweichung über 10 %; Konto gegen Finanzplan; Sparstufen |
| Forderung bleibt am 1. August | `keepsAsking` | Vereinslose finden im August eher einen Verein | Spieler ab Stärke 9 nach einer Saison ohne Verein; Preis Stärke 9 bis 13 |
| Neue Ausländer nur für offene Lizenzen | `addFreeAgents` | weniger starke Vereinslose | wie oben; Spieler je Stärke, letzte Saison ÷ Saison 3 |
| Konto deckt Lücke vor dem Nachwuchs | `accountCover`, `aiAcademy` | weniger Kürzungen, etwas kleinere Konten | Vereine mit Ausbau und Kürzung binnen zwei Jahren; Vereine unter der Untergrenze |
| KI-Sponsoren vor dem Maiplan | `sponsorSummer`, `summerFlow` | Auf- und Absteiger kaufen im Juni mit dem richtigen Budget | Auf- und Absteiger: Spielerbudget im Mai ÷ September; Zuteilungen an Absteiger |
| Gebote nach dem Maiplan zurückziehen | `reviewOffers` | Absteiger kaufen nicht mehr für die alte Liga | Zurückgezogene Gebote; Zuteilungen; offener Fehlbetrag |
| Gehaltsverzicht endet in Plan und Abfindung | `waiverEnded` | arme Vereine planen vorsichtiger | Vereine über dem Spielerbudget; Sparstufen |
| KI-Spielstile neu gemischt (auch in `k22-aus`) | `TACTIC_STYLES` | kein Stil ohne Konter | verschiedene Meister, Siegquote der Favoriten; Siege gegen Erwartung je Stil (Auswertung aus `laeufe`) |

**Neue oder geänderte Ziele (Matthias 25./26.12.2026):** Sparstufen fest statt gegen `k22-aus`, Zeit unter der Untergrenze ≤ 2 Saisons, Rücklage 0,8–1,2, Aussetzer ab Stärke 9 ≤ 20 je Saison. **Ohne Ziel, nur gemessen:** Sanierungsfälle und Vereine tief im Minus (O-120), Torhüter (O-116), Stimmung (O-117).

**Nicht geprüft:** Manager-Verein, Laden von Spielständen (B-47), Oberfläche, KI-Stile in Liga 2 und 3 im Labor, alte Left-Wing-Lock-Kombination eines Managers gegen die neuen Stile, leere Werbeflächen der Aufsteiger, übrige Abfindungen in der Saison nach einem Gehaltsverzicht, O-112, O-113, O-115 (Vereinstreue, danach). `k22-aus` enthält die neuen Spielstile und den richtigen Gehaltsverzicht, ist also nicht ganz der Stand aus S5-L2a.

## S5-L7: Wirkungstabelle und Vorbereitung (27.12.2026, `t14-s5`)

**Ziel:** Wirken die Änderungen seit S5-L6, ohne anderes zu verschieben? Der Lauf ist zugleich Abnahme der Schicht 5 und schließt O-117. **Umfang:** 4 Welten × 12 Saisons, Laptop, rund 1 h; Vergleich mit S5-L6 auf denselben Welten, dort auf die ersten 12 Saisons gekürzt. Ein zweiter Lauf nur, wenn etwas Spürbares kippt.

| Geändert | Stelle | Folge im Spiel | Kennzahl |
|---|---|---|---|
| Staff geht mit in die Regionalliga (O-93) | `transition.ts applyLeagueMoves` | weniger freier Staff | Freie Cheftrainer: erste / letzte Saison (A46) |
| Zu teure Kernrollen zuerst vom Markt (O-93) | `generator.ts ensureStaff` | weniger neue Personen, Können und Gehalt der Vereine | A46; Können des Cheftrainers; bezahltes ÷ geplantes Personal |
| Spitzentrainer sagen ab (O-91), nicht in der obersten Liga | `coachRefuses`, `COACH_CHANGE.REFUSE_ABOVE` 4 | KI und Manager holen in Liga 2 und 3 keine Spitzentrainer | keine eigene Zeile (KI wählte sie schon vorher nicht), nur Test |
| Vorstand ohne Mäzen „abwägend“ (A-122) | `boardCharacter` → Boden, Leitlinien | nach dem Ausstieg etwas weniger Spielerbudget, weniger Risiko | Sparstufe 2 und Konto der Mäzenvereine; keine Zeile nur für ausgestiegene |
| Abgelehnte Anträge geben Geld frei (O-108) | `club/requests.ts` | mehr Geld für weitere Anträge | Anträge je Verein; Konto gegen Finanzplan |
| Bar bezahlte Bauten zählen im August (O-110) | `surplus.ts`, `clubPlan.ts`, `moneyPlan.ts` | reiche Vereine planen vorsichtiger | Spielerbudget der vier Reichsten; Konto gegen Finanzplan |
| Förderspieler belegen den Platz, wo sie spielen (O-111) | `squadPlan.ts`, `planMarket.ts` | Verleiher kaufen eher nach, Aufnehmer weniger | Kadergröße, Budgetnutzung; keine eigene Zeile |
| Eine Reserve für Plan und Vereinsführung (O-109) | `moneyPlan` | kleine Verschiebung im Budget ab August | Budgetnutzung, Sparstufen, Vereine unter der Untergrenze |
| Eine Formel für die Tilgung (A-133) | `forecast.ts`, `summerFlow.ts` | Sanierungsziel milder bei hohen Schulden | Sanierungsfälle |
| Wert je Euro aus `config/` (A-134) | `transition.ts shedToFrame` | keine, solange der Wert 4000 ist | – |
| 2-1-2 mit normalem Forecheck (A-137) | `TACTIC_STYLES` | weniger Tore | Tore je Spiel, Spieler mit 50+ Punkten und 20+ Toren |
| Aufträge nach Lage (O-117) | `trust.ts chooseTask`, `taskMet`, `LEAD.TASK_FANBASE` 1; `leadPoints.ts SPORT_TASKS` | mehr Vertrauen nach schlechten Jahren; Leitlinien folgen dem sportlichen Auftrag | Aufträge erfüllt (A44); Vertrauen (A42); Euphorie |
| Trainerwechsel kostet Abfindung und Mehrgehalt (O-117) | `coachChange.ts coachCandidates` | mehr Wechsel, auch im Minus, bis zur Kreditlinie | Trainerwechsel je Weg (A45); im Sommer Zahl, Abfindungen, Mehrgehalt und Vereine im Minus je Liga (A45, O-117); Geld in Liga 3 (Vergleich unten) |
| Kein Abzug auf dem Tilgungspfad (O-117, E41) | `economy.ts closeMonth` | etwas mehr Vertrauen im Frühjahr | Vertrauen (A42) |
| Messung: Ausstiegsklausel getrennt (O-130) | `lab/squads.ts exitKind` | keine | 5-Sterne-Talente verschwunden (Soll 0) |

**Neues Ziel (Matthias 27.12.2026, O-117):** Gekippte Vereine haben danach keine neue oder eine höchstens halb so schwere Krise: ab 70 %, alle Ligen zusammen (S5-L5 und S5-L6 zusammen 68 %). Schwere = Punkte unter −40, über alle Spielwochen summiert. Ersetzt „ohne neue Krise ab 70 %“ (E3.56). Schwere Krise danach wieder schwer: ohne Ziel (S5-L5 29 %, S5-L6 45 %).

**Nicht geprüft im Lauf:** Manager-Verein (Absage der Trainer, neuer Auftrag, Texte), Oberfläche, B-58 und A-131 (nur Anzeige), Vorstand nach dem Ausstieg des Mäzens und Tilgungsformel (in S5-L6 kein Fall, O-134).

### Vergleichswerte und Lesart, festgelegt vor dem Lauf (28.12.2026, nach `S5-L7-pruefung.md`)

Alle Werte je 4 Welten, erste 12 Saisons, Saison 1 zählt nicht; mit den gebauten Messzeilen an den Rohdaten nachgerechnet.

**Krisen (O-117)**

| | S5-L5 | S5-L6 |
|---|---|---|
| danach keine neue oder höchstens halb so schwere Krise (Ziel ab 70 %) | 72,7 % (125 von 172) | 63,3 % (119 von 188) |
| Liga 1 / 2 / 3 (Information) | 80 / 79 / 68 % | 58 / 69 / 62 % |
| Krisenvereine, die in die Regionalliga absteigen und fehlen, Liga 3 | 35 von 134 (20 schwer) | 42 von 132 (19 schwer) |
| schwere Krise, danach wieder schwer | 29 % (17 von 58) | 45 % (27 von 60) |

| Ergebnis S5-L7 | Lesart |
|---|---|
| über 75 % | Ziel erreicht, Wirkung sichtbar; O-117 schließen |
| 70 bis 75 % | Ziel erreicht; O-117 schließen mit Vermerk „Wirkung nicht nachweisbar“ |
| 61 bis 69 % | Ziel verfehlt, Wirkung nicht nachweisbar; Matthias entscheidet, dazu Zahl der Krisen je Liga und schwere danach wieder schwer |
| unter 61 % | schlechter als vorher; Ursache suchen |

Steigen mehr Krisenvereine ab als bisher, ist eine bessere Quote mit Vorsicht zu lesen.

**Geld in Liga 3** – gegen diese Werte lesen, nicht nur nach der Ampel

| Liga 3 | S5-L5 | S5-L6 | Ziel |
|---|---|---|---|
| Vereinsmonate Sparstufe 1 oder höher | 39,2 % | 38,1 % | höchstens 40 |
| Vereinsmonate Sparstufe 2 oder höher | 6,8 % | 7,2 % | höchstens 10 |
| Konto im Minus am Saisonende | 16,5 % | 14,5 % | höchstens 20 |
| Transfersperre | 1,6 % | 1,3 % | höchstens 10 |
| Absteiger im 1. Jahr in Sparstufe 2 (44 Fälle) | 13,6 % | 27,3 % | höchstens 20 |

Trainerwechsel im Sommer je Welt und Saison (Liga 1 / 2 / 3): S5-L5 0,36 / 0,45 / 0,82, S5-L6 0,25 / 0,52 / 0,80; Vereine im Minus konnten dort nicht wechseln. Obergrenze für zusätzliche Wechsel in Liga 3: rund 2,8 je Welt und Saison. Vorschau an vier Endwelten: 13 Drittligisten im Minus wechseln, Abfindung im Schnitt 33.000 €, Gehalt danach im Schnitt 8.000 € niedriger.

**Euphorie (Liga 1 / 2 / 3)**

| Phasen, über den Sommer gezählt | S5-L5 | S5-L6 | Ziel |
|---|---|---|---|
| ab 40 Spielwochen | 21,6 / 14,6 / 11,5 % | 14,9 / 17,1 / 17,8 % | höchstens 10 |
| ab 60 Spielwochen | 12,9 / 6,8 / 6,8 % | 10,1 / 5,4 / 9,2 % | höchstens 5 |

Liegt eine Liga in S5-L7 über beiden Läufen, wird sie Matthias einzeln vorgelegt, mit der Angabe, ob der Abstand größer ist als der Zufall: Bei sechs Werten liegen auch ohne Änderung im Schnitt rund zwei über beiden Läufen.

**Vergleich mit Schicht 3 (vor K-22):** `S4-l2/schicht3.md` (8 Welten, 11 Saisons, am 28.12. vom Laptop geholt) schließt für die Zeilen aus Schicht 3 die Lücke der Basis Schicht 4 (A-89). Liga 1 / 2 / 3: kippende Vereine 0,71 / 1,02 / 1,62; ohne neue Krise in der Folgesaison 69 / 76 / 51 %; Euphorie ab 40 Wochen 22,2 / 13,8 / 12,9 %, ab 60 Wochen 10,2 / 4,8 / 7,1 %. Mit der Schwere nachgerechnet: danach keine neue oder höchstens halb so schwere Krise 68,8 % (97 von 141, dieselben 4 Welten; Liga 1 / 2 / 3: 81 / 82 / 60 %) bzw. 69,6 % (195 von 280, alle 8 Welten); schwere danach wieder schwer 30 bzw. 29 %. Vor K-22 lag die Quote also im selben Bereich.

**Extremwerte (Matthias 28.12.2026):** Der Lauf legt mit `--detail` je Saison und Liga zu jedem Zahlenwert von Verein, Spieler und Staff Durchschnitt, Quartile, kleinsten und größten Wert mit Kennung ab (`lab/extremes.ts`, Feld `extrem`, Stand nach dem letzten Spiel und nach der Sommerpause), dazu die Einzelwerte je Spiel, Woche und Spieler. Gelesen wird: Läuft ein größter oder kleinster Wert über die Saisons davon, auch wenn der Durchschnitt steht? Ohne Ziele; S5-L5 und S5-L6 haben das Feld nicht, dort lassen sich nur die Rohdaten vergleichen. Ziele für Extremwerte folgen nach Schicht 5 (A-139, A-140).

**Beim Lesen beachten:** Anträge vom Umsatz nicht mit S5-L6 vergleichen, die Zählung ist neu (O-108). Aufträge erfüllt: rund 50 % zeigen nur, dass der Auftrag leichter ist (S5-L6 hätte ihn in 46 bis 51 % der Fälle erfüllt); eine Wirkung auf das Vertrauen zeigt erst A42.

## A-142 Trainerkarussell: Wirkungstabelle (28.12.2026, nach S5-L7)

| Wert | Stelle | Folge im Spiel | Kennzahl |
|---|---|---|---|
| `COACH_CHANGE.SALARY` 1 / 1 / 1,1 / 1,2 / 1,3 (vorher 1 / 1,2 / 1,6 / 2,3 / 4) | `staff.ts hireStaff` (KI und Manager) | neuer Trainer kostet nach Entlassungen kaum mehr | Personal vom Umsatz; höchstes Trainergehalt (Extremwerte) |
| dasselbe | `staff.ts severance` (rechnet vom Gehalt) | nächste Abfindung kleiner | Abfindung und Mehrgehalt je Wechsel |
| dasselbe | `coachChange.ts coachCandidates` | mehr Trainer bezahlbar, KI könnte öfter wechseln | Wechsel je Weg, Anteil dritter und späterer Wechsel |
| `COACH_CHANGE.CREDIT_CHANGES` 2 (neu) | `coachChange.ts coachCandidates` (Krise, Ziel, Sommer) | ab dem dritten Wechsel in drei Jahren nur mit eigenem Geld | dieselben, dazu O-117, Sparstufen, Konto im Minus Liga 3 |

**Überschlag aus S5-L7:** 114 der 292 Sommerwechsel in den Saisons 2–12 waren der dritte oder ein späterer in drei Jahren; grob 99 davon hatten nicht genug eigenes Geld und entfielen.
**Nicht betroffen:** Moral (`BOOST`), Vertrauen (`TRUST`), Absagen (`REFUSE_ABOVE`).
**Nicht geprüft:** der Manager-Verein im Lauf (nur Test); ob Vereine mit Geld weiter zu oft wechseln, zeigt erst der Lauf.

**Laufumfang (Vorschlag):** 4 Welten × 8 Saisons statt 12. In S5-L7 war das Karussell nach 8 Saisons schon klar zu sehen (Sommerwechsel 148 gegen 47 und 42), die Krisen-Quote lag bei 56 % (12 Saisons: 56 %). Vergleich: S5-L5, S5-L6 und S5-L7 auf 8 Saisons gekürzt: 77 / 61 / 56 %.
**Entschieden (Matthias 28.12.2026, 11:32):** 4 Welten × 12 Saisons, Vergleich also mit den vollen Werten 72,7 / 63,3 / 56,2 %. Die Lesart bleibt, Messungenauigkeit der Quote dann etwa ±7.

**Lesart vorab (für 8 Saisons geschrieben):** Sommerwechsel und Vereine mit drei und mehr Wechseln deutlich unter S5-L7 = Karussell gebremst. Krisen-Quote grob ±9: ab 70 % Ziel erreicht; 61–69 % etwa wie ohne die Änderungen, Matthias entscheidet; unter 61 % Ursache nicht behoben. Langsame Entwicklungen (Konten Liga 2) lassen sich mit 8 Saisons nur bis dahin vergleichen.
