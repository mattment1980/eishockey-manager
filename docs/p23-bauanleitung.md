# P-23 Bauanleitung: Vereinsprestige und Vereinsgelände

Stand: 15.12.2026, 22:30 · für den Chat, der P-23 baut · Konzept mit allen Entscheidungen: `docs/p23-vereinsprestige.md` (V1–V27, N1–N10, **maßgeblich**) · Backlog P-23 (K-19, O-35) · Entwürfe der Oberfläche: Claude-Projekt, Zeichenfläche „Stadion & Gelände – Entwürfe K-19“ · Bilder: `docs/p23-bilder-prompt.md`. Stand des Codes gelesen an `main` vom 15.12.2026. **Nachtrag 16.12.2026:** P-25 ist online und abgebaut (`SCHEMA_VERSION` 42), die Spiellogik-Zeile im Arbeitsstand ist frei – P-23 kann beginnen (Schema 42 → 43). Bilder: Probe Kacheln (Paket 50) und Probe Geländebild (Paket 45) sind geprüft; die Kacheln werden in jedem Fall gebraucht (Karten, Detailansicht).

## 0 Einstieg

1. `main` holen, `docs/arbeitsstand.md` und `docs/uebergabe.md` lesen, dann **das Konzept ganz**.
2. Eintragen (Art „Spiellogik“, Kennung P-23) und sofort nach `main`. Höchstens eine Spiellogik-Zeile; steht dort noch P-25, Matthias fragen.
3. Arbeitszweig `p23-vereinsprestige` ab dem aktuellen `main`.
4. Matthias vor jedem Schritt kurz sagen, was du vorhast; er entscheidet je Schritt. Bei Entscheidungen: Situation → Complication → Solution → Recommendation.
5. Simulationen nur nach Rückfrage und auf seinem Laptop (`laptop-rechnen.md` im Claude-Projekt). Alle Schritte bauen, dann **einmal** messen (Schritt 8).
6. Kein Code nach `main` ohne sein „Deploy“; vorher Rücksprungzweig `release/vX`.
7. Abschnitt 5 („Mit Matthias bestätigen“) vor dem ersten Schritt mit ihm durchgehen.

## 1 Das Modell in fünf Sätzen

- Jeder Verein hat eine **Erwartung** (0–100, an `club.lead`), die nach jeder Saison um 20 % Richtung **Saisonwert** rückt (Siegquote × 50 + Playoff-Punkte, mal Ligafaktor 1,0 / 0,1 / 0). Start 0.
- Jeder Verein hat ein **Prestige**: 25 Punkte Grundausstattung, je 2 für VIP und Komfort auf Stufe 3, dazu die Punkte der gebauten Stufen auf dem **Vereinsgelände**, gewichtet mit dem Zustand.
- Liegt die Erwartung mehr als 10 Punkte über dem Prestige, kostet das in der Saisonbilanz 2 Vertrauen je Jahr in Folge (höchstens 3 Jahre gezählt). Manager und KI gleich.
- Bauten kosten einmal die Bausumme und danach 12 % Unterhalt je Saison. Ohne Unterhalt verfallen sie; Renovieren kostet den ausgelassenen Unterhalt plus 50 %.
- **Keine Spielwirkung:** Nichts davon liest die Engine, der Markt, die Moral oder der Marktwert. Der einzige Weg ins übrige Spiel ist Geld (Bausumme, Unterhalt) und Vertrauen.

## 2 Rahmen

