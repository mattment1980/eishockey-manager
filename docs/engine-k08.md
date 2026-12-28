# Spiel-Engine K-08 (Zweikämpfe, Offensivpunkte, Spieluhr)

Stand: 07.12.2026 · Zweig `k08-engine` · Grundlage: Prototyp `prototyp/k08/oz3.py` (Zweig `k08-prototyp`, Stand Lauf m10, Freigabe Matthias 06.12.2026) · Doku zum Auditieren: Claude-Doc „K-08 Spielengine – Dokumentation zum Auditieren“ und HTML-Präsentation (Projekt).

Wertelogik (Rollen der Werte, Duell-Tabelle, eine Rechenart): `docs/engine-wertelogik.md` (P-29).

## Schalter und Aufbau

- **Einstieg:** `simulateMatch` (`engine/match.ts`) ruft K-08; alle Aufrufer (Spieltag, Live-Spiel, Testspiele, Simlab) nutzen nur diesen Einstieg. Die bisherige Engine „classic“ wurde in P-10 Block A entfernt (Rücksprung über Git, Zweig `fallback_Architecture_review_p10`).
- **Stellschrauben:** `config/k08.ts` (`K08` und Tabellen `K08_*`), Zustand im Spiel `config/playerState.ts` (`STATE`, `TANK`, `MOOD`, seit P-22), Kommentar: `config/commentary.ts`.
- **Code:** `engine/k08/` – `team.ts` (Mannschaft: Werte aus Zustand und fremder Position, Torhüter-Tagesform), `tank.ts` (Tank je Spieler, P-22), `mood.ts` (Spielmoral, P-22), `game.ts` (Ablauf, Spieluhr, Strafen, Momentum, Verlängerung, Penaltyschießen), `play.ts` (Angriff im Drittel, Schuss), `rules.ts` (Coaching-Regeln, Torhüterwechsel), `record.ts` (Ereignisse, Ticker, Eisfläche, Szenenprotokoll, Statistik), `util.ts` (Blattdatei).
- Beide Engines füllen dasselbe `MatchResult`. Neu und optional: `scenes` (Szenenprotokoll) und `momentum` (je 30 s), beide nur mit `keepEvents` (Live-Spiel) – nichts davon landet im Spielstand.

## Ablauf eines Spiels

Zustände: Bully → Aufbau → neutrale Zone (Einstieg oder Einwurf) → Angriffsdrittel (Szenen mit Offensivpunkten bis zur Schwelle) → Schuss; dazwischen freie Scheibe, Konter, Unterbrechungen (Icing, Abseits, Scheibe raus, festgehalten). Jede Szene hat ihre eigene Zeit auf der Uhr (`T_*`, ×`TSCALE`, ×Tempo).

Ein Duell: `r = K·(Angreifer − Verteidiger + Eigenschaften)/20 + Zufall − Risiko + Tagesform + Druck + Chemie` mit eigenen Aufgaben je Wert (Checks, Stockarbeit, Spielverständnis …). Ausgang in vier Stufen: klar gewonnen (≥ `T_BIG`), gewonnen (≥ 0), verloren, klar verloren (< `T_CLEAR`, Konter).

