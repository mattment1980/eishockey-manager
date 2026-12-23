# T-14 Schicht 5 – Abdeckungsliste „Kader und Markt“ (Entwurf, 23.12.2026)

Runde-Chat. **Noch nichts gerechnet, kein Code geändert.** Aus dem Code gelesen (Stand `main` 36a979b1). Bänder aus DEL/DEL2 folgen in
Schritt 2 (`kader-markt-del.md`), offene Ziele entscheidet Matthias (Abschnitt E), danach Gegenprüfung durch einen zweiten Chat.

- **Art:** **DEL** = Band aus echten Zahlen (Liga 1 = DEL, Liga 2 = DEL2), Recherche offen · **Design** = beschlossenes Ziel bzw. Entscheidung offen (E…) ·
  **genau** = Regel, muss immer stimmen · **ohne Ziel (V)** = Vorschlag „ohne Ziel“, Matthias entscheidet gesammelt (E10).
- **Heute** = Lauf S4-L2 (8 Welten × 11 Saisons, Code ff203f9), Liga 1 / 2 / 3; „–“ = nicht im Bericht.
- **Messung:** **B** = steht im Bericht · **R** = aus vorhandenen Rohdaten oder Endwelten von S4-L2 ableitbar, Auswertung fehlt · **F** = neuer Messfühler ·
  **S** = Standbild · **T** = Test am Code.

## A Mechanismen (Stellschrauben-Gruppen)

### A-I Gehaltsrahmen und freies Geld (O-58, O-92, O-27, O-98)

| # | Mechanismus | Stellschrauben | Kennzahl | Band | Art | Heute | Messung |
|---|---|---|---|---|---|---|---|
| A1 | Nutzung des Gehaltsrahmens (Ziel für den neu gezogenen Rahmen, E5.1) | Rahmen aus `planLead`, `LEAD.ONE_OFF_YEARS`, `BUILD_RATE`; `SQUAD.PRE_SHARE`, `SLOT_RESERVE` (gesperrt, S3-18) | Gehälter, Nebenleistungen, Staff ÷ Rahmen | 90–100 % | Design, **E1** (C1) | 76 / 84 / 80 %, richtig gerechnet rund 78 / 88 / 89 % (C11) | B, korrigieren |
| A2 | wie A1 | wie A1 | Personalkosten-Anteil am Umsatz | 55–65 %, je Liga prüfen | DEL, **E1** | 59 / 53 / 47 % | B |
| A3 | Geld bleibt liegen | wie A1, `AI_MONEY.RESERVE` | Kontostand Saisonende, Median vom Umsatz | 5–20 % | Design | 27 / 20 / 10 % | B |
| A4 | Reiche gegen arme Vereine | wie A1 | Nutzung nach Rang des Rahmens (1–3 / Mitte / letzte 3) | Abstand Rang 1–3 zum Rest klein, Grenze **E1** | Design | Liga 1 Rang 1 / 2 / 3 / 14: 55 / 62 / 69 / 91 % (S4-L1) | R |
| A5 | Reich und erfolglos | wie A1 | Vereine mit Konto über 30 % vom Umsatz ohne Playoffs in 2 Saisons | ≤ 5 % | Design | – | R |
| A6 | Rahmen kauft Stärke (O-27) | `SALARY.*` (Startpreise), `SALARY_MARKET`, A8–A10 | Rahmen +15 % → Stärke, gepaart | Liga 1 ≥ +0,3; Liga 2, 3 **E2** | Design | +0,02 bis +0,29 (alt) | `simlab verein` |
| A7 | Finanzielle Spreizung über die Jahre (O-98) | A1, Preisgelder (Schicht 6) | Rahmen und Kadersumme reichster ÷ ärmster je Saison | Rahmen Start ≤ 3,5 (E4.15); Verlauf **E3** | Design | Start 3,2 / 3,2 / 3,5; Verlauf – | R |

### A-II Kaderplanung der KI