- **Schalter** `config/p23.ts`: `export const P23 = { ON: false }`, gelesen nur über `p23On()` in `base/` (Muster `config/p12.ts` / `p12On()`). **Mit Schalter aus bleibt der Fingerabdruck nach jedem Schritt gleich** (`pnpm check:full --umbau`).
- **Alle Zahlen** benannt in neuer Datei `config/grounds.ts`, mit Kommentar (Wirkung, Spanne, Kennung `(P-23 Vx)`), in `docs/parameter.md` und im Lab-Katalog `data/lab/catalog.ts`. Nichts auf Modulebene kopieren.
- **Keine Hilfsgrößen.** Erwartung folgt aus Ergebnissen, Prestige aus Bauten und Unterhalt, Vertrauen aus dem Abstand.
- **Architektur** (N3): neuer Ordner `core/src/arena/grounds/` (Katalog, Preise, Prestige, Bauen, Unterhalt, Verfall), Export über `arena/index.ts`. Erwartung in `lead/` (neue Datei neben `trust.ts`). Ruhmeshalle: Regeln in `season/` (schreibt die Saison fort), Aufruf beim Karriereende aus `data/transition.ts`. KI in `club/groundsAi.ts`. Import nur nach unten über die `index.ts`.
- **Schema:** neue Felder am `Club` (Abschnitt 6). `SCHEMA_VERSION` um eins erhöhen (nach P-25 voraussichtlich 42 → 43). Keine Migration.
- **Eingaben** als `core`-Funktionen `(world, clubId, …)` in `flow/commandList.ts`; Oberfläche nur über `cmd('name')`. Zustand je Verein am `Club`.
- **Englische Bezeichner:** Vereinsgelände `grounds`, Baufläche `plot`, Erwartung `prestigeClaim`, Prestige `prestige`, Unterhalt `upkeep`, Verfall `decay`, Renovierung `renovate`, Ruhmeshalle `hall`, Legende `legend`, Statue `statue`.

## 3 Bestandsaufnahme am Code

| Ort | Was heute | Mit P-23 |
|---|---|---|
| `board/board.ts` `achieved()` (Z. 45–57), `seasonReview` (Z. 121) | Playoff-Stufe −1 … 5 je Verein, ruft `leadReview` | Siegquote aus der Tabelle dazurechnen und an `leadReview` übergeben |
| `lead/trust.ts` `leadReview` | Planungsnote, Auftrag, Anspruch; liefert `delta`, `lines`, `lead` | Erwartung fortschreiben, Abstand werten, Zeile „Ansehen“ |
| `schema/club.ts` Z. 117 f. `lead.claim`, `lead.gapYears` | Anspruch und Jahre in Folge | dazu `prestigeClaim`, `prestigeYears`, `prestigeWarned` |
| `config/lead.ts` Z. 83 `PLAN_*` | Stellschrauben der Planungsnote | Vorbild; die neuen Werte stehen in `config/grounds.ts` |
| `arena/venue/build.ts` `orderVenueBuild`, `finishVenueBuilds`; `schema/venue.ts` `builds` | Bauauftrag mit Bauzeit, Bezahlen, Fertigstellen | Muster übernehmen (eigene Aufträge am Gelände, nur Eigenmittel, kein Kredit, kein Anteil der Stadt) |
| `arena/venue/money.ts` Z. 35 | Unterhalt der Anlagen (6 %), fließt in die Planung | Unterhalt des Geländes dazu (12 %, nur wo eingeschaltet) |
| `arena/venue/requirements.ts` `venueShortfalls(club, level)` | fehlende Lizenzauflagen je Ligaebene | Grundausstattung: Auflagen der Ligaebene 1 prüfen |
| `arena/venue/siteNotice.ts`, `site.ts` | Spatenstich, Eröffnung, Baustellen-Ereignisse | für das Gelände nur „fertig“ (V26); keine Baustellen-Ereignisse |
| `club/venueAi.ts` `aiVenueSummer` (Z. 138), `club/businessSurplus.ts` `aiSurplusSpend` | KI-Hallenbau im Sommer, Überschuss im Winter | danach jeweils die Gelände-Regel aufrufen (Prestige zuletzt, V19) |
| `club/leadEscalation.ts`, `club.lead.stage` | Eskalationsstufen | Stufe ≥ 1: nichts Neues; Stufe ≥ 2: Unterhalt des Geländes aus |
| `season/history.ts` Z. 44 f. | hängt die Saisonzeile an `player.career` | danach Bestenlisten des Vereins fortschreiben |
| `data/transition.ts` Z. 152–159 | Karriereende: Spieler fällt aus der Welt | vorher Legende am Verein festhalten (Regel in `core`, Aufruf hier) |
| `schema/player.ts` `StatLine` (`clubId`, `gp`, `g`, `a`, `pim`), `Player.number` | Saisonzeilen je Verein, Rückennummer (I-32) | Grundlage für Legenden und Bestenlisten |
| `config/news.ts` `NEWS_TOPIC` | Katalog der Meldungsarten | zwei neue Arten (Schritt 7) |
| `web/views/club/Overview.tsx` Z. 23–46, `Venue.tsx` | Reiter „Ausbau“ (Modus `venue`) | „Stadion & Gelände“ mit Unterreitern |
| `web/tutorial/pages.ts` Z. 76 `overview.venue` | Seiten-Tour „Ausbau“ | Titel anpassen, Schritte für Gelände und Ruhmeshalle |
| `web/images.ts`, `components/Scene.tsx` | Zuordnung der Bilder | neue Bilder des Geländes (Schritt 6) |

