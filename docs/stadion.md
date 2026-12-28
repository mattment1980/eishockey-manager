# Stadionbetrieb & Zuschauer (Meilenstein 12a)

Stand: 27.11.2026

Vereinsgelände, Ruhmeshalle und Ansehen des Vereins (P-23): `docs/vereinsgelaende.md`.

## Entscheidungen Matthias

1. **Drei Platzbereiche:** Stehplatz, Sitzplatz, Business/VIP – je eigener Preis, eigene Nachfrage und Preisempfindlichkeit.
2. **Spieltagsaktionen:** eigener Aktionsplatz je Heimspiel (kostet keine Trainingseinheit). Die bisherigen stadionbezogenen Termine (Kindertag, Ticketaktion/Familientag, Sponsorenabend/Business-Spieltag) sind dorthin umgezogen.
3. **Catering-Betrieb als Entscheidung:** Eigenbetrieb = Risiko und Ertrag; Pächter = sicheres Einkommen.
4. **Zuschauer wirken auf den Heimvorteil** – über die **Menge** (Auslastung) und die **Art** (Stimmung in der Halle).
5. **Dauerkarten** kommen später mit dem Ausbau der Sommerpause.

## Aufbau im Code

| Datei | Inhalt |
|---|---|
| `core/stadium.ts` | Parameter `ST`, Halle (`seatsOf`), Preise (`pricesOf`, `refPrices`, `changePrices`), Nachfrage (`homeGameForecast`), Heimvorteil (`homeEdgeOf`), Catering (`cateringOf`), Fanshop (`shopMonth`), Abrechnung (`settleHomeGame`), Planung (`expectedHomeGame`, `expectedShopSeason`), Geschäftsführer/KI (`stadiumMonth`, `strategyPrices`, `suggestAction`), Fanbasis (`fanBaseChange`), Laden alter Stände (`ensureStadium`) |
| `core/stadiumActions.ts` | Katalog der Spieltagsaktionen (`ACTIONS`). Neue Aktion = neuer Eintrag |
| `core/economy.ts` | bucht: Eintritt (`tickets`/`playoffs`), `catering`, `merch` (Fanshop), Kosten `matchday` (Wareneinsatz, Personal, Fanshop, Aktionen) |
| `core/matchday.ts` | Prognose je Heimspiel **vor** dem Anpfiff (`homeEdge` an die Engine), Abrechnung nach dem Spiel |
| `config/engine.ts` | `HOME` (Standard ohne Zuschauer, z. B. CLI), `HOME_BASE`, `HOME_CROWD`, `HOME_ATMOS` |
| `data/transition.ts` | Fanbasis beim Saisonwechsel (Nachricht für den eigenen Verein) |
| `web/views/Stadium.tsx` | Reiter Verein › Stadion |

Schema v16: `Club.stadium` (Preise, Aufschläge, Catering, Fanshop, Leitlinie, Aktionen, Heimspiel-Berichte), `Club.rivals`, `Club.arena.seats`. Alte Spielstände bekommen beim Laden Platzaufteilung und Derby-Paare (`ensureStadium`).

## Nachfrage je Heimspiel

Grundnachfrage = Fanbasis × 76 × (0,5 + 0,4 × Fanbasis/100). Darauf wirken (additiv, als Prozent angezeigt):

| Faktor | Wirkung |
|---|---|
| Tabellenplatz | ±10 % (ab Spieltag 6) |
| Form (letzte 5) | ±6 % |
| Gegner | Fanbasis und Tabellenplatz des Gegners, etwa −4 … +8 % |
| Derby | +18 % (1 Rivale je Verein) |
| Wettbewerb | Playoffs +15 % + 6 % je Runde; Pre-Playoffs/Playdowns +10 % |
| Wochentag | Sa/So +4 %, Fr 0, Mo–Do −5 … −8 % |
| Saisonphase | Saisonauftakt +10 %, Feiertage (26.12.–6.1.) +8 %, November −4 % |
| Fanstimmung | ±12 % |
| Stars und Eigengewächse | −3 … +7 % |
| Events (Vereinsleben) | Zuschauerbonus aus M10 |
| Spieltagsaktion | je Bereich, mit Abnutzung |
| Zufall | ±4 % |