| # | Mechanismus | Stellschrauben | Kennzahl | Band | Art | Heute | Messung |
|---|---|---|---|---|---|---|---|
| A8 | Lücken füllen, Aufrüsten in der Vorplanung | `UPGRADE_FROM_ROOM` 0,04, `UPGRADE_STEP`, `UPGRADES_MAX` 5, `UPGRADE_MARGIN` 10 (= 1,0 Anzeige), `ROSTER_CAP` 27, `ROOM_VALUE` | Aufrüstungen je Verein und Saison; Grund, warum keiner kommt | ohne Ziel (V), Diagnose zu A1 | ohne Ziel (V) | Gründe nur je Welt, nicht je Verein | F |
| A9 | Tausch im Sommer bei vollem Kader | `SWAP_FROM_ROOM` 0,06, `MAX_CONTRACT_SHARE` 0,12, Ablöse 80 % | Tausche je Verein und Sommer | ohne Ziel (V) | ohne Ziel (V) | – | F |
| A10 | Laufende Verträge ersetzen | **gibt es nicht** (O-58) | Anteil Stammspieler, für die ein bezahlbarer besserer frei wäre | Entscheidung nach Schritt 4 | Design | – | R/S |
| A11 | Gebote und Nachbessern | `SALARY_MARKET.BID_MAX`, `SQUAD.PAY_FACTOR`, `RAISES`, `MAX_CONTRACT` | Abschlussgehalt ÷ Marktpreis; Abschlüsse je Angebot | ohne Ziel (V) | ohne Ziel (V) | „Budget“ ist der häufigste Ablehnungsgrund (rund 12.900 je Welt und Saison, C6) | F |
| A12 | Kadergröße und Positionen (Rest O-57) | `TARGET` 14/9/2, `CUT_KEEP` 13/8/2, `GROUP_MAX` 18/10/4, `DEPTH_EXTRA`, `maxRoster` 28 | Kadergröße Ø; F / D / G je Verein; Vereinswochen unter der Mindestbesetzung | DEL / DEL2 / **E4**; unter Mindestbesetzung 0 | DEL + genau | Liga 3 26,0; Liga 1, 2 – | B (L3), R |
| A13 | Ersatz für Abgänge in der Saison (O-90) | Ereignis `lageFreigabe`, `TROUBLE_RELEASE`, `PROTECT_TOP`, `REQUEST_*` | Stammspieler, die in der Saison gehen; davon binnen 6 Wochen ersetzt, bei freiem Rahmen | **E5** | Design | Einzelfall Hamburg 2031 (Kader 29 → 23) | R (Abgänge aus `spielerstand`), F (Grund) |
| A14 | Eigene Spieler verlängern (A-32) | `HOMEGROWN_DISCOUNT`, `BOND.UTIL_*`, `YOUNG.FIRST_TALK_UNTIL`, Vorplanung `LEAD_DATES` | Verlängerungen je Welt und Saison; Anteil der Auslaufenden, die bleiben | DEL / DEL2 / **E4** | DEL, nur beobachten (P-14) | 218 Zusagen zu Gesprächen je Welt und Saison (C7) | F |
| A15 | Umbruch | wie A8, A14, A16 | Neuzugänge je Verein und Sommer | DEL / DEL2 / **E4** | DEL | – | R |
| A16 | Vertragslaufzeiten | `contractYears` (Zeithorizont, Absicherung) | Anteil 1 / 2 / 3+ Jahre | DEL / DEL2 / **E4** | DEL | – | R (`bis`) |
| A17 | Klauseln und Prämien | `RELEGATION_CUT`, `wantsRelegationClause`, `LEAGUE_CLAUSE_FROM`, `FINE.BONUS_*`, `FINE.START_CLAUSE_*`, `OUTLOOK` | Verträge mit Klausel; Prämientabelle gegen Messung | Tabelle ≤ 10 Punkte auf Rang 1–4 (E4.12), Rest ohne Ziel (V) | Design | Tabelle im Ziel; je Welt und Saison 370 Abstiegsklauseln, 229 Ligaverträge | B |
| A18 | Spielertypen und Stars (O-83, K8.5) | A8–A11, Importregel, `STRONG_IMPORTS` | a) Ø Punkte Top 10 · 50+ · 20+ Tore; b) Stars (ab 13) je Verein: höchster Verein, Anteil der drei reichsten; c) Preis je Typ über die Jahre ≤ 1,5× | a) Bänder Schicht 2; b) **E6**; c) ≤ 1,5× | DEL / Design | a) Top 10 58 / 61 / 56 | B, R, S |

### A-III Preise