## 4 Reihenfolge

| Schritt | Inhalt | Entscheidungen |
|---|---|---|
| 1 | Schalter, Stellschrauben, Schema, Katalog | V7, V9, V10, V14 |
| 2 | Bauen, Unterhalt, Verfall, Renovierung, Eingaben | V8, V11, V13, V16, V20–V22 |
| 3 | Erwartung, Prestige, Vertrauen | V2, V4–V7, V12, V17, V23 |
| 4 | Ruhmeshalle: Legenden, Bestenlisten, Pokale | V15, V16, V25, N5–N7 |
| 5 | KI | V19 |
| 6 | Oberfläche | V18, V27 |
| 7 | Meldungen | V26 |
| 8 | Prüfen, einmal messen, Doku, Deploy, Schalter abbauen | V24 |

Nach jedem Schritt: Bereichstest, Fingerabdruck mit Schalter aus, kurzer Bericht an Matthias, nächste Schritte nennen.

## 5 Mit Matthias bestätigt (16.12.2026)

Punkte, die das Konzept nicht ausdrücklich festlegt; im Bau-Chat einzeln bestätigt. Maßgeblich ist die Spalte „Entschieden“.

| Nr. | Frage | Entschieden (Matthias 16.12.2026) |
|---|---|---|
| B1 | Grundausstattung, wenn die Auflagen der Liga 1 nicht alle erfüllt sind | anteilig: 25 × Anteil der erfüllten Auflagen der Ligaebene 1, über `venueShortfalls(club, 1)` unverändert (bestellt zählt als erfüllt, Verein ohne Hallendaten voll) |
| B2 | Kunstsammlung „braucht Geschäftsstelle“ – ab welcher Stufe | ab Geschäftsstelle Stufe 1 (Zahl in `config/grounds.ts`) |
| B3 | Verfall zählt in Monaten oder Saisons | Monate ohne Unterhalt zählen (mit der Monatsbuchung), dazu läuft der gesparte Unterhalt als „aufgelaufen“ an; nach je vollen 12 Monaten eine Zustandsstufe schlechter. Wieder einschalten hält den Stand, heilt nicht; die Zählung läuft beim nächsten Abschalten weiter. Heilen nur über Renovieren |
| B4 | Siegquote | (Siege + Siege nach Verlängerung) ÷ Spiele der Hauptrunde (`w`, `otw`, `gp`); Ligaschnitt 50 % |
| B5 | Abstieg in der Saison | Stufe −1 zählt wie 0 (keine Playoff-Punkte), Siegquote normal, Ligafaktor der Liga der abgelaufenen Saison. Vertrauensabzug nach dem Abstieg läuft wie im Konzept weiter (ruht nur beim Aufsteiger und im Sanierungsfall) |
| B6 | Mehrere Bauaufträge gleichzeitig | je Baufläche einer (auch Renovierung belegt die Fläche; Statuen: immer eine), insgesamt beliebig – Grenze ist das Geld |
| B7 | Statue: wer wählt beim Manager | der Manager wählt unter den Legenden ohne Statue („Statue errichten“ in der Ruhmeshalle); kein Vorschlag, kein Abriss; 5 Sockel |
| B8 | Bestenlisten | sechs Listen: Punkte, Tore, Meiste Spiele, Strafminuten („Bad Guys“), Torhüter-Siege (`w`), Torhüter-Shutouts (`so`); Hauptrunde und Playoffs zusammen, alle Saisons für den Verein in jeder Liga; gezeigt **Top 10** (`RECORDS_SHOW`), gespeichert 25 (`RECORDS_KEEP`) |
| B9 | Torhüter in der Ruhmeshalle | gleiche Regel (mehr als 10 Saisons); Trikot zeigt Spiele, Siege, Shutouts |
| B10 | Solange Bilder fehlen | Kacheln (`GroundsCards`) auf allen Bildschirmen; ohne Bild eine dunkle Fläche im TV-Look mit Name, Stufe, Zustand; unbebaute Fläche „Baufläche frei“ mit erstem Bauschritt; fehlt nur das Verfallsbild: Bild der Stufe abgedunkelt. Kein Ersatz durch das Bild einer anderen Stufe. Geländebild (`GroundsMap`) erst auf ausdrückliches Wort von Matthias (V28) |