Je Bereich: Anteil der Plätze × Preisfaktor `(üblicher Preis / Preis)^Elastizität` (Steh 1,2 · Sitz 0,9 · Business 0,6), Stehplatz zusätzlich mit der Fanstimmung, Business mit der Sponsorenstimmung. In den Playoffs akzeptieren die Fans bis 25 % Aufschlag, bei Topspielen (Derby, Top 4, Playoffs) bis 10 %. Gästefans füllen einen Gästeblock im Stehplatzbereich (Derby ×2,2, Playoffs ×1,6). Überhang auf Stehplätzen weicht zu 35 % auf Sitzplätze aus; der Rest wird abgewiesen.

Übliche Preise: Steh 16 €, Sitz 25 €, Business 62 € × Profil (Konzern 1,14 … Aufsteiger 0,86). Hallenaufteilung nach Profil (z. B. Tradition 60/36/4 %, Konzern 42/50/8 %).

## Stimmung und Heimvorteil

Stimmung (0–100) = 5 + 35 × Auslastung + Stehplatzanteil (bis 25) + Fanstimmung + Derby 10 + Playoffs 6–14 + Gästeblock (bis 5) + Aktion.
Heimvorteil = `HOME_BASE` 0,010 + `HOME_CROWD` 0,025 × Auslastung + `HOME_ATMOS` 0,017 × Stimmung/100 → Spanne etwa 0,025–0,052, Liga-Schnitt ≈ 0,040 (= bisheriger fester Wert `HOME`). Heimsiege über 8 Testsaisons unverändert (57,6 % neu gegenüber 57,5 % vorher).

## Catering und Fanshop

- Ausgaben je Kopf: Steh 8 €, Sitz 9 €, Business 30 € (Sponsorenstimmung) × Angebot (Basis 0,85 / Standard 1 / Premium 1,2) × Preisniveau (günstig 0,9 / normal 1 / teuer 1,08) × Sieg, Derby, Playoffs, Aktion; ab 90 % Auslastung Wartezeiten (Premium halbiert den Abschlag). Preisniveau wirkt je Heimspiel leicht auf die Fanstimmung.
- **Eigenbetrieb:** Umsatz gehört dem Verein; Wareneinsatz 34–42 %, Personal 0,9 € je Platz und Heimspiel (auch bei leerer Halle), 4 % Störfall je Heimspiel (3–9 T€). Geschäftsführer senkt die Kosten leicht.
- **Pächter:** feste Pacht 2,2 € je Platz und Heimspiel (nach Angebotsstufe) plus 8 % vom Umsatz.
- Faustregel: Bei voller Halle bringt der Eigenbetrieb rund 15–25 % mehr, bei ~60 % Auslastung ist der Pächter besser.
- Wechsel des Modells sofort vor dem ersten Heimspiel einer Saison und in der Sommerpause, sonst zur nächsten Saison (`nextMode`).
- **Fanshop** (monatlich): Fanbasis × 380 € × Größe (klein/normal/groß) × Erfolg × Saisonkurve (September, Dezember, Playoffs stark; Sommer schwach); Wareneinsatz 45 % + Fixkosten 2/4/7 T€.

## Spieltagsaktionen

| Aktion | Wirkung | Nachteil |
|---|---|---|
| Familientag | Steh/Sitz +16/22 % Nachfrage, Fans, Fanbasis | 30 % Rabatt auf Steh- und Sitzplätze; nur Hauptrunde |
| Kindertag | Fanbasis +0,8, Vorstand, Moral, Freikarten 5 % | 8 T€ |
| Business-Spieltag / Sponsorenabend | Business +35 %, 25 T€, Sponsorenstimmung, **Pflichttermin** | Spieler: Frische, etwas Moral; ruhigere Halle |
| Fan-Tag mit Choreo | Stimmung +14 (Heimvorteil), Fans | 5 T€, Pause 4 Heimspiele |
| Studenten- und Azubitag | junge Zuschauer, Fanbasis | Rabatt; am Wochenende halbe Wirkung |
| Retro-Spiel | Fanshop-Verkauf, Nachfrage | 12 T€, Flop bei schlechter Stimmung |
| Benefizspiel | Sponsoren, Vorstand, Fans | 20 % der Ticketeinnahmen gespendet |
| Ehrung einer Vereinslegende | Nachfrage, Stimmung, Moral | 6 T€, einmal pro Saison |
| Licht- und Lasershow | Nachfrage, Stimmung | 15 T€; nur Saisonauftakt, Derby, Playoffs |
| Freikarten für Vereine und Schulen | 20 % der Halle zusätzlich (ohne Eintritt), Fanbasis | kein Eintrittsgeld |

