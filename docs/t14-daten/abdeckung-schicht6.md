# T-14 Schicht 6 – Abdeckungsliste „Wirtschaft“ (Fassung 1, 28.12.2026)

Aus der Code-Analyse (`wirtschaft-codeanalyse.md`, `wirtschaft-stellschrauben.csv`) und den Finanzseiten der Oberfläche gelesen. **Noch nichts gerechnet.** Alle Ziele hat Matthias am 28.12.2026 entschieden (Abschnitt E); als Nächstes folgt die Gegenprüfung durch einen zweiten Chat („Was fehlt?“, `docs/t14-abdeckung-pruefauftrag-schicht6.md`).

**Aufbau:** A Mechanismen · B Zahlen, die der Spieler sieht · **C Regression** · D nicht in dieser Schicht · E Entscheidungen · F fehlende Messfühler · G Vollständigkeit

**Lesart**
- **Heute:** Lauf S5-L8 (4 Welten × 12 Saisons, Liga 1 / 2 / 3), aus der eingefrorenen Basis `basen/schicht5.csv`; „–“ = nicht ausgewertet.
- **Ziel:** **E** = entschieden (A-140 oder Abschnitt E) · **V** = Vorschlag von Claude, von Matthias als **Startwert** übernommen (E8), nach den Rohdaten anpassbar · **genau** = Regel, muss immer stimmen · **o. Z.** = ohne Ziel, nur beobachten (E10).
- **Messung:** **B** = steht im Bericht · **R** = aus den Rohdaten von S5-L8 ableitbar, kein neuer Lauf · **F** = neuer Messfühler nötig · **T** = Test am Code · **S** = Standbild oder `simlab strategie`.
- **W** = steht auch in der Standard-Überwachung und damit in der Regression (Teil C).
- DEL-Werte dienen nur als grobe Orientierung (Matthias 28.12.2026).

## A Mechanismen

### A-I Finanzplan und Konto

| # | Mechanismus | Stellschrauben | Kennzahl | Ziel | Heute | Messung |
|---|---|---|---|---|---|---|
| A1 | Plan zielt auf Ergebnis 0 | `K22`, `LEAD.BUILD_RATE`, `ONE_OFF_YEARS` | Überschuss vom Umsatz (Liga 3 ab Saison 7) | **E −0,5 bis 2 %** in allen Ligen (E1) | −0,15 / 0,09 / −0,06 | B |
| A2 | wie A1 | wie A1 | Vereine mit Verlust **W** | E 40–57 % | 54,6 / 54,2 / 55,3 | B |
| A3 | geplanter Verlust | `ONE_OFF_YEARS` | Verlustvereine, deren Plan schon einen Verlust vorsah | o. Z.; trennt Bauart von Pech | – | R |
| A4 | Spielerbudget wird ausgegeben | Finanzplan, Platzplan | Nutzung am 1. September **W** | E 92–100 % | 95,1 / 95,8 / 95,1 | B |
| A5 | Untergrenze aus dem Stresstest | `CHARACTER`, `LEAD.RISK_FLOOR`, `EIGEN_FLOOR`, `TRUST_FLOOR`, `ATT_DOWN`, `PLAYOFFS_LOST`, `BONUS_EXTRA`, `FREE_SLOTS_DOWN`, `SAFE_PLAYOFF_HOMES` | Untergrenze in % vom Umsatz je Liga und Vereinstyp (Median) | o. Z. | – | R |
| A6 | Obergrenze | `RELEGATION_SHARE`, `SPONSOR_REPLACE_BAD`, `PATRON_RISK_MOOD` | Konto der vier Reichsten **W** und Änderung über den Lauf **W** | E 5–20 %; ±10 Punkte | 19,6 / 13,1 / 9,5; −3,8 / −2,8 / −9,8 | B |
| A7 | Aufbau unter der Untergrenze | `BUILD_RATE` | erreichter ÷ geplanter Aufbau (Median); Saisons in Folge darunter (Ø) | V mind. 0,5; höchstens 3 | –; 2,5 (alle Ligen) | R; B |
| A8 | Tilgung | `DEBT.CARRY_SHARE`, `CARRY_MAX`, `INTEREST_YEAR` | erreichte ÷ geplante Tilgung (Median) | V mind. 0,5 | rund 0,4 (S5-L3) | R |
| A9 | Plan gegen Ergebnis | `EVT.PLAN_SHARE`, `CALC.PLAN_TICKETS`, `IN_SEASON_SEASONS`, `BUDGET_PLAN.FREE_SLOT_EXPECT` | Konto gegen Finanzplan: Median; schwächstes Zehntel | V ±3 %; mind. −12 % | 0,1 / 0,3 / 0,0; −6,3 / −6,6 / −7,6 | B |
| A10 | erwarteter Kontostand der Vereinsführung (O-139) | `flow/economy.ts`, `clubPlan.ts` | Konto minus `planEnd` (Median, vom Umsatz) | V ±1 % | – | R |
| A11 | Kreditlinie und Transfersperre | `DEBT.CREDIT_LINE` | Vereine mit Sperre in der Saison | V höchstens 10 % | 0 / 2,4 / 2,3 | B |

### A-II Sparstufen und Notlage