## 6 Schritt 1 – Schalter, Stellschrauben, Schema, Katalog

**`config/p23.ts`** und Helfer `p23On()`.

**`config/grounds.ts`** (Startwerte, alle in T-14 einstellbar):

| Name | Wert | Entscheidung |
|---|---|---|
| `CLAIM_ADAPT` | 0,2 | V5 |
| `SEASON_WIN` | 50 (Punkte bei Siegquote 1) | V4 |
| `SEASON_PLAYOFF` | Stufe 0–5: 0 / 5 / 15 / 25 / 35 / 50 | V4 |
| `LEAGUE_FACTOR` | Ebene 1: 1,0 · 2: 0,1 · 3: 0 (fehlende Ebene = letzter Wert) | V6 |
| `BASE_POINTS` | 25 | V7 |
| `HALL_BONUS` | VIP Stufe 3: 2 · Komfort Stufe 3: 2 | V17 |
| `POINT_PRICE` | Stufe 1–6: 100 / 150 / 250 / 350 / 450 / 550 T€ | V9 |
| `STATUE_PRICE` | 300 T€, je weitere +200 T€ | V9 |
| `BUILD_MONTHS` | Stufe 1–6: 2 / 2 / 3 / 4 / 5 / 6; Statue 2; Renovierung 2 | V10, V21 |
| `UPKEEP_SHARE` | 0,12 | V11 |
| `DECAY` | Zustand nach 0–4 Jahren ohne Unterhalt: 1 / 0,9 / 0,7 / 0,4 / 0 | V20 |
| `RENOVATE_MARKUP` | 1,5 | V21 |
| `RENOVATE_CAP` | 0,72 der Bausumme | V21 |
| `TRUST_TOL`, `TRUST_PER_YEAR`, `TRUST_MAX_YEARS` | 10 / 2 / 3 | V12 |
| `AI_MAX_ORDERS` | 3 | V19 |
| `LEGEND_SEASONS` | mehr als 10 | V15 |
| `HALL_FROM` | Pokale ab Museum 1, Trikots ab 3, Bestenlisten ab 4 | V15 |
| `RECORDS_SHOW` | 10 | B8 |
| `RECORDS_KEEP` | 25 | B8 |
| `ART_NEEDS_OFFICE` | 1 (Stufe der Geschäftsstelle) | B2 |

„Geld übrig“ und Reserve der KI kommen aus `AI_VENUE.SPARE` (0,15) und `AI_VENUE.RESERVE` (0,12) – nicht kopieren.

**Katalog** `arena/grounds/catalog.ts` (Daten ohne Logik; Namen und Punkte aus dem Konzept, Abschnitt „Katalog“): acht Bauflächen mit Kennung (`office`, `museum`, `lounge`, `forecourt`, `players`, `art`, `bus`, `statues`), Stufen mit Name und Punkten, Voraussetzung (`art` braucht `office` ≥ 1; `statues` braucht `museum` ≥ 3 und eine Legende ohne Statue). Test: Summe 75 Punkte, 40 Bauschritte, Bausumme 24,5 Mio. €.

**Schema** (`schema/venue.ts` oder neue Datei `schema/grounds.ts`, gesammelt in `index.ts`):

```
ClubGrounds = {
  plots: Record<PlotId, { level: number; upkeep: boolean; neglectMonths: number; owed: number; builtOn: string | null }>,
  statues: { legendId: string; builtOn: string; upkeep, neglectMonths, owed }[],
  builds: { key: string; to: number; due: string; cost: number }[],
}
ClubHall = {
  legends: { playerId, firstName, lastName, position, number, from, to, seasons, gp, g, a, pim, face }[],
  records: Record<'points' | 'goals' | 'games' | 'pim' | 'gkWins' | 'gkShutouts', { playerId, name, value }[]>,
}
club.lead: + prestigeClaim (Standard 0), prestigeYears (0), prestigeWarned (false)
```