Wiederholungen in den letzten 4 Heimspielen schwächen die Wirkung (×0,6 je Wiederholung). Mit Geschäftsführer kann „Aktionen planen“ eingeschaltet werden (Vorschlag: Saisonauftakt → Lichtshow, Derby → Fan-Tag, offene Pflichttermine → Business-Spieltag, schwache Nachfrage → Familientag/Freikarten, sonst regelmäßig Kindertag).

## Geschäftsführer und KI

- Leitlinie fanfreundlich (90 % des üblichen Preises) / ausgewogen / gewinnorientiert (112 %); monatliche Anpassung nach den letzten Heimspielen (ausverkauft → +5 %, unter 60 % → −4 %), begrenzt auf 75–140 % des üblichen Preises.
- **Seit P-09 (E26, E39):** Preise einmal je Saison. KI und delegierender Geschäftsführer passen sie zur Sommerplanung (Saisonwechsel, `seasonPriceStep`) je Platzbereich an: erwartete Nachfrage der neuen Saison ab 100 % der Plätze → +5 %, unter 70 % → −5 %, dazwischen nichts (L71, vorher Auslastung der Vorsaison); Grenzen 75 % bis Obergrenze der Preishaltung (fanfreundlich 100 %, ausgewogen 110 %, gewinnorientiert 118 % des üblichen Preises, `PRICE_SEASON`). Keine Monatsanpassung, kein Rücksprung zum Zielpreis im Sommer; geplant wird mit den gesetzten Preisen. Der Manager ändert Preise, Playoff- und Topspiel-Aufschlag nur bis zum Dauerkartenverkauf (12.08.); danach gesperrt bis zum Saisonende, Playoffs eingeschlossen (`ticketPricesLocked`).
- KI-Vereine: Leitlinie nach Profil (Konzern gewinnorientiert, Ausbildungsverein/Aufsteiger fanfreundlich), Catering-Modell nach Profil (Tradition/Konzern Eigenbetrieb), keine Spieltagsaktionen.
- Preiserhöhungen kosten Fanstimmung (bis −8), Senkungen bringen etwas (bis +3).

## Fanbasis

Beim Saisonwechsel höchstens ±3 Punkte: Zuschauerzuspruch (Nachfrage gegen 80 % der Halle), Endplatzierung, Fanstimmung, Familien-/Nachwuchsaktionen, Familienpaket der Dauerkarten, Erlebnis (Stimmung), Marketing, Store – und die **Rückstellung zum Grundniveau** (K-13 1a, 08.12.2026). Die Fanbasis ändert sich **nur** über diese Saisonbilanz (Spieltagsaktionen und Familienpaket buchen nichts mehr direkt, B-04).

**Fanpotenzial (K-13 1a, ersetzt K-10 und die Rückkehr zur 50):** Die Fanbasis ist der Anteil des Einzugsgebiets, den der Verein erreicht. Ohne Zutun zieht sie zum **Grundniveau** = Stadtklasse (`FAN_POTENTIAL.BASE`, Großstädte wegen Konkurrenz niedriger: A 30 … E 58) + Historie (Ligaebenen der letzten 10 Saisons inkl. der laufenden aus dem Saisonarchiv, jüngere Saisons zählen mehr – Gewicht × 0,75 je Jahr; L1 +16, L2 +1, L3 0, L4 −3; je Titel +2, höchstens +4) + Vereinstyp (Tradition +3, Konzern +2). Darüber liegt ein Spielraum von 20 Punkten bis zum **Potenzial**. Rückstellung je Saison = 4 % des Abstands zum Grundniveau × (1 + u²), u = Ausschöpfung des Spielraums; positive Hebel (Marketing, Fanstimmung, Familienaktionen, Familienpaket, Erlebnis, Store) wirken × (1 − u). Gleichgewicht eines aktiven Vereins: Grundniveau + 7–16, Halbwert 3–5 Saisons. **Treuer Kern (K-13 1f):** Unter dem Grundniveau wirken alle Rückschläge (leere Halle, Platz, Stimmung, wenig Marketing) × (1 − Abstand / `CORE_DEPTH` 20); ab 20 Punkten darunter gehen keine Fans mehr verloren, die Rückstellung zieht wieder hoch. Vorher sank die Fanbasis kleiner Vereine in zu großen Hallen jedes Jahr weiter bis zur Insolvenz. Überfüllte Hallen mit vielen Abgewiesenen kosten etwas (Argument für 12b Stadionausbau).