| # | Mechanismus | Stellschrauben | Kennzahl | Band | Art | Heute | Messung |
|---|---|---|---|---|---|---|---|
| A19 | Gehaltsniveau je Rolle | `SALARY.*`, `ANCHORS`, `TOP_SLOPE`, `LO_FACTOR`, `MID_CURVE` | Gehalt Spitze / Stamm / Ergänzung je Liga | DEL / DEL2 / **E4** (Quellen dünn) | DEL (Schätzung) | – | R |
| A20 | Preisverlauf über die Jahre | `SALARY_MARKET` `STEP_MAX`, `SENS`, `DEAL_PULL`, `SMOOTH`, `ACTIVITY_FULL` | Preis je Stärkeband (8,5–9,5 · 10,5–11,5 · 12,5–13,5), letzte ÷ erste gezählte Saison | **E7** | Design | nur 8,5–9,5: 31 → 14 / 31 → 15 / 29 → 14 T€ (**C2**) | B (ein Band), R |
| A21 | Torhüter (O-80) | `SALARY_MARKET` je Positionsgruppe, Auswahlwert der KI | Wirkung je € Torhüter ÷ Feldspieler | ≤ 1,5× (wie K8.5), **E8** | Design | 1,5–2,3× (19.12.) | S (`t14-preis.ts`) |
| A22 | Junge Deutsche | `POTENTIAL_EXP`, U23-Regel | Gehalt junger Deutscher (Stärke 10–12) ÷ beste Jahre | ohne Ziel (V), melden über 130 % | ohne Ziel (V) | 117 % | B |
| A23 | Ausländer | `ABROAD_TOP_SHARE`, `ABROAD_SLOPE`, `STRONG_IMPORTS`, `importSlots` 11/6/4 | Ausländer je Kader und je Aufgebot; Gehalt gegen Deutsche gleicher Stärke | DEL / DEL2 / **E4**; nie über dem Limit | DEL + genau | Liga 3: 11 % Ausländer im Kader | R, T |
| A24 | Forderung Vereinsloser | `ASK_DROP`, `FLOOR`, `EARLY_EXIT_*`, `YOUNG.LEAVE_AGE` | Vereinslose ab Stärke 11 zum Saisonstart; Abgänge aus der Welt | **E9** | Design | 14,3 je Welt | B, F |
| A25 | Nachschub im Sommer | `FREE_AGENTS.POOL_BUFFER`, `FRESH_BY_NEED`, `FRESH_BAND`, `FRESH_LEVELS`, `STRONG_IMPORTS` | neue Spieler je Sommer; davon unter Vertrag zum Saisonstart | ohne Ziel (V); Drift → Schicht 7 | ohne Ziel (V) | – | F |

### A-IV Entscheidung der Spieler

| # | Mechanismus | Stellschrauben | Kennzahl | Band | Art | Heute | Messung |
|---|---|---|---|---|---|---|---|
| A26 | Nutzen eines Angebots | `UTILITY.*`, `PREFS`, `PERK_VALUE`, `MARKET_TRAITS`, `CALM_OFFER`, `BEST_FRIEND_OFFER`, `HORIZON_WEIGHT`, `GROWTH` | Gründe der Wahl (Geld, Rolle, Sport, Treue …): Anteil am Ausschlag | kein Grund über 60 % – Vorschlag, **E10** | Design | – | F |
| A27 | Wechsel in tiefere Ligen | `STEP_DOWN`, `STEP_DOWN_MAX_AGE`, `PRESTIGE_DOWN` | Spieler ab 12,5 unter 30, die tiefer gehen, je Sommer | ≤ 1 (M-03) bestätigen, **E9** | Design | 3,8 (im Bericht nur „Info“) | B |
| A28 | Aufstieg der Besten | `CAP_WISH`, `CAP_WISH_SPORT`, Ausstiegsklausel | Spieler über der Ligagrenze, die bleiben | ohne Ziel (V) | ohne Ziel (V) | – | R |
| A29 | Wechselwünsche (Grundlinie Schicht 3) | `BOND.WISH` | Wechselwünsche je Verein | ohne Ziel; Ausreißer über 20 melden (O-65) | ohne Ziel (E3.9) | 1,3 / 2,1 / 1,7 (S3-L4) | B |

### A-V Junge Deutsche und Förderlizenz (K-18)