Alle Felder mit Standardwert, damit Weltgenerator und Tests ohne Änderung laufen. Startwelt: alles leer (V23).

## 7 Schritt 2 – Bauen, Unterhalt, Verfall, Renovierung

Dateien in `arena/grounds/`:

- `prestige.ts` – `plotPoints(plot)`, `decayFactor(neglectMonths)`, `groundsPrestige(club)` (Summe der Stufenpunkte × Zustand, Statuen 2 Punkte × Zustand).
- `build.ts` – `groundsOptions(club)` (nächster Schritt je Baufläche mit Preis, Bauzeit, Sperrgrund), `orderGroundsBuild(world, clubId, key)` (nur Eigenmittel über `bookExpense`; Fehler, wenn das Konto nicht reicht oder schon ein Auftrag auf der Baufläche läuft), `finishGroundsBuilds(world, date)` (im Tageslauf neben `finishVenueBuilds`).
- `money.ts` – `groundsUpkeep(club)` je Saison; anschließen an die Stelle, an der `arena/venue/money.ts` den Unterhalt liefert, damit Planung und Monatsbuchung ihn sehen (eigene Buchungszeile „Vereinsgelände“).
- `decay.ts` – Monatsschritt: Unterhalt aus → `neglectMonths + 1` und `owed += Monatsunterhalt` (bis `RENOVATE_CAP` ÷ `RENOVATE_MARKUP`); `renovateCost(plot) = owed × RENOVATE_MARKUP`; `renovateGrounds(world, clubId, key)` als Auftrag mit Bauzeit, setzt danach `neglectMonths` und `owed` auf 0.
- `layout.ts` – Namen der Bauflächen und Zustände in Worten (Neu, Gepflegt, Vernachlässigt, Verfällt, Baufällig, Ruine).

Eingaben in `flow/commandList.ts`: `orderGroundsBuild`, `setGroundsUpkeep(key, on)`, `renovateGrounds(key)`, `buildStatue(legendId)`. Test `eingaben.test.ts` erweitern.

Nicht anfassen: Stilllegen der Halle (`mothball.ts`), Lizenzauflagen, Kredite, Anteil der Stadt (V22).

Tests `tests/grounds.test.ts`: Preise je Stufe, Voraussetzungen, Bauzeit, Unterhalt in der Planung, Verfallsstufen, Renovierung teurer als der gesparte Unterhalt, Ruine behält die Stufe.

## 8 Schritt 3 – Erwartung, Prestige, Vertrauen

Neue Datei `lead/prestige.ts`:

- `seasonValue(winShare, level, leagueLevel)` = (`winShare` × `SEASON_WIN` + `SEASON_PLAYOFF[max(0, level)]`) × `LEAGUE_FACTOR`.
- `clubPrestige(club)` = Grundausstattung (B1, über `venueShortfalls(club, 1)`) + `HALL_BONUS` + `groundsPrestige(club)`.
- `prestigeReview(club, winShare, level, leagueLevel)` → neue Erwartung, Jahre in Folge, Vertrauensabzug, Zeile für den Bericht.

Einbau in `leadReview` (`lead/trust.ts`), nur wenn `p23On()`:

1. Erwartung fortschreiben: `claim + (seasonValue − claim) × CLAIM_ADAPT`.
2. Ruht bei `profile === 'promoted'` oder Sanierungsfall (dieselbe Bedingung `rest` wie die Planungsnote): Jahre auf 0, kein Abzug; die Erwartung wird trotzdem fortgeschrieben.
3. Abstand = Erwartung − Prestige. Über `TRUST_TOL`: Jahre + 1, Abzug `TRUST_PER_YEAR × min(Jahre, TRUST_MAX_YEARS)`. Sonst Jahre 0.
4. Zeile „Ansehen“ in Worten, ohne Zahlen der Erwartung (nur der Vertrauensabzug wie bei der Planungsnote).

`board/board.ts`: Siegquote aus der Abschlusstabelle der Hauptrunde bestimmen (B4) und mit `a.level` an `leadReview` geben. Ligaebene über die Helfer in `base/leagues.ts`.