## Balance (früheres Skript `econ-check` (heute `pnpm simlab`))

| | vorher | M12a |
|---|---|---|
| Ø Auslastung | 73 % | 77–79 % |
| Ganz ausverkauft | – | ≈ 12 % der Spiele |
| Heimsiege (8 Saisons, 2 Startwerte) | 57,5 % | 57,6 % |
| Ø Heimvorteil | 0,040 fest | 0,040 (0,025–0,052) |
| Catering + Merch netto je Verein | ≈ 460 T€ | ≈ 500 T€ |

Die Saisonplanung rechnet die erwarteten Spieltagserlöse aus den aktuellen Preisen (`expectedHomeGame` × `PLAN_UPLIFT`), die Sponsorenplanung gleicht aus. Seit L71: Der Erfolg zählt zur Hälfte wie in der Vorsaison, zur Hälfte wie auf dem erwarteten Platz (`PLAN_SPORT_SHARE`), und mehr als eine volle Halle wird nie geplant. Langzeit-Balance (`pnpm sim seasons 10`) unverändert.

## Offen

- Dauerkarten (mit dem Ausbau der Sommerpause; Geld vorab, Grundauslastung)
- Spieltagsaktionen für KI-Vereine
- Rivalitäten in der Datenwerkstatt bearbeiten (derzeit feste Paare aus dem Startwert)
- Zuschauerzahl und Stimmung im Live-Ticker
- 12b Stadionausbau: Plätze je Bereich, Komfort, Logen, Bauzeit, Finanzierung

## Nachfrage je Liga (29.11.2026)

**Grundnachfrage seit W-14 (02.12.2026):** Einzugsgebiet × Ligaebene × Kurve(Fanbasis) (`stadium/catchment.ts`). Die Stadtgröße (Einwohnerklasse A–E) legt das Potenzial fest, degressiv (`CATCHMENT.POTENTIAL` 15.000 … 5.800 bei Fanbasis 100 in Liga 1); mit allem „sehr gut“ füllt eine Großstadt knapp 20.000 Plätze. `DEMAND.LEVEL` 1 / 0,85 / 0,7. Der Weltgenerator setzt die Fanbasis so, dass die Halle zu Beginn passend gefüllt ist (`CATCHMENT.START_FILL`). Ziele Auslastung Hauptrunde: Liga 1 ≈ 82 %, Liga 2 ≈ 78 %, Liga 3 ≈ 72 %. Fanbasis je Saisonwechsel zusätzlich: Marketing (`INVEST.MARKETING_FANBASE` ±0,6, mit abnehmendem Ertrag zum Potenzial); die Konkurrenz in großen Städten steckt seit K-13 im Grundniveau (`FAN_POTENTIAL.BASE`). **Playoffs:** Zuschlag je Runde (`DEMAND.PLAYOFF_STAGE`: Achtel 18 %, Viertel 28 %, Halb 42 %, Finale 60 %) → Viertelfinale ≈ 85–90 %, Halbfinale ≈ 95 %, Finale meist ausverkauft. **Dauerkarten gelten auch in den Playoffs.**

## Halle & Ausbau (S-02a, 03.12.2026)

Konzept und Entscheidungen: Projekt `stadionausbau.md`. Code `core/venue/` (`layout.ts` Blöcke und offene Plätze, `build.ts` Bauangebote und Fertigstellung, `money.ts` Unterhalt, Raten, Vermietung, Komfort), Schema `schema/venue.ts` (`Club.venue`), Stellschrauben `config/venue.ts` (`VENUE`), Oberfläche Verein › Halle (`views/club/Venue.tsx`).