| # | Mechanismus | Stellschrauben | Kennzahl | Ziel | Heute | Messung |
|---|---|---|---|---|---|---|
| A12 | Stufe 1 (Aufbaujahr, O-122) | Untergrenze, `BUILD_RATE`, `HYSTERESIS` | Vereinsmonate in Stufe 1+; dazu Vereinssaisons in langer Stufe 1 (mindestens sechs Monate, nie Stufe 2), die am Saisonende höchstens 2 % vom Umsatz schlechter stehen als `planEnd`, gegen denselben Anteil aller Vereine der Liga | V höchstens 25 / 35 / 40 %, nach dem Umbau aus E2 neu festlegen; Anteil o. Z. | 15,3 / 25,7 / 37,4; lange Stufe 1 49 / 51 / 65 %, alle 65 / 66 / 66 % (S5-L8, vor O-139) | B; R |
| A13 | Stufe 2+ (O-34) | wie A12 | Vereinsmonate in Stufe 2+ **W** | E höchstens 5 / 8 / 10 % | 2,0 / 5,5 / 8,0 | B |
| A14 | **Flattern** (O-48) | `HYSTERESIS` | Vereinssaisons mit 5 und mehr Wechseln zwischen Stufe 1 und 2 | V höchstens 3 % | – (früher 11 % in Liga 3) | R |
| A15 | Konto im Minus | alle in A-I | Vereine im Minus am Saisonende **W** | E höchstens 15 % | 12,2 / 17,4 / 17,1 | B |
| A16 | Minus führt in die Krise (O-122, E3.57) | `TRUST_ENTER_STAGE2`, `DEBT.TRUST_*` | kippende Vereine: im Minus gestartet gegen die übrigen | o. Z.; Richtung muss kleiner werden | 42 gegen 7 % | R |
| A17 | tief im Minus (O-120) | wie A8 | Vereine, die drei Jahre nach einem tiefen Minus (−8 % vom Umsatz) wieder heraus sind, **eine Quote über alle Ligen**; wer in die Regionalliga verschwunden ist, zählt als nicht geschafft, Zahl daneben; je Liga nur zur Info; länger als zwei Saisons darunter, je Welt | **E mind. 60 %** (E4); V höchstens 2 | 57 % (21 von 37, davon 6 verschwunden; S5-L8); 2 | R; B |
| A18 | Gehaltsverzicht, Notprogramm, Auflösungen | `AI_MONEY.WAIVER_*`, `SHED_MAX`, `LEAD.RELEASE_*`, `CRED_*` | Fälle je Liga und Saison | o. Z.; 0 melden (tote Regel) | – | R / F |
| A19 | Sanierung, Zwangsabstieg, Insolvenz | `restructuring.ts`, `DEBT.TRUST_FORCED_DOWN`, `ACCEPT_*` | Insolvenzen und Zwangsabstiege je Welt und 10 Saisons (Regelprüfung) | E je höchstens 1 | 0,21 und 0,21 | B |

### A-III Überschuss und Bauen

| # | Mechanismus | Stellschrauben | Kennzahl | Ziel | Heute | Messung |
|---|---|---|---|---|---|---|
| A20 | Töpfe je Lage | `SURPLUS_SHARE`, `stance` | Überschuss vom Umsatz je Lage; Verteilung auf Kader / Halle / Geschäftsstelle / Nachwuchs / Reisen / Prestige / Rest | o. Z. | – | F |
| A21 | **Tribünen, wenn die Halle voll ist** (O-123) | `AI_VENUE.SOLDOUT_SHARE`, `SURPLUS_SHARE.survive` | Vereine mit zwei Saisons in Folge meist ausverkaufter Halle, die binnen drei Jahren ausbauen – je Lage getrennt | V mind. 50 % in jeder Lage; für Ziel Klassenerhalt gilt E3 (rentabel, tragbar) | –; rund 54 % aller Vereine sind im Mai in der Lage „survive“ (Ziel Klassenerhalt oder Stufe 1+), dort steht kein einziger Bau im Protokoll. Je Welt und Saison 1,3 Tribünenblöcke gegen 9,1 Raumausbauten | R |
| A22 | **Aufsteiger wächst** (O-123, O-126) | wie A21, `PROMOTION.PHASE` | Plätze eines Aufsteigers in Liga 1 nach sechs Saisons gegen die Ankunft | o. Z., beobachten (E3, Matthias 28.12.2026) | +3 % (S5-L2) | R |
| A23 | Bauausgaben | `VENUE.*_PER_SEAT`, `*_COST`, `CITY_SHARE` | Bauausgaben vom Umsatz **W** | E 1–4 / 0,5–3 / 0,2–2 % | 1,7 / 0,9 / 0,3 | B |
| A24 | Bauen lohnt sich (Rest O-35) | `VENUE.*`, `ROOMS.*`, `stance` | Mehreinnahmen der zwei Saisons nach dem Bau gegen Rate und Unterhalt, Tribünen (Median) | V mind. 1,0 | – | R |
| A25 | Kredite | `LOAN`, `LOAN_SHARE`, `LOAN_MAX_SHARE`, `LOAN_MAX_ARENA`, `AI_VENUE.RESERVE` | Raten vom Umsatz beim Bestellen eines Kredits, getrennt nach Tribüne, übriger Halle, Lizenzauflagen und Akademie; bei Ziel Klassenerhalt dazu Tribünenraten vom Durchschnittsumsatz der Liga darunter | genau: beim Bestellen alle Raten höchstens 8 % (Halle 25 %), Lizenzauflagen ausgenommen; mit E3 Tribünenraten höchstens 2 % | – | R |
| A26 | Eigentum, Betreiber, Neubau | `BUY_*`, `BUY_MARGIN`, `NEW_*`, `OPERATOR.*` | Übernahmen und Neubauten je Welt | o. Z.; 0 melden (tote Regel) | 0 | B |
| A27 | Räume, Komfort, Stilllegung | `ROOM_ORDER`, `ROOM_CAP`, `COMFORT_FILL`, `MOTHBALL`, `ROOMS.*` | Verteilung der Stufen je Liga; stillgelegte Räume nach Abstieg | o. Z. | Verteilung in `t10.md` | B / F |
| A28 | Lizenzauflagen der Halle | `LICENCE_ROOMS`, `LICENCE_COMFORT`, `LICENCE_FINE`, `AWAY_*` | Vereine mit Strafe je Liga und Saison | V höchstens 2 | 0 / 0 / – | B |
| A69 | **Pflichtbau beim Absteiger** (B-60, nach der Gegenprüfung) | `ROOMS.LICENCE_ROOMS`, `LICENCE_COMFORT`, `VENUE.LOAN` | neue Kreditraten eines Absteigers im Mai für Auflagen, die in der kommenden Liga nicht gelten | genau: 0 | 10 von 14 direkten Absteigern aus Liga 1 mit höheren Raten, Median +75 T€ im Jahr | F; T |
| A29 | Geschäftsstelle und Läden | `DEGRESSIVE.*`, `INVEST`, `SALES`, `MARKETING`, `FANCARE`, `ADMIN`, `MEDIA_TEAM`, `SHOPS`, `AI_BUSINESS`, `GM_AMP` | Verteilung der Stufen je Liga: häufigste Stufe | V höchstens 85 % (sonst keine echte Entscheidung) | L1: Fanbetreuung hoch 94 %, Vertrieb hoch 90 % | B |
| A30 | Nachwuchs aus dem Überschuss | `ACADEMY.AI_SURPLUS_MAX`, `AI_CUT_FROM`, `COSTS.YOUTH_*` | Ausbau und Kürzung binnen zwei Jahren **W**; Ausgaben vom Umsatz | E höchstens 0,5; o. Z. | 0,05 / 0,14 / 0,36; rund 6 / 8 / 8 % | B |