Tests `tests/lead.test.ts` (oder neuer Abschnitt): Dauermeister ab Erwartung 0 liegt nach 3 Saisons bei ≈ 41; einzelner Titel aus 25 hebt um 12; Liga 2 und 3 fordern nichts; Aufsteiger und Sanierungsfall ohne Abzug; Abzug 2 / 4 / 6 / 6.

## 9 Schritt 4 – Ruhmeshalle

- `season/hall.ts` – `updateRecords(world)` nach dem Anhängen der Saisonzeilen (`season/history.ts`): je Verein für alle Spieler mit Saisonzeilen dieses Vereins die Summen bilden (Punkte, Tore, Spiele, Strafminuten, Torhüter-Siege, Torhüter-Shutouts; Hauptrunde und Playoffs, B8), mit den gespeicherten Listen nach `playerId` zusammenführen, die ersten `RECORDS_KEEP` behalten. So bleiben Werte von Spielern erhalten, die die Welt verlassen haben (N6).
- `season/hall.ts` – `legendOf(world, player)` → Eintrag für jeden Verein, für den der Spieler mehr als `LEGEND_SEASONS` Saisonzeilen hat (mit Rückennummer, falls er sie bei diesem Verein trug – `Player.number` und der Verein der Nummer, sonst leer).
- `data/transition.ts`: beim Karriereende vor dem `continue` die Legenden sammeln und am Verein eintragen; Meldung nach V26.
- Pokale: aus dem Saisonarchiv (`champion`) ablesen, nichts speichern.
- Sichtbarkeit nach Museumsstufe (`HALL_FROM`): Die Daten werden immer geführt, nur die Anzeige hängt an der Stufe – wer das Museum später baut, sieht seine ganze Geschichte.
- `buildStatue`: nur für Legenden ohne Statue, nur ab Museum Stufe 3.

Tests `tests/hall.test.ts`: Spieler mit 11 Saisonzeilen wird Legende, mit 10 nicht; Bestenliste behält einen entfernten Spieler; Statue ohne Museum Stufe 3 wird abgelehnt.

## 10 Schritt 5 – KI

`club/groundsAi.ts`, aufgerufen nach `aiVenueSummer` und am Ende von `aiSurplusSpend` (Prestige kommt nach Kader und rentablen Investitionen, V19). Nur KI-Vereine, Strategie über `policyOf`, kein `humanClub(world)`.

1. Nichts tun bei Eskalationsstufe ≥ 1, Sanierungsfall, Transfersperre.
2. Eskalationsstufe ≥ 2: Unterhalt aller Bauflächen aus. Stufe 0 und „Geld übrig“: Unterhalt wieder an; Verfallenes renovieren, wenn der Abstand es verlangt.
3. Abstand = Erwartung − Prestige. Abstand ≤ 0: nichts bauen.
4. Verfügbares Geld: Abstand ≤ `TRUST_TOL` → Kontostand − `AI_VENUE.SPARE` × Umsatz; darüber → Kontostand − `AI_VENUE.RESERVE` × Umsatz. Nie Kredit.
5. Billigsten Punkt zuerst (Preis je Punkt, dann Preis), bis der Abstand geschlossen ist, das Geld nicht reicht oder `AI_MAX_ORDERS` erreicht ist. Renovieren zählt als Bauschritt und wird mitverglichen (Kosten je zurückgewonnenem Punkt).
6. Statuen: nächste Legende ohne Statue, sobald sie der billigste Punkt ist.
7. KI-Bauten ohne Bauzeit (wie `aiUpgradeFacility`), bezahlt über `bookExpense`.

Tests `tests/groundsAi.test.ts`: baut nicht ohne Abstand; baut nicht in Eskalation; hält Reserve; höchstens 3 Schritte; stellt Unterhalt in Stufe 2 ein.

## 11 Schritt 6 – Oberfläche

Vorlage sind die drei Entwürfe (A Geländebild, B Karten, C Ruhmeshalle). Keine Engine-Zahlen und keine Prozentwirkungen in Texten; Namen über `PlayerName` / `ClubName`; Tooltips über `data-tip`; bestehende CSS-Regeln ändern statt doppeln (`styles/views/01-club.css`), TV-Look eckig.