**Entscheidungen Matthias:** drei Besitzmodelle inklusive Übernahme und Neubau; feste Ausbaustufen blockweise (Unter-/Oberrang, Logen auf dem Unterrang); VIP-Räume und drei Komfortstufen mit Wirkung; Bauen auch während der Saison, großer Ausbau dauert länger; Räume Presse, Heim-/Gästekabine, Medizin, Kraftraum (dazu Kioske); Darstellung als Draufsicht; erst Aufbau und Kosten, Wirkungen der Räume danach gemeinsam festlegen.

- **Plätze:** `arena.capacity` und `arena.seats` werden aus den Blöcken abgeleitet (`syncArena`): Steh/Sitz je Block (abzüglich Sperren), Business = VIP-Plätze + Logen × 12. Alte Spielstände und neue Welten legen die Blöcke so an, dass alle drei Bereiche genau gleich bleiben (`layoutBlocks`; Unterrang von der Mitte der Längsseiten nach außen, dann Kurven, Rest in den Oberrang; Stehplätze bevorzugt in die Kurven). Ändert die Datenwerkstatt die Hallengröße, werden die Blöcke neu aufgeteilt.
- **Bauangebote** (`venueOptions`): neuer Block (Standard 550/500 Stehplätze im Unterrang, 650/550 im Oberrang, Sitzplätze × 0,6), Umbau Steh ↔ Sitz, Logenreihe (4 Logen), Komfort, Räume, Übernahme, Neubau. Ein Steckplatz/Raum hat höchstens eine Baustelle. Während des Neubaus keine Tribünenbauten.
- **Besitz:** städtische Halle – Stadt trägt `CITY_SHARE` (40 %) jeder Bausumme, Miete je Platz wie bisher (mehr Plätze = mehr Miete); Betreiber (Start ab 8.000 Plätzen) – nur Presse, Kabinen, Medizin, Kraftraum; eigene Halle – Miete 0, Unterhalt je Platz, Vermietung je Platz × Komfort.
- **Finanzierung** (`orderVenueBuild`): Eigenmittel (nur mit genug Geld auf dem Konto, Buchung `build` sofort) oder Kredit (Annuität 5 %, 8/15/25 Jahre, Rate ab sofort; der Vorstand lehnt ab, wenn alle Raten 8 % des Etats übersteigen, bei Kauf/Neubau 25 %). Keine Bauten mit Transfersperre. Seit T-14 Schicht 6 zählen die Raten der Akademie mit (`buildRates`): Halle und Akademie zusammen höchstens 8 % vom Umsatz, auch bei neuen Akademie-Bauten; Lizenzauflagen sind ausgenommen, Kauf und Neubau haben ihre eigene Grenze.
- **Laufende Kosten:** Unterhalt der Anlagen = 6 % des Werts (Räume, VIP, Komfort, Logen) je Saison (`venue`), Kreditraten (`build`); beide sind Teil der erwarteten Kosten → Gehaltsrahmen sinkt entsprechend.
- **Wirkung jetzt:** Plätze und Aufteilung (Zuschauer, Tickets, Catering, Miete), Komfort (Nachfragefaktor „Komfort der Halle“, Marktwert „Stadionerlebnis“), VIP (Business-Plätze). Räume: noch keine Wirkung.
- **Fertigstellung** täglich im Spieltagsablauf und in jeder Phase der Sommerpause (`finishVenueBuilds`), Meldung `stadium.build` (Info-Fenster).
- **KI-Ausbau** (`venue/ai.ts`, `AI_VENUE`, Regeln abgenickt von Matthias 03.12.2026): einmal je Sommer bei der Saisonbilanz (`data/summerFlow.ts`), mit denselben Bauangeboten und Prüfungen wie der Manager. (1) Mindestens die Hälfte der Heimspiele ausverkauft mit vielen Abgewiesenen → mit Wahrscheinlichkeit nach Vereinstyp (Konzern 0,9 … Aufsteiger 0,4) ein Block im Bereich mit dem größten Überhang (Unterrang zuerst; Business → VIP/Logen); kein Steckplatz frei, fast immer ausverkauft und viel Geld → selten Neubau. (2) Schlangen in mindestens der Hälfte der Heimspiele → Kioske. (3) Konto über 15 % des Etats → ein Raum in der Reihenfolge Medizin, Kraftraum, Heimkabine, VIP, Komfort (nur bei voller Halle), Presse – höchstens bis Stufe 3/2/1 in Liga 1/2/3. Höchstens 2 Aufträge je Sommer; Eigenmittel nur mit 12 % Reserve, sonst Kredit bis 4 % des Etats; nicht im Minus, nicht in Sanierung. Beim Aufstieg rüstet die KI die Gästekabine sofort auf die Pflichtstufe nach (`aiUpgradeFacility`). **T-14 Schicht 6:** Eine Tribüne muss sich mit den Fans rechnen, die wirklich draußen bleiben, zum Preis ihres Bereichs (`missedFans`, `venuePayback`). Bei Klassenerhalt und „Win now“ kommt sie vor dem zusätzlichen Kadergeld (`surplus.ts`). Kredite der KI: Halle höchstens 4 %, mit Akademie 8 % vom Umsatz; bei Klassenerhalt alle Tribünenraten höchstens 2 % vom Durchschnittsumsatz der Liga darunter (`standLoanSafe`, Liga 3: vom eigenen Umsatz). Absteiger erfüllen im Mai nur die Auflagen der kommenden Liga (B-60).