| # | Mechanismus | Stellschrauben | Kennzahl | Band | Art | Heute | Messung |
|---|---|---|---|---|---|---|---|
| A30 | U23-Regel | `YOUNG.SLOTS`, `TARGET_*`, `FILL_*` | Pflichtplätze mit Vertragsspielern; Platzhalter | Regel genau; Platzhalter ≤ 5 % (Vorschlag) | genau + Design, **E10** | 99,4 / 98,3 % | B |
| A31 | Anteil Junger | wie A30, `YOUNG_BONUS` | U23 im Kader je Verein; Eiszeit der U23 | DEL / DEL2 | DEL | 5,2 / 6,7; Eiszeit nur eigene 2,7 / 3,9 / 2,4 % | B |
| A32 | Drei Reihen gegen Platzhalter (O-33) | `LINE_COST`, `FILL_GAP`, `STANDARD_PENALTY` | Spiele mit drei Reihen wegen leerer Plätze; Strategie „nur Gehälter“ gegen Standard (A-06) | nie besser als Standard | Design | 0 / 0,1 %; Strategie-Lauf alt | B, Strategie-Lauf |
| A33 | Vereinslose junge Deutsche (O-47) | `KEEP_*`, `LEAVE_AGE`, A24 | Stärke 9 bis unter 11 je Welt | ≤ 2 | Design | 3,1 | B |
| A34 | Übernahme und Erstverhandlungsrecht | `KEEP_YEAR_GAIN`, `KEEP_POINT_EURO`, `KEEP_MAX`, `FIRST_TALK_UNTIL` | Eigengewächse im letzten Jahr, die bleiben | ohne Ziel (V) | ohne Ziel (V) | 32 / 21 / 16 % | B |
| A35 | Ausbildungsentschädigung | `FEE_*` | Zahlungen je Liga; Ertrag gegen Kosten der Akademie | ohne Ziel (V); Ertrag → Schicht 6 | ohne Ziel (V) | 142 / 52 / 47 T€; Ertrag 0,69 / 0,53 / 0,12 | B |
| A36 | Kooperation und Förderlizenz | `COOP_*` | Förderspieler, Rückrufe, gebrochene Zusagen | ohne Ziel (V); **A-46: E11** | ohne Ziel (V) | 5,0 / 0,7 geschickt je Saison; Rückrufe 52 % | B |

### A-VI Staff-Markt

| # | Mechanismus | Stellschrauben | Kennzahl | Band | Art | Heute | Messung |
|---|---|---|---|---|---|---|---|
| A37 | Preis und Güte | `STAFF_QUALITY`, `SALARY_POWER_ROLE`, `STAFF_TERM_DISCOUNT`, `COACH_CHANGE.SALARY` | Staff-Anteil am Rahmen; Können je Rolle und Liga | ohne Ziel (V); O-61 bestätigt | ohne Ziel (V) | 13 / 21 / 24 % der Personalsumme (aus dem Geldfluss) | B, S |
| A38 | Spitzentrainer für kleine Ligen (O-91) | **keine Regel**: `hireStaff` prüft nur Stelle und Höchstzahl (C4) | bester Cheftrainer, den ein Verein der Liga 2 / 3 holen kann, gegen Ø seiner Liga | **E12** | Design | Liga 2: Können 16 für 324 T€ | S |
| A39 | Freie Leute (O-93) | `STAFF_POOL`, `ensureStaff` | freie Cheftrainer und übrige Rollen je Saison | stabil (± 2 über 10 Saisons), Vorschlag **E12** | Design | 22 → 34 in sieben Saisons (C3) | F (Zähler) |

### A-VII Nur für den Manager-Verein

| # | Mechanismus | Stellschrauben | Kennzahl | Band | Art | Heute | Messung |
|---|---|---|---|---|---|---|---|
| A40 | Berater-Anrufe und Tryout | `AGENTS.*` | Wirkung je € der Geheimtipps im Mittel gegen den Markt | im Mittel nicht besser als der Markt – Vorschlag **E10** | Design | – | S |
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
| B8 | Kader, Planer | Gehalt, Laufzeit, Gehaltsetat mit Balken | genau; Begriff mal „Gehaltsetat“, mal „Gehaltsrahmen“ (→ Schicht 9) |
| B9 | Finanzen, Saisonstart | Gehälter in % vom Rahmen, Ampel ab 95 / 102 % | A1; passt die Ampel zum Ergebnis aus E1? |
| B10 | Suchaufträge, Bericht des Sportdirektors | „≈ Gehalt“, Höchstgehalt | wie B1 |
| B11 | Staff | Gehaltsforderung, Abfindung, Verlängerung (+3 %, −3 % je Jahr) | A37, genau |
| B12 | Jugend, Kooperation | Förderspieler, Rückruf, Eiszeit-Zusage; **Statistik beim Partner fehlt** (A-46) | A36, E11 |
| B13 | Meldungen | Wechsel, Verlängerung, Auflösung, Zusage/Absage, Konkurrenz bessert nach, Versprechen | genau, T; Zahl je Woche ohne Ziel (V) |
| B14 | Berater-Fenster | Anpreisung, Forderung, Tryout-Preis | A40 |