- `Overview.tsx`: Reiter „Ausbau“ heißt **„Stadion & Gelände“**; darin Unterreiter **Halle** (bisherige `VenueView`), **Vereinsgelände**, **Ruhmeshalle**.
- `views/club/Grounds.tsx`: oben das Band „Ansehen des Vereins“ (Balken Prestige, Marke Erwartung, ein Satz in Worten). Ab Tablet-Breite das Geländebild mit Bauflächen und rechts die gewählte Baufläche (Stufenleiter, nächster Schritt mit Preis und Bauzeit, Unterhalt je Saison, Schalter „Unterhalt zahlen“, Renovieren); am Handy die Bauflächen als Karten. Unten Summen (Unterhalt je Saison, Wert der Bauten, Bauten ohne Unterhalt).
- `views/club/HallOfFame.tsx`: Pokalraum, Trikots der Legenden (Rückennummer, Name, Jahre, Statistik, Porträt, „Statue errichten“), Bestenlisten. Abschnitte, die an einer Museumsstufe hängen, zeigen sonst einen Hinweis, was sie freischaltet.
- Bilder nur über `components/Scene.tsx` und `web/src/images.ts`: Geländebild als Hintergrund, je Baufläche ein freigestelltes Bild der aktuellen Stufe an fester Stelle (Lagetabelle in Prozent in der Ansicht, nach dem Probe-Paket einstellen), Verfallsbild ab „Verfällt“. Fehlt ein Bild: Fläche mit Namen (B10). **Passgenau einsetzen:** nicht mit einer festen Größe, sondern über drei Eckpunkte je Bild (Grundplatte links, rechts, unten → Ecken der Baufläche, affin, 2,5 % größer); die Ecken liest ein Skript beim Einspielen aus der Transparenz und legt sie als Tabelle neben `images.ts` ab (Einzelheiten und Messwerte in `docs/p23-bilder-prompt.md`, „Einsetzen auf die Baufläche“). Deckwerte 245–254 der Probe beim Einspielen auf 255 setzen.
- **Darstellung austauschbar halten (V28):** Das Geländebild ist ein Versuch; Matthias will auf Kacheln mit Bildern im bisherigen fotografischen Stil umschwenken können. Deshalb:
  - Die Ansicht trennt **Inhalt** (Baufläche, Stufe, Zustand, nächster Schritt, Preis, Unterhalt – eine gemeinsame Liste aus `core`) von **Darstellung**. Zwei Darstellungen derselben Liste: `GroundsMap` (Geländebild mit eingesetzten Bauten) und `GroundsCards` (Karten, wird für das Handy ohnehin gebaut, Entwurf B).
  - Welche Darstellung der große Bildschirm zeigt, steht an **einer** Stelle der Oberfläche (eine Konstante in der Ansicht, kein Schalter in `core`, kein Eintrag im Spielstand). Umschwenken = diese Konstante ändern.
  - Bilder nur über **eine** Funktion in `web/src/images.ts` (`groundsImage(plot, level, decayed)`), die den Bildschlüssel liefert. Die Lagetabelle und die Eckpunkte gehören zu `GroundsMap`, nicht in die Funktion.
  - `core` kennt weder Bilder noch Lage: Katalog, Preise, Zustand bleiben frei von Darstellung.
  - Rückfall „Kacheln“: `GroundsCards` auch am großen Bildschirm, Bilder im Format und Stil der vorhandenen Event-Bilder (quer, fotografisch), ein Bild je Bauschritt oder je Baufläche drei (klein, mittel, groß); Verfall über eigenes Bild oder Abdunkeln. Prompt-Liste: `docs/p23-bilder-prompt-kacheln.md` (Pakete 50–54, 48 Fotos, Dateien `gelaende-kachel-…`; geschrieben 16.12.2026 auf Wunsch von Matthias).
  - Entscheidungspunkt: nach dem ersten Einbau der Pakete 45–49 Bildschirmfotos beider Darstellungen vorlegen.
- Seiten-Tour `tutorial/pages.ts` (`overview.venue`): Titel und Schritte für Gelände und Ruhmeshalle; Test `tutorial.test.ts`.
- Bildschirmfotos vorher und nachher für Matthias.

## 12 Schritt 7 – Meldungen