### Wirkungen der Räume (Matthias 03.12.2026, `ROOMS` in `config/venue.ts`, `venue/effects.ts`)

Grundprinzip: Räume verstärken den Nutzen des Staffs gegenüber „unbesetzt“ (Stufe 0–3: ×0,8 / 1 / 1,2 / 1,4), absolut gemessen.

| Raum | Wirkung | Code |
|---|---|---|
| Medizin | Physio (Ausfall), Arzt (Rückfall, Prognose) verstärkt; Medizinkosten ×1,1 / 1 / 0,9 / 0,8 | `injuries.ts` `medicalFactors`, `costs.ts` `medicalMonth` |
| Kraftraum | Athletiktrainer (Verletzungsrisiko) verstärkt; Athletik-Attribute wachsen in der Saison × (1 + 0,1 × Wert/20 × Verstärker) | `medicalFactors`, `development.ts` |
| Heimkabine | Moral pendelt Richtung 60 + (−3 / 0 / 1,5 / 3); Angebot wie −3 / 0 / +2,5 / +5 % Gehalt | `chemistry.ts`, `market/valuation.ts` |
| Gästekabine | Mindeststufe Liga 1/2/3: 2/1/0; darunter Strafe 60/25/10 T€ je Saison (Buchung Lizenz) und keine Aufstiegslizenz (fertig oder bis 1.9. im Bau zählt); über der Mindeststufe Heimvorteil −0,002 | `licence.ts`, `costs.ts`, `stadium/demand.ts` |
| Presse | Medieneinnahmen ×0,95 / 1 / 1,05 / 1,1; Image ×0,99 / 1 / 1,01 / 1,02 | `economy.ts`, `marketValue.ts` |
| Kioske | Wartezeiten ab 80 / 90 / 95 % / keine; Angebot Basis / +Standard / +Premium; Pacht ×0,9 / 1 / 1,1 / 1,2; Start mindestens Stufe 1 | `stadium/catering.ts` |
| VIP | Business-Plätze; Business-Catering ×0,9 / 1 / 1,1 / 1,2; Ziel der Sponsorenstimmung 50 + (−3 / 0 / 3 / 6); Business-Spieltag + (−1 / 0 / 1,5 / 3) | `catering.ts`, `events.ts`, `stadium/settle.ts` |
| Logen | Saisonmiete an Firmen: 45/30/20 T€ je Loge × Ansehen (0,7–1,3), vermietet 30–100 % nach Ansehen und Treue der Business-Fans; keine Plätze im Ticketing | `venue/loges.ts` |
| Komfort | Nachfrage −5 / 0 / +5 / +10 %; Image 0,97–1,06; üblicher Preis +4 % je Stufe über 1 | `stadium/demand.ts`, `prices.ts`, `marketValue.ts` |

### Rückmeldungen (rein darstellend)