**Im Spiel ergänzt** (nicht im Prototyp):
- **Schichten** (`SHIFT_F` 45 s, `SHIFT_D` 50 s): eine Reihe bleibt eine Schicht auf dem Eis statt je Spielzug neu gewürfelt zu werden – für die Eisfläche nötig; gelten immer (Schalter `SHIFTS` entfallen, T-12 B12). Gegenprobe auf den Prototyp-Kadern: Kennzahlen innerhalb der Streuung (siehe unten).
- **Verlängerung nach Ligaformat** (T-12 B7): Hauptrunde `regularOvertime` (heute 5 Minuten 3 gegen 3, danach Penaltyschießen), Playoffs `playoffOvertime` (20-Minuten-Drittel 5 gegen 5 bis zum Tor, höchstens `OT_PERIODS_MAX` 12). Höchstens 3 Feldspieler = 3 gegen 3, sonst volle Besetzung; ohne Penaltyschießen weitere Abschnitte bis zum Tor.
- **Matchups aus dem Matchplan** (Heim `MU_HOME` 0,8, Gast `MU_AWAY` 0,35), **Taktik je Sturmreihe** (`Matchplan.lineTactics`, optional; ohne Eintrag gilt die Mannschaftstaktik).
- **Coaching-Regeln** wie bisher (Bedingungen, Aktionen, Regelplätze, schnelle/langsame Reaktion) und der **automatische Torhüterwechsel** nach vielen Gegentoren (M-02).
- **Zustand und fremde Position** wirken als Faktor auf die 15 Spielwerte (`stateFactor`, `positionFit`; siehe „Zustand im Spiel“).
- **Penaltyschießen:** erst die Schützen aus dem Matchplan, dann die übrigen nach Stärke.
- **Besetzung nach Lage** (P-27 V2, B-21, `game.ts manned`): Wer auf der Strafbank sitzt, ist an keiner Aktion beteiligt (`penCheck` straft ihn nicht erneut). Feldspieler = 5 − laufende Strafen (mindestens 3), +1 bei gezogenem Torhüter; davon 2 Verteidiger, der Rest Stürmer (bei weniger Plätzen bleibt zuerst der Center). Quelle sind Reihe/Paar bzw. Über-/Unterzahl-Einheit des Matchplans, Ersatz der nächste freie Spieler aus den Reihen. Die Szene kennt 3 Stürmer- und 2 Verteidigerplätze; sie verteilen sich auf die Spieler auf dem Eis. Der sechste Feldspieler steht auf dem Eis (Eiszeit, Plus/Minus, Tank), übernimmt aber keinen Platz: Die Wirkung der Zahl liegt allein im Überzahl-Schub `PP_ADV`. 5 gegen 5 ohne Strafe unverändert.
- **Leader-Ansage** im Ticker, wenn ein Leader oder der Kapitän bei Rückstand die Reihe stützt (Spielmoral, `mood.ts`).

## Schuss und Regeln (P-26, Entscheidungen `docs/p26-entscheidungen.md`)

- **Schuss:** Block → vorbei → Torhüter-Duell. Torchance = Grundwert + Gefahr × exp(`K_G` × (Schütze − Torhüter)/20) × eigene Aufgaben × **Bedrängnis**. Bedrängnis (B21): exp(−`PRESS.K` × (Deckender − Schütze)/20); der Deckende ist der Gegenspieler nach `K08_COVER`, er bringt Stellungsspiel/Stockarbeit/Antizipation (`PRESS.DEF_W`), der Schütze hält mit Scheibenführung/Wendigkeit dagegen (`PRESS.ATT_W`). Damit senkt die Abwehr nicht nur die Zahl der Schüsse, sondern auch deren Trefferquote.
- **Eigene Aufgaben** (Schusskraft, Nervenstärke, Wendigkeit am Blocker, Blocken) in Exponentialform exp(k × (Wert − `ATTR_REF`)/100), ohne Untergrenze (B18). Kein Deckel der Torchance mehr (`XG_MAX` griff bei 0,002 % der Schüsse).
- **Torniveau und Stärkekurve:** `K08.THR` 0,68 und `K08.K_G` 0,049 gleichen die Bedrängnis aus (heikel, B15).
- **Leeres Tor** (B1, B6): Ein Schuss aufs Tor bei gezogenem Torhüter ist ein Tor (vorbei und geblockt bleiben möglich); ein Tor ins leere Tor aus Aufbau oder Konter zählt als Schuss aufs Tor. Paraden + Gegentore = gegnerische Schüsse aufs Tor − Tore ins leere Tor.
- **Sirene** (B5): Die Zeit einer Szene endet an jedem Drittelende und am Ende der Verlängerung; danach zählen kein Schuss, kein Tor, keine Strafe. Das nächste Drittel beginnt mit einem Bully an der Mittellinie.
- **Trainer** (B3): Disziplin des Cheftrainers × exp(−`COACH_DISC_K` × (Disziplin − `COACH_DISC_REF`)/100) auf die Strafwahrscheinlichkeit; Disziplinfanatiker als Co-Trainer wirkt mit `DISZ_ASSIST` (nur, wenn der Cheftrainer keiner ist); Matchup-Geschick des Trainerteams erhöht die Chance auf das gewünschte Matchup.

## Zustand im Spiel (P-22, online 13.12.2026)