### A-IV Vereinsgelände (P-23)

| # | Mechanismus | Stellschrauben | Kennzahl | Ziel | Heute | Messung |
|---|---|---|---|---|---|---|
| A31 | Bauen (O-63) | `POINT_PRICE`, `STATUE_*`, `CLAIM_*`, `SEASON_*`, `AI_MAX_ORDERS`, `AI_VENUE.SPARE` | Bausumme nach 12 Saisons: Viertelfinalist / Dauermeister (in 10 Saisons mindestens 3 Titel und mindestens 3 weitere Halbfinals); dazu Referenzrechnung mit einem gedachten Verein, 10 × Meister in 10 Saisons | **E Viertelfinalist 2–5, Dauermeister 4–8, Referenz 8–16 Mio. €** (E6; Konzept 3 / 15); hart geprüft wird die Referenz | Dauermeister in S5-L8: 3 Vereine, 2,55 / 3,55 / 4,05 Mio. €; Referenz überschlägig 8–16 Mio. € | R (Endwelten); Referenz T |
| A32 | Unterhalt und Verfall | `UPKEEP_SHARE`, `DECAY*`, `RENOVATE_*` | höchster Unterhalt vom Gehaltsrahmen **W** | E höchstens 15 % | – (erst im nächsten Lauf) | B |
| A33 | Vertrauensabzug | `TRUST_TOL`, `TRUST_PER_YEAR`, `TRUST_MAX_YEARS` | Abzug je Verein und Saison | V Liga 2 und 3: 0; Liga 1 höchstens 1,5 | – | R |
| A34 | **Mit gegen ohne P-23** (T-15) | `P23.ON` | Konto der vier Reichsten, Insolvenzen, Stufe 2+ | V Konto oben niedriger als ohne, Insolvenzen gleich | – | Variantenlauf |

### A-V Zuschauer und Preise

| # | Mechanismus | Stellschrauben | Kennzahl | Ziel | Heute | Messung |
|---|---|---|---|---|---|---|
| A35 | Nachfrage | `CATCHMENT`, `DEMAND`, `CROWD`, `ST.WEEKDAY`, `DAY_SWING` | Auslastung **W** | E 86–95 / 78–90 / 70–83 % | 91,9 / 86,6 / 80,0 | B |
| A36 | volle Hallen | wie A35, Ausbau | Heimspiele mit abgewiesenen Fans **W** | E höchstens 40 / 33 / 20 % | 34,2 / 26,6 / 12,1 | B |
| A37 | Preise der KI | `PRICE_SEASON`, `ST.REF_PRICE`, `PROFILE_PRICE`, `aiPriceStrategy` | Ticketpreis gegen den üblichen Preis (Median, Spanne); Anteil Erhöhung / Senkung / unverändert je Saison | V 0,9–1,15; Schritte o. Z. | – | F |
| A38 | Preisgrenze | `ELASTICITY`, `PRICE_PAIN`, `ACCEPT_*`, `FANS.PRICE` | einträglichster Preis gegen den üblichen Preis **je Andrang** (Nachfrage zum üblichen Preis ÷ Plätze; Sonde 4 aus Schicht 1), einmal ohne und einmal mit Fanstimmung über eine Saison | **E** (E7): Andrang 1: 0,9–1,1 · Andrang 2: 1,2–1,45 · Andrang 3,75: 1,45–1,7; doppelter Preis lohnt sich nie | Formel ohne Stimmung, Sitz / Steh: 1,0 / 1,0 · 1,29 / 1,26 · 1,39 / 1,34 | S |
| A39 | Fanbasis über die Jahre | `FAN_POTENTIAL`, `FANS`, `STADIUM_TRAITS` | Änderung der Fanbasis je Liga über den Lauf; Spanne in der Liga | V ±5 Punkte; Spanne o. Z. | – | R |
| A40 | Dauerkarten | `ST.ST_*`, `PLAN_UPLIFT` | Anteil an den Ticketerlösen | o. Z. | – | R |
| A41 | Catering und Fanshop | `ST.SPEND`, `LEVEL`, `LEASE_*`, `SHOP_*`, `ROOMS.KIOSK_*` | Erlös je Zuschauer; Anteil Eigenbetrieb und Pacht | o. Z. | Catering 1.937 / 708 / 365 T€ | R |

### A-VI Sponsoren, Medien, Geldgeber