- **Feed** (`feed.ts`, Anlass `stadium`, Signale `venue/signals.ts`): nach jedem Heimspiel mit Signal zu 70 % ein Post, bei schlechtem Signal zu 35 % ein zweiter; Absender je Thema (`SOCIAL.STADIUM_FROM`). Themen: Schlangen, keine Schlangen, ausverkauft/abgewiesen, leer, Komfort niedrig/hoch, Baustelle, fertig, Kabine schlecht/gut, Räume top, Gästekabine (Gegner), VIP gut/zu voll.
- **Magazin** (`magazine/stadiumRubric.ts`): Rubrik „Rund ums Stadion“, wenn im Zeitraum mindestens die Hälfte der Heimspiele ausverkauft mit Abgewiesenen war (mit knappstem Bereich), die Halle im Schnitt unter 60 % voll war, Schlangen an den Kiosken herrschten, ein Bau läuft oder fertig wurde, oder die Gästekabine unter dem Pflichtstandard liegt.

## Baustelle (Z-5, 04.12.2026)

Gilt für Bauten mit Bauzeit (Manager-Vereine; die KI baut ohne Bauzeit). Logik `core/venue/site.ts`, Meilensteine `venue/siteNotice.ts`, Inhalte `content/events/baustelle.ts`, Stellschrauben `SITE` in `config/venue.ts`.

- **Baustellen-Band** unter der Wochenleiste (Saison und Sommer, `components/SiteStrip.tsx`): Absperrband mit Kran, Fortschritt in %, Fertigstellung; bei Verzug orange blinkend; Klick → Verein › Halle.
- **Meilensteine** (Matthias 04.12.2026): Tribünen und Neubau bekommen einen **Spatenstich** (`SITE.SPATENSTICH_AFTER` + Zufall, also 2–3 Wochen nach der Bestellung, nie am Tag des Klicks), **alle** Bauten eine **Eröffnung** am Tag der Fertigstellung. Je ein Fenster, Eintrag im Vereinsleben (`bau.spatenstich`, `bau.eroeffnung`) und Feed-Posts; „Weiter“ hält an.
- **Ereignisse mit Wahl:** im Mittel eines je 10 Bauwochen (nicht in den ersten/letzten 10 Tagen, mindestens 3 Wochen Abstand): Lieferengpass, schlechtes Wetter, Fund im Boden, Beschwerde der Anwohner, Baustelle liegt vorn. Wirkung: Verzug 1–4 Wochen oder Mehrkosten 5–15 % der Bausumme (Betreiberhalle: Betreiber zahlt, Miete steigt um 8 % der Mehrkosten), teils Fans/Vorstand/Sponsoren. Frist 5 Tage, dann Standardantwort des Geschäftsführers. Verzug verschiebt `ready` (Feld `delayDays`).

## Preise und Kundschaft (K-13 1b, 08.12.2026)

- **Schmerzgrenze (B-03, Vorgabe Matthias):** Abweichung d = Preis ÷ akzeptierter Preis − 1. Bis +10 % normale Preisempfindlichkeit; +10–20 % steigt sie bis ×1,6 und die Fans ärgern sich (Fanstimmung −0,3 je Heimspiel je 10 Punkte über 10 %); über +20 % laufen immer mehr weg (`STEEP` 4 seit T-14 Schicht 6, vorher 15). Keine Untergrenze der Nachfrage mehr – 500 € lohnen sich nicht. Gleiche Kurve am Spieltag, in der Planung und bei den Dauerkarten (`priceDemandFactor`, `PRICE_PAIN`). Der beste Preis steigt mit dem Andrang: 1,5 Interessenten je Platz +27 %, 2 +39 %, 3,75 +59 % (Sitzplatz; 4.000 Plätze, 15.000 Interessenten: 40 statt 25 €).
- **Kundschaft statt Platzaufteilung (B-06):** Die Nachfrage je Bereich folgt dem Vereinsprofil (`ST.SEAT_SPLIT`), nicht den vorhandenen Plätzen; Abgewiesene auf Stehplätzen weichen teilweise auf Sitzplätze aus. VIP-Ausbau und Umbau Steh → Sitz lohnen sich nur noch, wo wirklich Nachfrage abgewiesen wird.
- **KI-Preise ohne Sägezahn:** überbucht → +5 %, halbleer → −4 %, sonst schrittweise (≤ 3 %) zum Ziel der Leitlinie; bei voller Halle nicht nach unten. Leitlinie „gewinnorientiert“ 1,1 statt 1,12 (bleibt an der Ärgergrenze).
- **Ligafaktor** auf den üblichen Preis vorbereitet (`PRICE_PAIN.LEAGUE`), aber neutral (1): ein Test mit 1,1 / 1 / 0,9 verschob Geld von Liga 3 nach Liga 1, weil Sitz- und Businessplätze wenig preisempfindlich sind.