Konzept `docs/zustand-im-spiel.md`, Test `docs/p22-rueckmeldung-lauf4.md`, Werte `docs/parameter.md` (`playerState.ts`).
- **Eine Quelle:** `base/playerState.ts` – Bereitschaft aus Fitness und Moral (schwächstes Glied), Form oben drauf → `stateFactor` je Feldspieler. Dieselbe Rechnung nutzen Aufstellung (`estimatedRating` mit dem Raster des Trainerteams), Anzeige (`effectiveRating`) und Würfeltabelle (`dayStrength`).
- **Tank** (`tank.ts`): Verbrauch auf dem Eis nach Eiszeit und Ausdauer, ein Teil bleibt bis Spielende, der Rest erholt sich auf der Bank, in der Pause und in der Auszeit; Neuberechnung der Werte bei jedem Wechsel (`setIce`) ab `TANK.REFRESH_STEP`.
- **Spielmoral** (`mood.ts`): Moral im Spiel aus Spielverlauf, Momentum und Charakterzügen (Kämpfer, Nervenbündel, Leader, Motivator); ersetzt den früheren Mannschaftsdruck aus Moral, Leader, Motivator und Momentum.
- **Torhüter** (T-1): Werte bleiben reine Fähigkeiten; Form und Bereitschaft verschieben seine Tagesform `gform` (Zufall `STATE.G_DAYFORM_SD` + `goalieShift`), Tank je Schuss aufs Tor.
- **Mannschaftsdruck** (`game.ts`): nur noch Überzahl, Heimvorteil und Spielstand-Effekt (T-5, `scoreEffect`: Risiko bei Rückstand `TRAIL_OFF`/`TRAIL_DEF`, Zurückschalten bei hoher Führung `LEAD_RELAX`), getrennt für Angriff (`pushOff`) und Abwehr (`pushDef`).
- **Statistik:** `xgaNominal` je Torhüter = erwartete Gegentore beim Nennwert (Maßstab der Torhüter-Form, T-7); im Ergebnis `tankEnd` und `stateDuels` (vom Zustand entschiedene Duelle) für Labor und Ticker.
- **Nach dem Spiel** (`training/condition.ts`, nicht Engine): Form gegen Erwartung (`training/expectation.ts`, T-4/T-8), Überlastung über der normalen Eiszeit (T-3).

## Spielertypen (Weltgenerator)

`core/playerTypes.ts`, aufgerufen in `data/generator.ts` (`generatePlayer`) – gilt für alle neuen Spieler (Welt, Nachwuchs, Markt, Saisonwechsel). Stürmer: Zwei-Wege 30 %, Kraft 20 %, Techniker 15 %, Vollstrecker 12 %, Spielmacher 8 %, Allrounder 15 %; Verteidiger: Abwehr 30 %, Offensiv 20 %, Kraft 20 %, Blocker 15 %, Allrounder 15 %; Torhüter Reflex oder Stellung. Drei Typ-Werte +15…25, die übrigen so gesenkt, dass der Schnitt gleich bleibt. Eigener Zufall je Spieler (der übrige Ablauf des Generators bleibt gleich).

## Szenenprotokoll, Zeitlupe, Kommentar (A-12)

- Format der Einträge: Projekt `a12-szenenformat.md` (Bully, freie Scheibe, Aufbau, Einstieg, Einwurf, Szene, Konter, Schuss, Tor, Check, Strafe mit Gefoultem, Icing/Abseits/Unterbrechung, Umstellung, Auszeit, Torhüter raus/zurück, Momentum, Penaltyschießen). Zusätzlich: `festgehalten`, `torhueterwechsel`, `ot3v3`; Bully mit `zone` (mitte/abwehr/angriff).
- **Erzähler** (`commentary/narrator.ts`): ordnet Schüsse und Strafen ihren Einträgen zu (`sceneOf`) und baut daraus
  - die **Zeitlupe** `slowMo(e)`: Scheibengewinn bzw. Konter → bis zu `SLOWMO_SCENES` Szenen (Unterschied statt „Mismatch“) → Pass → Schussart (Würfel) → Ausgang → ggf. Nachschuss → seltener Eigenschaftssatz; Strafen: Foul-Szene, Pfiff (5 Min / 2+2 mit eigenem Satz), Strafbank. Abfälscher nur im Erzähler (Weg 1): `DEFLECT_CHANCE_POINT` 0,35 / `DEFLECT_CHANCE_TIP` 0,30.
  - **Dichte:** 15 / 12 / 17 Tickerzeilen je Drittel (40 Spiele, Ziel 12–18 inkl. Zeitlupen); Paraden im Ticker erst ab xG 0,18, Druckphasen nur noch aus dem Momentum; in der Kette nur Szenen, die den Angriff weitergebracht haben.
  - **neue Tickerzeilen:** Strafe je Art mit Gefoultem, Powerplay-Beginn, Auszeit mit Anlass, Trainer-Umstellung, Torhüter raus/zurück, Momentum 50/80 (höchstens 4 je Spiel), harte Checks, Bully in den Schlussminuten, Drittelfazit, 3 gegen 3.