| # | Mechanismus | Stellschrauben | Kennzahl | Ziel | Heute | Messung |
|---|---|---|---|---|---|---|
| A42 | Schere arm und reich | `MARKET_VALUE.SPREAD`, `CITY`, `LEAGUE_BASE`, `TYPE`, `FANS` | Einnahmen Top 4 gegen Bottom 4 **W** | E höchstens 2,5 | 2,58 / 2,02 / 2,01 | B |
| A70 | **Playoff-Preise der KI** (nach der Gegenprüfung) | `ACCEPT_PLAYOFF`, Playoff-Aufschlag (Standard 25 %), `PRICE_PAIN.STEEP`, `CAP` | Einnahmen nach der Hauptrunde Top 4 gegen Bottom 4 in Liga 1, zusammen mit A42 lesen; gegen den direkten Vorgängerlauf | o. Z.; steigt die Schere in A42, Aufschlag der KI auf 15 % senken (E7) | – | R |
| A43 | wie A42, über die Jahre | wie A42 | Etat **W** und Gehälter **W** reichster zu ärmstem; Trend der Etats **W** | E 3,5; 4; ±10 % | 3,28 / 2,48 / 2,37; 4,09 / 3,12 / 3,78; +4,9 / −9,1 / −0,1 | B |
| A44 | Erfolg und Sponsorengeld | `GOAL_STEP`, `GOAL_MAX` | Sponsorenfaktor aus dem Saisonziel (Ø) | V 0,97–1,03 | 1,00 / 0,99 / 0,99 | B |
| A45 | Boni und Aktionen im Plan | `SPONSOR_ACTIONS`, `FINE.*_CHANCE` | geplant ÷ gebucht: Boni **W**, Aktionen | E 0,9–1,1; V gleich | 0,98 / 0,97 / 0,97; 1,09 / 0,97 / 0,93 | B |
| A46 | Verhandlung, Treue, Ausstiege | `SPON.*`, `SPON_LOYALTY.*`, `SPONSOR_WORK.*`, `MARKET_VALUE.STAIN*` | leere Flächen am 1. September; Ausstiege in der Saison je Verein | V höchstens 5 % der Flächen; o. Z. | – | F |
| A47 | **Ligawechsel** (O-126) | `PROMOTION.PHASE`, `SPON.CLAUSE_*` | Umsatz des Aufsteigers gegen den Ligaschnitt im vierten Jahr (wer sich so lange hält); Jahr 1 zur Info | **E mind. 65 %** (E3) | 53 % (S5-L3) | R |
| A48 | Mäzen | `BACKER.*` | Ausstiege **W**; Minus ausgeglichen; Bitten je Saison | E 0,2–1,5; o. Z. | 0,63; 22 / 22 / 24 %; unter 0,1 | B |
| A49 | Konzernzuschuss, Spendenaufruf | `CORP_*`, `DONATION_*` | Fälle je Liga und Saison | o. Z.; 0 melden | – | F |
| A50 | Medien und Nachwuchsförderung | `E.MEDIA_PER_CLUB`, `YOUTH_FUND` | Topf je Liga: Einzahlung = Auszahlung | genau | – | T |
| A51 | Logen und Vermietung | `ROOMS.LOGE_*`, `VENUE.RENTAL_*` | Anteil der Vereine mit Logen; Erlös | o. Z. | L1 9 %; 21 T€ | B |

### A-VII Kosten

| # | Mechanismus | Stellschrauben | Kennzahl | Ziel | Heute | Messung |
|---|---|---|---|---|---|---|
| A52 | Personal | Schicht 5, `COSTS.SOCIAL` | Personalkosten-Anteil | V 55–65 / 50–60 / 45–55 % | 59,8 / 53,7 / 48,0 | B |
| A53 | Betrieb | `E.ARENA_*`, `COSTS.*`, `TRAVEL`, `EQUIPMENT`, `SECURITY.PER_FAN`, `VENUE.*UPKEEP*` | feste Kosten (ohne Personal, Bau, Nachwuchs) vom Umsatz, je Liga und Größe | o. Z. | – | R |
| A54 | Strafen und Pannen | `SECURITY.*`, `ADMIN.MISHAP*`, `ROOMS.*_FINE` | Strafen vom Umsatz | V höchstens 0,5 % | 0,15 / 0,16 / 0,11 | B |
| A55 | **Abfindungen**, Trainerwechsel im Sommer getrennt (O-95) | `STAFF`-Abfindung, `RELEASE_FEE_*` | Abfindungen Trainer und Spieler vom Umsatz | V zusammen höchstens 0,5 % | Spieler und Berater 0,12 / 0,21 / 0,13; Trainer – | F |
| A56 | Prämien und Lager | `EVT.PLAYOFF_BONUS`, `CAMP.*` | Prämien; Sommerlager vom Umsatz | o. Z. | 1,6 / 1,3 / 1,0; 0,4 / 0,7 / 1,0 % | B |
| A57 | Geld aus Ereignissen, Werbedreh (A-60) | `EVT.MONEY_*`, `AI_PROMO_CHANCE` | Saldo der Ereignisse je Verein vom Umsatz | V ±0,5 % | – | R / F |

### A-VIII Auf- und Abstieg, Neulinge

| # | Mechanismus | Stellschrauben | Kennzahl | Ziel | Heute | Messung |
|---|---|---|---|---|---|---|
| A58 | Aufstiegslizenz | `LICENCE.*` | Saisons, in denen der Meister ohne Lizenz nicht aufsteigt | V höchstens 20 %; 0 melden | – / 9 / 11 % | B |
| A59 | Aufsteiger übersteht das erste Jahr | A21, A22, A47 | hält die Klasse **W**; Ergebnis im ersten Jahr vom Umsatz | E 50–80 / 65–95 %; V mind. −5 % | 65,9 / 79,5; – | B; R |
| A60 | **Absteiger** (O-131) | `MOTHBALL`, `RELEGATION_*`, L81 | Absteiger in Stufe 2+ im ersten Jahr **W** | E höchstens 25 % | – / 13,6 / **38,6** | B |
| A61 | **Nachwuchsspieler im Kader** (O-89) | Personalbudget, `YOUTH_FILL` | Verträge zum Mindestgehalt je Verein am 1. September; Absteiger getrennt | Absteiger **o. Z.** (E5, Matthias 28.12.2026); übrige V o. Z. | Probe 22.12.: 2,2 / 4,7 / 11,5; Absteiger 17,4 | R |
| A62 | **Neulinge** (O-32) | `newcomerLead`, `NEWCOMER_FIT_SHARE` | in den ersten drei Jahren: Anteil in Stufe 2+; Insolvenzen | **E höchstens 20 %; keine** (E5) | – | R |
| A63 | schwächste Vereine der Liga 3 (O-67) | feste Kosten, A5 | Ergebnis der drei ärmsten Vereine vom Umsatz | V mind. −3 % | – | R |

### A-IX Geldfluss und Grundregeln