## Ticketplanung (K-13 1e/1f, 08.12.2026)

- **Lernfaktor** `planUplift` je Verein: Ticketerlös der Hauptrunde aus dem Monatsbuch (Tageskarten und Dauerkarten) ÷ Summe der rechnerischen Erlöse aller Heimspiele. Der rechnerische Erlös wird je Heimspiel mit der Fanbasis des Spieltags und den **Startpreisen** der Saison gebildet (`bookFixture`, Wert `planDemand`), beim Saisonstart gelernt (`learnPlanUplift`). Alles, was die Rechnung nicht kennt (Ausweichen Steh → Sitz, Dauerkarten, Preiserhöhungen bei voller Halle, Spieltagseinflüsse), steckt im Faktor. Gemessen Liga 1/2/3 Median 1,11 / 1,05 / 1,02, höchstens 1,45.
- **Startpreise** (`withStartPrices`): Die Planung rechnet immer mit den Preisen, mit denen der Verein in die Saison geht – KI und delegierende Manager mit dem Zielpreis ihrer Strategie, der Manager mit seinen eigenen Preisen. Vorher rechnete die Planung im Sommer mit den Preisen vom Saisonende (bei voller Halle bis +40 %, hinter der Schmerzgrenze), sah ein Viertel der Zuschauer und machte gesunde Vereine zu Sanierungsfällen; der Lernfaktor sprang zwischen 0,9 und 2,9.
- Playoffs (K-22 L65): Nachfrage mit Lernfaktor und Zuschlag der Runde, Preisaufschlag, Einnahmen nur aus Tageskarten (`expectedPostGame`).

## Stilllegen (P-09 E21, 08.12.2026)

- Räume, VIP, Kioske und Komfort lassen sich stufenweise stilllegen (`core/venue/mothball.ts`, Eingaben `mothballVenue`, `reopenVenue`). Gebaute Stufe = aktive Stufe (`facilities`, `comfort`) + stillgelegt (`venue.dormant`, optional). Alle Wirkungen und Lizenzauflagen lesen die aktive Stufe.
- Stillgelegte Stufen kosten 25 % ihres Unterhalts (`VENUE.MOTHBALL.UPKEEP`). Wiedereröffnen: Gebühr 10 % der Bausumme dieser Stufen (Vereinsanteil, städtische Halle ohne den Anteil der Stadt), fertig nach 3 Monaten (Bauauftrag `reopen:<anlage>`). Ausbau einer Anlage erst, wenn nichts mehr stillgelegt ist. VIP: die Business-Plätze der Stufen fallen mit weg und kommen mit zurück.
- Betreiberhalle: nur die eigenen Räume (`OPERATOR_ROOMS`); Komfort, VIP und Kioske gehören dem Betreiber.
- KI (bis Baustein 2): nach einem Abstieg Raumstufen über der Lizenzauflage der neuen Liga stilllegen, nach einem Aufstieg wieder öffnen (`aiRoomsOnLeagueChange`, aufgerufen in `data/transition.ts`). Muss die KI eine Lizenzauflage sofort erfüllen, öffnet sie zuerst stillgelegte Stufen (sofort, mit Gebühr).
- **Akademie** (`core/academy.ts`, Eingaben `mothballAcademy`, `reopenAcademy`; Feld `academy.dormant`, optional): Eisflächen (die Haupthalle bleibt) und Leistungszentrum stufenweise stilllegen; ein Internat schließen (`setHousing` auf Gastfamilien oder keinen Wohnraum) heißt seit P-09 stilllegen statt aufgeben. Erhalt 25 % der Betriebskosten der Stufen (Kostenzeile „Stillgelegtes“, `academyCost().dormant`; Eisfläche: nur Unterhalt, ohne Basis-Teams), Wiedereröffnen 10 % der Bausumme, 3 Monate (Bauauftrag mit `reopen`). Ausbau erst, wenn nichts mehr stillgelegt ist. Die KI nutzt es noch nicht (Investitionswahl in Baustein 6); ihr Abbau der Akademie bei knapper Kasse läuft wie bisher.