- **Texte:** `commentary/catalogK08.ts` (aus `docs/kommentar-neu.md`, 99 Schlüssel), Ergänzungen werden in `catalog.ts` angehängt.
- **Live-Ansicht:** `web/scenes.ts` zeigt die Zeitlupe (Szenen ab xG 0,18, Tore, Strafen); Bewegung aus der Spielzug-Galerie `web/choreo/` (Katalog, Bauer, Laufwege; Prüfung `tests/web/zeitlupe.test.ts`); Druckmeter aus dem Engine-Momentum (I-31); Rückennummern auf den Punkten (I-32).

## Rückennummern (I-32)

`Player.number` (1–98, je Verein eindeutig) und `numberClub`. Vergabe `core/jersey.ts`: Wunschnummer fest aus der Kennung, passend zur Position; beim Wechsel bleibt die Nummer, wenn sie frei ist, sonst die nächste freie. Abgleich bei Weltgenerierung und an jedem Tag (`advanceDay`). Anzeige: Eisfläche, Kaderliste.

## Prüfen

- `pnpm tsx scripts/k08-check.ts <liga> <spiele je Paarung> ['{"K":…}'] [--profil] [--welten …]`: Liga-Kennzahlen wie `scout.py` (Tore, Ein-Tor-Spiele, 3+, 10+, Verlängerung, Überzahl, Heim, Stärkewirkung p1/p3, Bullys, Blocks …).
- `tests/engine/matchresult.test.ts`: Vertragstest für beide Engines (Tore = Spielstand, Summen, Eiszeiten, Zeit läuft vorwärts, Drittelergebnisse, Szenenprotokoll, Zeitlupe ohne offene Platzhalter).

## Messwerte

**Gegenprobe TS gegen Prototyp** (gleiche Kader `kader.json`, Liga 1, 728 Spiele; TS ohne Schichten | mit Schichten | Python): Tore 6,16 | 6,33 | 5,99 · Ein-Tor-Spiele 46,0 | 41,1 | 42,3 % · 3+ 36,8 | 40,8 | 38,5 % · Verlängerung 22,5 | 18,3 | 20,3 % · Überzahl 17,1 | 17,9 | 16,5 % · Heim 54,4 | 56,0 | 53,3 % · p1 65,6 | 64,4 | 64,7 % · Bullys 55 | 56 | 55. Streuung bei 728 Spielen ≈ ±1,8 Prozentpunkte.

**Eichung im Spiel** (Welten 2026–2029 mit Spielertypen, Heimrecht abwechselnd; `TSCALE` 0,8 → 0,9):

| Liga | Spiele | Tore | Schüsse | Ein-Tor | 3+ | 10+ | OT | PP | Heim | p1 / p3 | Bullys |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 1456 | 6,34 | 30,1 | 38,2 | 42,7 | 13,7 | 17,4 | 18,9 | 55,4 | 65,1 / 86,6 | 58 |
| 2 | 1456 | 5,91 | 30,2 | 43,8 | 34,0 | 9,0 | 21,4 | 16,9 | 56,0 | 62,7 / 82,7 | 60 |
| 3 | 2600 | 5,93 | 30,1 | 40,2 | 38,3 | 9,5 | 18,0 | 16,9 | 53,6 | 62,6 / 82,5 | 63 |

Liga 1 hat mehr klare Spiele und weniger Verlängerungen als im Prototyp (Ein-Tor 38 statt 42 %, OT 17 statt 20 %). Ursache noch offen – Kandidaten: Kaderstreuung in Liga 1 (schon im Prototyp mit 10+ Toren ≈ 10 % auffällig) und die Taktikwahl der KI; Backlog-Eintrag. Mit TSCALE 0,8 lagen alle Mengen 10–15 % zu hoch, weil in den heutigen Welten mehr Vereine hohes Tempo und „auto“-Einstiege spielen (mehr Spielzüge je Minute, mehr Abseits).