| # | Mechanismus | Stellschrauben | Kennzahl | Ziel | Heute | Messung |
|---|---|---|---|---|---|---|
| A64 | jede Bewegung wird gebucht (B-59) | `ledger.ts` | Geld ohne Buchung – **auch im ersten Jahr eines Neulings**; Startgeld wird als „Startkapital“ gebucht (E5) | genau 0 | 0, Neulinge nicht erfasst | F |
| A65 | verschwindendes Geld | Abgang in die Regionalliga | Konto und Schulden der Abgänger je Saison | o. Z., ausweisen | 94 Vereinssaisons ohne Bilanz | F |
| A66 | Geldmenge | alle | Zuwachs aller Konten vom Umsatz | V ±1 % | −0,13 / 0,07 / −0,55 | B |
| A67 | Umverteilung zwischen Vereinen | `YOUTH_FUND`, `POACH.FEE`, Ausbildungsentschädigung, Förderlizenz | Summe über alle Vereine | genau 0 | – | T |
| A68 | **keine einseitige Strategie gewinnt** | alle | Extremstrategien gegen Normalspiel (E9): alles in den Kader · alles in die Halle · massiv in die Jugend (vor allem Liga 2 und 3). Kader und Halle acht Saisons, Jugend mindestens zwölf, weil Talente Jahre bis zu den Profis brauchen | V keine bringt mehr als +10 % Punkte bei gesundem Konto; Jugend darf sich in Liga 2 und 3 lohnen, aber nicht als einzige sinnvolle Wahl | – | S; Strategien fehlen im Labor (F9) |

## B Zahlen, die der Spieler sieht

**Art der Prüfung:** Die meisten Zahlen müssen nur **genau** stimmen: Die Anzeige rechnet mit derselben Funktion wie das Spiel. Ihre Höhe prüft die Zeile in Teil A.

| # | Seite | Zahl | Prüfung | Bezug |
|---|---|---|---|---|
| B1 | Finanzen | Kontostand, Ergebnis bisher, Etat | genau, T: Summe der Buchungen = Änderung des Kontos | A64 |
| B2 | Finanzen | Hochrechnung Saisonende, Liquiditätsverlauf | V Fehler der Hochrechnung im Januar: Median höchstens 3 % vom Umsatz; **F** | A9 |
| B3 | Finanzen | Spanne des Geschäftsführers („etwa zwischen … und …“) | V Ergebnis liegt in mind. 70 % der Fälle darin; **F** | A9 |
| B4 | Finanzen | Saisonkalkulation Plan / Ist / Hochrechnung / Vorjahr, je Posten und Kostenart | genau, T: Posten = Summe der Kostenarten | A64 |
| B5 | Finanzen | Gehaltsetat, Gesamt ÷ Rahmen | genau, T: gleich `frameUse` | A4 |
| B6 | Finanzen | Kreditlinie, Transfersperre, Etatkürzung, Erklärtext „Was passiert bei Schulden?“ | genau; Text gegen Code lesen (Stufen, Zins 8 %, Sanierung) | A8, A11, A19 |
| B7 | Finanzen | Aufstiegslizenz: drei Bedingungen | genau, T: gleich `licenceCheck` | A58 |
| B8 | Finanzen | Krisenschritte: Gehaltsverzicht, Notprogramm, Notausgang | genau, T; Häufigkeit A18 | A18 |
| B9 | Finanzen | Abschlussbilanz früherer Saisons | genau, T: gleich `history` | A64 |
| B10 | Sponsoren | Sponsoring fix, Boni möglich, Ansehen mit Aufschlüsselung | genau, T | A42, A44 |
| B11 | Sponsoren | Angebot, Gegenangebot, Laufzeit, Klauseln, Zufriedenheit, Treue | genau, T; Verhandeln bringt V +5–15 % gegenüber sofort annehmen; **S** | A46 |
| B12 | Sponsoren | Pflichttermine offen und erledigt | genau, T | A46, A57 |
| B13 | Zuschauer | Erwartung und Vorverkauf je Heimspiel | V Erwartung gegen Besuch: Median ±5 %; **R / F** | A35 |
| B14 | Zuschauer | Auslastung, Abgewiesen, Ausverkauft, Stimmung, Heimvorteil | genau, T | A35, A36 |
| B15 | Zuschauer | Eintrittspreise, übliches Preisniveau, Hinweis zur Preisgrenze | genau, T | A37, A38 |
| B16 | Zuschauer | Catering: Eigenbetrieb gegen Pacht | V keine Wahl ist immer besser; **S** | A41 |
| B17 | Halle | Preis, Kreditrate, Dauer und Plätze je Bau | genau, T: Angebot = Buchung | A23, A25 |
| B18 | Halle | Unterhalt, Vermietung, Logen, Stilllegen und Wiedereröffnen | genau, T | A27, A51 |
| B19 | Halle | Lizenzauflagen mit Frist und Strafe | genau, T | A28 |
| B20 | Geschäftsstelle | Einschätzung der nächsten Stufe (Spanne) | V wahrer Wert liegt in mind. 70 % darin; **S** | A29 |
| B21 | Geschäftsstelle | Kosten der Stufen, Risiko der Sicherheit, Verbandsurteil | genau, T | A29, A54 |
| B22 | Gelände | Prestige, Erwartung, Unterhalt, Renovierung | genau, T; Höhe A31–A33 | A31 |
| B23 | Geldgeber | Zuschuss, Höhe der Bitte, Stimmung, Warnung „die letzte Bitte“ | genau, T | A48, A49 |
| B24 | Vorstand | Finanznote (`BOARD.FINANCE`, `BOARD_WEIGHTS`), Vertrauen, Ziel-Pakete, Nachverhandeln | V Finanznote passt zum Ergebnis gegen Plan: Note 1–2 nie bei Konto unter der Untergrenze; **R** | A10 |
| B25 | Übersicht | Finanzlage im Stimmungsbarometer, Gehälter vom Etat | genau, T | A4 |
| B26 | Nachwuchs | Nachwuchsförderung: Sterne, Auszahlung, Abgabe | genau, T | A50 |
| B27 | Sommer | Sanierungsauflage: Ziel und Folgen | genau, T | A19 |
| B28 | Meldungen | Vorfälle, Pannen, Krisensitzung, Aufatmen | V höchstens zwei Geldmeldungen je Monat; **F** | A14, A54 |