„Marktwert“ eines Spielers zeigt das Spiel nicht; Ablösen gibt es nicht. Der Begriff steht nur bei Sponsoren und im Staff-Gespräch.

## C Funde beim Lesen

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
- `ACADEMY`, `BASIS`, `YOUTH_*`, `POACH`, Jahrgangsgröße, Stärke-Drift → Schicht 7. Nachwuchsspieler je Verein (O-89) → Schicht 6.
- `COACH_CHANGE` (Schub, Vertrauen), `PSYCH_STAFF`, `FAN_FAV`, `PROMISE_MORALE` → Schicht 3, fertig.
- `TEAM_FUND`, `LEAD.TASK_*`, `CHARACTER` → Schicht 3/4/6. Auslandsligen → P-13. Markt-Umbau → P-14.

## E Entscheidungen (Matthias)

| # | Frage | Zeilen |
|---|---|---|
| E1 | Rahmen, Personalkosten, Überschuss (C1). **Richtung entschieden (E5.1, 23.12.2026):** Der Rahmen wird anders gezogen; ihn auszuschöpfen darf nicht zu Verlust führen. Kein getrennter Topf für Einmalgeld (E5.2). **Offen:** Prämien abziehen; wie die KI den Rahmen ausgibt (A8–A10) | A1, A2, A4 |
| E2 | Rahmen +15 % kauft Stärke: Ziel für Liga 2 und 3 | A6 |
| E3 | Finanzielle Spreizung über die Jahre: Grenze | A7 |
| E4 | Designziele Liga 3 (Kadergröße, Wechsel, Laufzeiten, Ausländer, Gehälter) – nach der Recherche | A12, A14–A16, A19, A23 |
| E5 | Stammspieler, die in der Saison gehen: wie viele müssen ersetzt werden (O-90)? | A13 |
| E6 | Bündelung der Stars: Grenze | A18 |
| E7 | Gehälter über die Jahre: wie stark dürfen sie fallen oder steigen (C2)? | A20 |
| E8 | Torhüter: Ziel je € | A21 |
| E9 | Starke Vereinslose zum Saisonstart, Wechsel in tiefere Ligen | A24, A27 |
| E10 | Sammelentscheidung „ohne Ziel (V)“ und kleine Vorschläge | A8, A9, A11, A17, A22, A25, A26, A28, A30, A34–A37, A40, B3, B13 |
| E11 | Förderspieler zählen bei beiden Vereinen (A-46)? | A36, B12 |
| E12 | Staff-Markt: Absage für kleine Vereine, Zahl freier Leute (O-91, O-93) | A38, A39 |

## F Querbezüge

- Rahmen (A1) → Aufrüsten (A8–A10) → Bündelung der Stars (A18) → Playoff-Überraschungen (A44) → Titelchance und Prämien (A45, A17).
- Rahmen (A1) → Personalkosten (A2) → Konto (A3) → Einmalgeld → wieder Rahmen (A1): Kreislauf, siehe C1. Dazu A47 und Schicht 6.
- Nachschub (A25) → Vereinslose (A24, A33) → Preise (A20) → Kaufkraft kleiner Vereine (A6) → Drift der Ligen (Schicht 7).
- Abgänge (A13) → Stärke → Krisen (A48, A43) → Jobgefahr (A42).

## G Werkzeuge, die fehlen

Nutzung nach Rang (A4, A5), Spreizung je Saison (A7), Kader, Umbruch, Laufzeiten, Ausländer (A12–A16, A23) und Preis je Band (A20) aus vorhandenen Daten auswerten;
neue Fühler: Ablehnungsgrund **je Verein** (A8, A11), Unterschriften (A14), Grund der Abgänge (A13), Ausschlag der Wahl (A26), Zähler für Staff und Abgänge aus der Welt (A24, A39).