`config/news.ts`, über `myNews(date, text, topic)`:

| Art | Gruppe | Fenster | Anlass |
|---|---|---|---|
| `prestige` (neu) | Finanzen und Mäzen | ja | Abstand überschreitet erstmals die Toleranz – einmal, mit Zitat der Vereinsführung (`prestigeWarned`) |
| `prestige.note` (neu) | Finanzen und Mäzen | nein | Bauwerk baufällig |
| `hall` (neu) | Ereignisse und Termine | ja | Spieler in die Ruhmeshalle aufgenommen |
| `stadium.build` (vorhanden) | – | wie heute | letzte Stufe einer Baufläche oder Statue fertig; übrige Bauschritte über `prestige.note` |

Texte als Daten in `core/content/` (mehrere Varianten des Zitats), keine Logik in den Einträgen. Die Art `hall` und das Fenster hat Matthias freigegeben (V26).

## 13 Schritt 8 – Prüfen, messen, abschließen

1. Bereichstests, `tests/architektur.test.ts`, `eingaben.test.ts`, `tutorial.test.ts`.
2. `pnpm check:full --umbau` mit Schalter aus: Fingerabdruck gleich.
3. Schalter an: `pnpm check:full`; gewollte Änderung mit `--save`.
4. **Ein Messlauf** nach Rückfrage, auf Matthias' Laptop (mehrere Welten, mindestens 15 Saisons, weil die Erwartung bei 0 beginnt). Ablesen je Liga-1-Verein: Erwartung, Prestige, Abstand, Vertrauensabzug, Bausumme, Unterhalt, Kontostand, Gehaltsrahmen. Zielwerte nur in `data/lab/analyse.ts`. Erwartet (Überschlag aus dem Konzept): Viertelfinalist ≈ 3 Mio. € Anlagen, Dauermeister ≈ 15 Mio. € und ≈ 1,8 Mio. € Unterhalt; kein Verein in Liga 2 oder 3 mit Abzug.
5. Beobachten und an T-14 melden, nicht hier lösen: Wirkung des Unterhalts auf den Gehaltsrahmen der Spitzenvereine, Zurücksetzer der Vereinsspitze bei erfolgreichen klammen Vereinen, Kontostand Liga 1 gegenüber T-10.
6. Doku: Fachdokument `docs/vereinsgelaende.md` (Regeln), `docs/parameter.md`, `docs/aufbau.md` (neuer Ordner), `CHANGELOG.md`, `docs/stadion.md` (Verweis), Backlog (P-23, K-19, O-35 schließen), `docs/uebergabe.md`.
7. Deploy nur auf Matthias' „Deploy“. Danach **Schalter abbauen** (Pflichtschritt): `P23.ON`, Pfade für „aus“, Prüfmodi, Basen.

## 14 Nicht tun

- Keine Wirkung auf Engine, Moral, Markt, Angebote, Marktwert, Sponsoren, Zuschauer – auch nicht „ein kleines bisschen“ (V1).
- Kein Kredit, kein Anteil der Stadt, keine Lizenzauflage für das Gelände.
- Keine Erwartung aus Umsatz, Kontostand oder Überschuss (V2); das liegengebliebene Geld erfolgloser Vereine ist O-58 in T-14.
- Verfall nicht auf die Räume der Halle ausdehnen (V22).
- Keine erfundenen Altlegenden, keine angerechneten Vorjahre (V25).
- Keine Unterschiede nach Vereinstyp (V19).
- Keine Zahlen in der Logik, keine Kopie von `AI_VENUE`-Werten.
- O-48 gehört nicht mehr zu P-23.

## 15 Offene Punkte

- ~~B1–B10 mit Matthias bestätigen~~ erledigt 16.12.2026 (Abschnitt 5).
- Bilder: Probe-Paket zuerst (Geländebild, Geschäftsstelle mit allen Stufen und Verfallsbild), Lagetabelle danach einstellen, dann die übrigen Pakete (`docs/p23-bilder-prompt.md`).
- Darstellung des Geländes: Versuch Geländebild, Rückfall Kacheln (V28) – Entscheidung von Matthias nach dem ersten Einbau.
- Reihenfolge zum Bau von P-25: `SCHEMA_VERSION` und Arbeitsstand abstimmen.