## C Regression

**Grundlage:** die Standard-Überwachung (`docs/t14-messgroessen.md`). Das sind 77 Größen mit 211 Zeilen in der Basis, dazu die Regelprüfungen. Verglichen wird mit `basen/schicht5.csv` und `basen/schicht4.csv`; der Vergleich läuft am Ende jedes Laufs von selbst (`regression.md`).

### C1 Welche Basis wofür

| Basis | Rolle | Begründung |
|---|---|---|
| **Schicht 5** (S5-L8, Welten 2026–2029) | **maßgeblich**, Ampel und Wert | direkter Vorgängerstand, neue Ziele, enthält auch alle Zeilen aus Schicht 1–4 |
| Schicht 4 (S4-L2) | Gegenprobe, nur Wert | Ziele dort noch alt. 152 von 385 Zeilen waren schon bei S5-L8 verschoben und wurden mit Schicht 5 freigegeben. Gemeldet wird nur, was **neu** dazukommt |

**Ausgangslage der Schicht 5:** 197 Zeilen grün, 11 gelb, 3 rot. Schicht 6 darf keine davon verschlechtern, ohne dass Matthias es entscheidet.

### C2 Eigene Größen dieser Schicht (Block „Geld“)

Hier sind Änderungen **gewollt**. Vor jedem Lauf wird die erwartete Richtung aufgeschrieben; nur was dagegen läuft, ist ein Befund.

| Größe | Zeile | Ampel heute (L1 / L2 / L3) |
|---|---|---|
| Spielerbudget genutzt · Verlust · Konto der vier Reichsten · dessen Änderung | A4, A2, A6 | 🟢🟢🟢 bei allen vier |
| Sparstufe 2+ | A13 | 🟢🟢🟢 |
| Konto im Minus | A15 | 🟢🟡🟡 |
| Absteiger in Stufe 2+ | A60 | – 🟢🔴 |
| Etat reichster zu ärmstem | A43 | 🟢🟢🟢 |
| Gehälter reichster zu ärmstem | A43 | 🟡🟢🟢 |
| Einnahmen Top 4 gegen Bottom 4 | A42 | 🟡🟢🟢 |
| Trend der Etats | A43 | 🟢🟡🟢 |
| Auslastung · abgewiesene Fans | A35, A36 | 🟢🟢🟢 bei beiden |
| Sponsorenboni · Mäzen steigt aus | A45, A48 | 🟢 |
| Bauausgaben | A23 | 🟢🟢🟢 |
| höchster Unterhalt des Geländes | A32 | ohne Basiswert |

### C3 Fremde Größen, die sich über das Geld verschieben können

Diese Schichten sind freigegeben und gesperrt. Verschiebt sich hier etwas, entscheidet Matthias: zurück oder neue Basis.

| Block | Größen | Weg vom Geld dorthin | Vorsicht, heute schon |
|---|---|---|---|
| Kader und Markt | Vereine über 105 % · belegte Plätze · **abgehängter Verein** · Preis Stärke 9 · Preisabstand · Punkte für 15 % mehr Budget | Spielerbudget | abgehängt L1 🟡 29,6 %; L2 genau an der Grenze |
| Kader und Markt | Zusagen über doppeltem Preis · **zwei Bieter** · zurück nach einem Jahr | Geld der Reichen im Wettbewerb | zwei Bieter L1 🟡 |
| Kader und Markt | Trainerwechsel · höchstes Trainergehalt | Vertrauen, Stufe 2, Abfindungen | – |
| Nachwuchs | Eigengewächse · U23-Plätze · Ausbau und Kürzung | Nachwuchs-Topf, Sparen in Liga 3 | – |
| Saison | **Top 4 gegen Bottom 4** · Schlusslicht · Ausreißer-Serie | Spreizung der Budgets | Top 4 L1 80,3 (Grenze 82); Schlusslicht L1 🟡 |
| Saison | **Aufsteiger hält die Klasse** · Neulinge: Punkte je Spiel | Halle und Einnahmen der Aufsteiger, Startpolster | – |
| Saison | Ziel erreicht · **Jobgefahr** · Hauptrunden-Erster wird Meister · Außenseiter-Serien | Finanznote, Saisonziel aus dem Geld | Jobgefahr L3 24,3 (Grenze 27) |
| Zustand | kippende Vereine · **nach einer Krise** · Krisen ab 60 Wochen · Moral-Hochphase | Minus und Stufe 2 führen in die Krise | nach einer Krise 🔴 58 %, **soll Schicht 6 lösen**; Moral L3 🔴 |
| Zustand | Euphorie ab 60 Wochen · Spieltage mit Top-Zustand | Erfolg der reichen Vereine | Euphorie 10,2 (Grenze 12) |
| Zustand | Fitness · Frische im roten Bereich · Verletzungen | Geld für Lager, Diagnostik, Räume, Reisen | Frische L3 7,8 (Grenze 8) |
| Zustand | Spiele mit Platzhaltern | Kadergröße armer Vereine | L3 1,9 (Grenze 2) |
| Langzeit | Stärke-Drift · Spieler 11–12 und ab 13 · Meister · Dynastien | Geld für Nachwuchs und Kader | beide Spielergruppen 🟡 |

**Fett** = am ehesten betroffen, nach jedem Lauf zuerst lesen.

### C4 Größen ohne direkten Weg vom Geld

Tore, Schüsse, Fangquote, Überzahl, Scorer, Eiszeiten, Siegchance je Stärkepunkt, Heimsiege, Kabine, Drift von Moral und Form, Ø Alter, Startwelt.
- Sie laufen mit und werden gemeldet, falls sie kippen. Eine echte Verschiebung wäre ein Zeichen für eine ungewollte Nebenwirkung.
- Die **Startwelt** muss **genau gleich** bleiben, solange der Generator nicht angefasst wird. Ein Unterschied ist ein Fehler.
- **Taktik im Labor** ist nicht nötig: Die Engine ist gesperrt.

### C5 Regelprüfungen

Laufen in jedem Lauf, Ziel ist immer „kein Verstoß“. Für diese Schicht wichtig: Insolvenzen und Zwangsabstiege, Mäzen steigt nach einer Bitte aus, Kernrollen unbesetzt, NaN in den Finanzen, Prestigebau auf Kredit, Kontostand ohne Buchung (mit A64 erweitert).

### C6 Wann ein Unterschied zählt

1. **Ampel schlechter als in der Basis:** immer vorlegen.
2. **Ampel gleich, Wert außerhalb des 95-%-Intervalls:** vorlegen, wenn die Größe in C3 steht oder mehrere Größen derselben Mechanik in dieselbe Richtung gehen. Bei 211 Zeilen liegen rund 10 rein zufällig außerhalb.
3. **Größen aus C2:** nur vorlegen, wenn sie gegen die vorher notierte Richtung laufen.
4. Verglichen wird auf denselben Welten 2026–2029 und über gleich viele Saisons. Ein kürzerer Lauf wird gegen die gekürzte Basis verglichen; Trendgrößen brauchen mindestens 7 Saisons.
5. Nach der Freigabe wird `basen/schicht6.csv` eingefroren.

**Zwei Größen ohne Basiswert:** höchstes Trainergehalt und höchster Unterhalt des Geländes. Sie bekommen ihren ersten Wert mit dem ersten Lauf und zählen erst danach zur Regression.

## D Nicht in dieser Schicht

| Was | Wohin |
|---|---|
| Engine, Anzeige, Zustand, Saisonziel, Kaderbildung (`SLOT_PLAN`, `BASE_PRICE`, `TALENT_EXIT`, `LOYAL`, `DYNASTY`, `GROWTH`, `FINE`-Preise, `SQUAD`) | freigegeben und gesperrt; nur über Teil C beobachtet |
| `KNOWLEDGE` (Unschärfe der Schätzung) | Schicht 5; hier nur über B3 und B20 |
| `COACH_FIRE`, `TROUBLE_RELEASE`, `BOARD_STREAK`, `BOARD_T14`, `PLAN.TRUST_*`, `LEAD.TASK_*`, `CLAIM_ADAPT`, `GOAL_*` | Schicht 3 und 4; ihr Geldanteil steht in A16 und A55 |
| `GOAL_WEIGHTS`, `LEAD_DATES`, übrige `BOARD`-Werte (Saisonziel, Planungstermine, Sommergespräche) | Schicht 4 und 5 |
| `P12`, `BOOKS` | Schalter und Speichertiefe, keine Balancing-Werte |
| `TEAM_FUND` (Teamkasse) | Schicht 3; Betrag klein, in A57 enthalten |
| Talente, Entwicklung, Abwerbung, Basis-Teams (`ACADEMY` ohne Kosten, `BASIS`, `POACH` ohne `FEE`) | Schicht 7 |
| Wirkung der Räume auf Fitness, Medizin, Training (`ROOMS.MED_COST`, `TRAIN_GAIN`, `LOCKER_*`) | Schicht 3; hier nur Kosten |
| `SITE` (Baustellen-Ereignisse), `GROUNDS.SHOW_*` | reine Inhalte |
| 59 Stellschrauben ohne Wirkung | A-144, Abbau am Ende der Schicht |

## E Entscheidungen (Schritt 3, alle am 28.12.2026)

| # | Frage | Zeilen |
|---|---|---|
| E1 | **Finanzplan – entschieden (Matthias 28.12.2026):** Der Plan zielt weiter auf Ergebnis 0, kein Sparziel (bestätigt L61) | A1, A3, A66 |
| E2 | **Sparstufe 1 – entschieden (Matthias 28.12.2026):** Sie ist ein Warnzeichen und gilt nur, wenn der Verein schlechter läuft als sein Plan. Wer sein Polster planmäßig aufbaut, füllt den Kader normal. Bedingungen: Umbau nur, wenn die Rohdaten zeigen, dass viele Vereine in Stufe 1 nach Plan laufen (Matthias 28.12.2026, nach der Gegenprüfung: höchstens 2 % vom Umsatz schlechter als der Plan, ähnlich oft wie alle Vereine der Liga; entschieden wird mit bereinigtem `planEnd`, O-139); Geld über dem Plan füllt zuerst das Polster; unter der Untergrenze wird nicht gebaut. Beobachten: Vereine im Minus (A15), in Liga 2 und 3 schon gelb | A12, A14 |
| E3 | **Tribünen und Aufsteiger – entschieden (Matthias 28.12.2026).** Vereine mit Ziel Klassenerhalt bauen eine Tribüne, wenn die Halle oft ausverkauft ist und sich der Bau innerhalb der Geduld des Vorstands zurückzahlt. Kredit nur mit Abstiegs-Check: die Raten der **Tribünenkredite** zusammen höchstens 2 % vom Umsatz nach einem Abstieg = Durchschnitt der Liga darunter (Startwert; geändert nach der Gegenprüfung, Matthias 28.12.2026: Pflichtbauten für die Lizenz und Akademiekredite zählen hier nicht mit); gilt nur für Ziel Klassenerhalt. Für jeden neuen freiwilligen Baukredit bleibt die Grenze von 8 % vom Umsatz für alle Raten, künftig einschließlich Akademie. In einer Sparstufe wird nicht gebaut. Hallenwachstum der Aufsteiger ohne Ziel (Vorsicht vor Krediten). Umsatz des Aufsteigers im **vierten** Jahr mindestens 65 % vom Ligaschnitt. Gebaut wird die Regel erst nach der Auswertung der Rohdaten (Schritt 5) | A21, A22, A47 |
| E4 | **Schuldner – entschieden (Matthias 28.12.2026):** Mindestens 60 % sind drei Jahre nach einem tiefen Minus (mehr als 8 % vom Umsatz) wieder heraus, gemessen über alle Ligen zusammen; wer in die Regionalliga verschwindet, zählt als nicht geschafft (geändert nach der Gegenprüfung, Matthias 28.12.2026; vorher „in allen Ligen“). Offen: A7, A8, A63 (mit E8 bestätigen) | A7, A8, A17, A63 |
| E5 | **Absteiger und Neulinge – entschieden (Matthias 28.12.2026):** Nachwuchsspieler im Kader der Absteiger ohne Ziel, nur beobachten. Neulinge in den ersten drei Jahren: höchstens 20 % in Stufe 2 oder höher, keine Insolvenz. Ihr Startgeld wird als „Startkapital“ gebucht, Betrag unverändert (B-59) | A60, A61, A62 |
| E6 | **P-23 – entschieden (Matthias 28.12.2026):** Bausumme nach zwölf Saisons Viertelfinalist 2–5, Dauermeister 4–8 Mio. €, Referenz nach zehn Saisons 8–16 Mio. € (geändert nach der Gegenprüfung; vorher Dauermeister 8–16). **Dauermeister** = in 10 Saisons mindestens 3 × Meister und 3 × im Halbfinale (gezählt als 3 weitere Halbfinals ohne Titel); dazu als Referenzrechnung ein gedachter Verein, der 10 × Meister war. Der Vergleichslauf mit und ohne P-23 (T-15) wird auf jeden Fall gerechnet und gehört in den Laufplan | A31–A34 |
| E7 | **Ticketpreis des Managers – entschieden (Matthias 28.12.2026):** kein festes Band, der beste Preis steigt mit dem Andrang. Leitbild: 4.000 Plätze bei 15.000 Interessenten in Liga 1 – 40 € für den Sitzplatz (üblich 25 €) sollen aufgehen; deutlich höhere Preise kosten massiv Zuschauer. Umsetzung: `PRICE_PAIN.STEEP` 15 → rund 4 (Startwert, liegt unter der bisherigen Spanne 5–30), mit den übrigen Änderungen der Schicht. Die Preisgrenze der KI (100–118 %) bleibt, erst beobachten: Sonst könnte die Schere in Liga 1 weiter aufgehen. **Playoffs (Matthias 28.12.2026, nach der Gegenprüfung):** Der KI-Aufschlag von 25 % bleibt vorerst, obwohl die Fans nur 15 % akzeptieren und die KI dadurch von der neuen Regel profitiert; Wirkung im nächsten Lauf messen (A70), bei größerer Schere auf 15 % senken. Hinweistext im Spiel auf 15 % (B-61) | A37–A39, B15, B16 |
| E8 | **Übrige Zielvorschläge – entschieden (Matthias 28.12.2026):** alle „V“ in A und B als Startwerte übernommen | A44–A57 |
| E9 | **Einseitige Strategien – entschieden (Matthias 28.12.2026):** alles in den Kader, alles in die Halle, massiv in die Jugend (vor allem in Liga 2 und 3). „Nur sparen“ wird nicht getestet. Größe des Laufs im Laufplan | A68 |
| E10 | **Zeilen ohne Ziel – bestätigt (Matthias 28.12.2026)** | alle |
| E11 | **Regression – entschieden (Matthias 28.12.2026):** Schicht 5 maßgeblich, Schicht 4 nur Gegenprobe; Regeln aus C6 | C |
| E12 | **Pflichtbauten der Absteiger – entschieden (Matthias 28.12.2026, B-60):** Wer absteigt, prüft im Mai die Lizenzauflagen der kommenden Liga; für alle anderen Vereine ändert sich nichts. Umbau zusammen mit den übrigen Änderungen der Schicht 6 | A69, A25, A60 |

## F Fehlende Messfühler

Nur im Labor, kein Spielcode. Alle zusammen vor dem ersten Lauf bauen, damit ein Lauf alles misst.

| # | Messfühler | Zeilen |
|---|---|---|
| F1 | Überschuss je Lage und Topf, einzeln je Verein | A20 |
| F2 | Ticketpreis gegen üblichen Preis und Preisschritt je Saison | A37 |
| F3 | leere Sponsorenflächen, Ausstiege in der Saison | A46 |
| F4 | Abfindungen getrennt: Spieler, Trainer in der Saison, Trainer im Sommer | A55 |
| F5 | Neulinge und Abgänger in der Geldprüfung | A64, A65 |
| F6 | Hochrechnung im Januar und Spanne des Geschäftsführers gegen das Ergebnis | B2, B3 |
| F7 | Konzernzuschuss, Spenden, Notprogramm, stillgelegte Räume zählen | A18, A27, A49 |
| F8 | erwartete Zuschauer je Heimspiel, Zahl der Geldmeldungen | B13, B28 |
| F9 | drei Strategien im Labor: Kader, Halle, Jugend auf Maximum. Vorhanden sind bisher nur Sparvarianten (Jugend `min`/`standard`, kein Ausbau, Büro und Personal `min`) und der Faktor auf das Spielerbudget | A68 |

**Ohne neuen Lauf auswertbar** (Rohdaten S5-L8 auf dem Laptop): alle Zeilen mit **R**. Das ist Schritt 5.

## G Vollständigkeit

- **Stellschrauben:** Alle 74 Objekte aus `wirtschaft-stellschrauben.csv` mit wirksamen Werten stehen in A, B oder D (per Skript geprüft). Geprüft ist die Gruppe, nicht jeder einzelne Schlüssel.
- **Standard-Überwachung:** Alle Mechaniken stehen in C2, C3 oder C4. Alle Größen des Blocks „Geld“ haben eine Zeile in A.
- **Offene Punkte:** O-32, O-34 (über A13), O-48, O-63, O-67, O-89, O-95, O-120, O-122, O-123, O-126, O-131, O-139, A-60, B-59, T-15 haben eine Zeile. A-56, A-78, A-93 und A-144 sind Umbauten ohne Kennzahl; für sie gilt der gleiche Fingerabdruck.

**Nicht geprüft**
- Die Finanzseiten sind im Code gelesen, nicht im Browser angesehen.
- Handy-Ansicht (O-133) und Texte der Hilfe gehören zu Schicht 9.
- Ob die Rohdaten auf dem Laptop für jede R-Zeile vollständig sind, zeigt Schritt 5.
- Die Ziele „V“ sind Startwerte nach heutigem Wert und Spielgefühl, nicht aus echten Zahlen abgeleitet.
- Die Ziele stehen noch nicht in `data/lab/analyse.ts`. Sie kommen nach der Gegenprüfung zusammen mit den Messfühlern auf `t14-runde`.
