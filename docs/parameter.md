# Parameter-Karte – wo welche Stellschraube liegt

Zweck: Bei „Wert X ändern“ direkt die richtige Datei öffnen, ohne zu suchen. Stand 29.11.2026 (Architektur-Stufe B): Die Stellschrauben liegen gebündelt in **`packages/core/src/config/`**, je Bereich eine Datei; jeder Wert mit Kommentar. Die alten Fundorte (`development.ts`, `stadium/constants.ts` …) leiten nur weiter.

## Ablauf bei einer reinen Parameteränderung

1. Wert in `config/<bereich>.ts` ändern (Kommentar anpassen, falls sich die Begründung ändert).
2. `pnpm check:params <bereich>` – Typecheck, dann Tests des Bereichs und Kennzahlen vorher/nachher parallel (≈ 1 Min.). Steht am Ende ein „Hinweis“, die genannte Zusatzprüfung lesen.
3. Ist die Wirkung gewollt: `pnpm check:params <bereich> --save` speichert die neuen Kennzahlen als Basis; `pnpm check:full --save` erneuert vor dem Merge auch den Fingerabdruck.
4. Eine Zeile im `CHANGELOG.md`: alter → neuer Wert, Anlass, wichtigste Kennzahl. Sonst keine Doku.

Volle Prüfung für Funktionen und Umbauten: `pnpm check:full` (≈ 2 Min. auf 2 Kernen); bei reinen Umbauten `pnpm check:full --umbau` (bricht ab, wenn sich der Fingerabdruck ändert).

## Bereiche in `config/`

| Datei (`config/…`) | Inhalt | Schlüssel | `check:params` |
|---|---|---|---|
| `engine.ts` | Torhüterwechsel durch den Trainer nach Gegentoren (`AUTO_PULL_*`, M-02). Match-Engine: Duelle, Schüsse, Schussqualität, Strafen, Wechsel, Ermüdung, Penaltyschießen, Taktik-Effekte, Heimvorteil, Tagesform, Wirkung von Form/Moral/Fitness/Chemie, Taktik-Eingespieltheit, Positions-Malus; Auto-Aufstellung des Co-Trainers (S-20: Vorsprung für fremde Position, Gewicht von Fitness/Form) | `C.*` (z. B. `K`, `Q_SLOT`, `MISS_BASE`/`MISS_ACC`/`MISS_REL` (Fehlschüsse, Bezug Gegnerabwehr), `BLOWOUT_LEAD`/`BLOWOUT_TRAIL` (Kantersieg), `DISCIPLINE_REL`/`STAMINA_REL`/`REBOUND_REL`, `PENALTY_PER_DUEL`, `HOME_BASE`, `FORM_EFFECT`, `FAMILIARITY_EFFECT`, `POS_FIT_*`), `LINEUP.OFF_POSITION_MARGIN`, `LINEUP.CONDITION_WEIGHT` | `engine` (+ `pnpm sim calibrate 10`) |
| `k08.ts` | **Spiel-Engine K-08** (Standard seit 07.12.2026, Schalter `C.ENGINE`): Duellschärfe `K`, Schwellen `T_BIG`/`T_LOSE`/`T_CLEAR`, Offensivpunkte und Schwellen je Taktik (`THR*`, Tabellen `K08_TACTIC`, `K08_SCENES`), Schuss (`SHOT_BASE`, `SHOT_DANGER`, `K_G`, Block/Vorbei), Spieluhr (`TSCALE`, `T_*`, `TEMPO`), Unterbrechungen (`ICING`, `OFFSIDE`, `PUCK_STOP`), eigene Aufgaben je Wert (`CHK_K` … `SP_K`, `AG_BLOCK`), Tagesform `FORM_SD`, Spielstand `PUSH`, Moral, Strafen `PEN*`, Momentum `MOM_*`, Torhüter raus `PULL*`, Verlängerung `OT_*`, Penaltyschießen `SO_BASE`/`K_SO`, Schichten `SHIFT_F`/`SHIFT_D`/`SHIFT_PP`, Schusszählung vorbei `COUNT_XG`, Matchups `MU_*`, Spielertypen `PROF_MIN`/`PROF_MAX` (Weltgenerator) | `K08.*`, `K08_*` | `engine` (+ `pnpm tsx scripts/k08-check.ts <liga> 4`; Doku `docs/engine-k08.md`) |
| `commentary.ts` | Kommentar (rein darstellend): Abfälscher `DEFLECT_CHANCE_POINT`/`_TIP`, Zeitlupe ab xG `SLOWMO_XG`, Szenen je Zeitlupe, Eigenschaftssatz, Dichte der neuen Tickerzeilen (Momentum, harte Checks, Powerplay-Beginn, Drittelfazit) | `COMMENTARY.*` | – (`tests/commentary.test.ts`, `tests/vertrag.test.ts`) |
| `development.ts` | Entwicklung, Alterung, Talent, Sprünge, Grenze je Liga; Nachwuchsjahrgang; Z-3: zwei Sommerschritte (Gewicht `REVIEW_WEIGHT`, Ausgleich `ATHLETIC_K_*`), Notenschnitt S-23 (`GRADE_*`, `PERF_SCORE`, `VERDICT`), Sommer-Motivation aus dem Exit-Gespräch (`DRIVE_*`); Z-6: feste Streuung im Combine `COMBINE_STABLE` | `DEV.*`, `YOUTH` | `development` (Labor: `DEV.REVIEW_WEIGHT`, `DEV.GRADE_*`, `DEV.DRIVE_PER_MORALE`) |
| `condition.ts` | Fitness und Form | `COND.*` | `condition` |
| `training.ts` | Training (Belastung, Tempo, Einzeltraining), Taktik-Eingespieltheit Start/Untergrenze | `TRAIN.*`, `FAM_DEFAULT`, `FAM_NEUTRAL`, `FAM_FLOOR` | `training` |
| `chemistry.ts` | Reihenchemie (Start, Wachstum, Verblassen), Moral nach Spielen (erwartete Eiszeit, Rückkehr zur Mitte), Toleranz der Exit-Gespräche `MORALE.EXIT_TOI_SHORT`, Kapitänswahl | `CHEM_START`, `CHEM`, `MORALE`, `CAPTAIN_PICK` | `chemistry` |
| `injuries.ts` | Verletzungsrisiko im Spiel und Training, angeschlagen, Formabzug bei Verletzung | `INJ.*` (z. B. `FORM_HIT_PER_WEEK`, `FORM_INJURED_TARGET`) | `injuries` |
| `market.ts` | Gehalt nach Stärke (`SALARY.ANCHORS`, `MID_CURVE`, `TOP_SLOPE`, `TOP_MAX`, `LO_FACTOR`), Marktpreis je Niveau (`MARKET_PRICE`, Rückkehr zum Grundniveau `REVERT`, W-11), Vereinslose wechseln ins Ausland und Polster beim Saisonwechsel (`FREE_AGENTS`, S-17), Abstieg verweigern (`UTILITY.STEP_DOWN*`, M-03), Staff nach Können (`STAFF_QUALITY`), Ligavertrag (`LEAGUE_CLAUSE_FROM`, `DANGER_*`), Gehaltsforderung, erwartete und tatsächliche Rolle, Nutzen eines Angebots, Wechselwunsch über der Ligagrenze, Perks, KI-Kaderziele, Staff-Höchstzahlen, Knappheitsmarkt (Bänder, Empfindlichkeit, Grenzen, Bedarf, Nachrichten) | `SALARY`, `SCARCITY`, `MARKET_PRICE`, `FREE_AGENTS`, `ROLE_SHARE`, `ROLE_SLOTS`, `UTILITY`, `CAP_WISH`, `PERK_COST`, `TARGET`, `ROLE_LIMIT`, `STAFF_TERM_DISCOUNT`, `HOMEGROWN_DISCOUNT` (Eigengewächs-Treue, 0,1–0,25) | `market` |
| `scouting.ts` | Kenntnispunkte (Start, je Spiel, je Besuch, je Woche und Scout); Z-4 Sportdirektor: Höchstzahl Suchaufträge, Kandidaten je Auftrag, Meldestufe, Schub für die Scouts, Anteil KI-Vereine mit Sportdirektor je Liga, Unschärfe der KI bei fremden Spielern | `S.*`, `DIRECTOR.*` | `scouting` (KI-Unschärfe: Labor `DIRECTOR.AI_BLUR`, `DIRECTOR.AI_BLUR_CUT`) |
| `agents.ts` | Z-5 Berater-Anrufe: Geheimtipps je Sommer, Qualitätsmischung, Forderung, Tryout (Dauer, Preis, Abwerben), Vereinslose | `AGENTS.*` | – (`tests/z5.test.ts`) |
| `social.ts` | Feed (rein darstellend): Mengen, Mischung, Likes; Stadion-Posts `STADIUM_CHANCE`, `STADIUM_SECOND`, `STADIUM_FROM`; Z-6 Sommer-Termine `SUMMER_POSTS`, `SUMMER_JUDGED` | `SOCIAL.*` | – (`tests/feed.test.ts`) |
| `stadium.ts` | Zuschauer, Preise, Catering, Fanshop, Dauerkarten, Tagesschwankung; Nachfragefaktoren (Derby, Playoffs, Feiertage, Tabelle, Form, Gegner, Stars), Grundnachfrage je Liga (`DEMAND.LEVEL`), Playoff-Zuschlag je Runde (`DEMAND.PLAYOFF_STAGE`), Einzugsgebiet nach Stadtgröße, Start-Fanbasis, Konkurrenz-Drift (`CATCHMENT.*`); Fansegmente (Startwerte je Vereinstyp, Tempo, Wirkung auf Nachfrage, Treue im Misserfolg, Preise, Dauerkarten) | `ST.*`, `DEMAND.*`, `FANS.*`, `CATCHMENT.*` | `stadium` |
| `venue.ts` | Halle & Ausbau (S-02a): Steckplätze, Blockgrößen, Sitzplatz-Faktor, Bausummen (Blöcke je Rang/Art, Umbau, Logen, VIP, Komfort, Räume), Bauzeiten, Sperren während des Baus, Kredit (Zins, Laufzeit, Grenze des Vorstands, eigene Grenze für Kauf/Neubau), Anteil der Stadt, Betreiber-Räume, **Unterhalt** (`UPKEEP_SHARE`, `OWN_UPKEEP_PER_SEAT` – Hebel, um Geld aus dem Kreislauf zu nehmen), Vermietung der eigenen Halle, Übernahme, Neubau, Komfort-Wirkung (Nachfrage, Stadionerlebnis, Preisakzeptanz `COMFORT_PRICE`), Startausstattung; **Wirkungen der Räume** `ROOMS` (Verstärker des Staffs `AMP`, Medizinkosten, Athletiktraining, Heimkabine Moral/Markt, Gästekabine Mindeststufe/Strafe/Heimvorteil, Presse Medien/Image, Kioske Wartezeit/Angebot/Pacht, VIP Catering/Stimmung/Business-Spieltag, Logen-Miete); **Baustelle** `SITE` (Z-5: Spatenstich, Ereignis-Häufigkeit, Frist, Betreiber-Mehrkosten); **KI-Ausbau** `AI_VENUE` (Bereitschaft je Vereinstyp, Bedarfsschwellen, Reserve, Kreditgrenze, Reihenfolge und Höchststufe der Räume, Neubau, Übernahme `BUY_MARGIN` seit S-02b) | `VENUE.*`, `ROOMS.*`, `AI_VENUE.*`, `SITE.*` | `venue` (+ `pnpm simlab --welten 3 --saisons 4 --spiele wuerfel`) |
| `business.ts` | Betrieb & Geschäftsstelle (S-02b, `docs/betrieb.md`): Verstärker des Geschäftsführers `GM_AMP`, Kostenfaktor je Stufe `OFFICE_COST`; Abteilungen mit Kostentreiber und Wirkung `SALES` (Plätze × Heimspiele; Dauer-/Einzel-/Business-Karten), `MARKETING` (Stadtgröße × Liga; Image, Fanshop), `FANCARE` (Fanbasis × Liga; Stimmung, Preisärger, Vorfall-Risiko), `ADMIN` (Liga + Verträge + Etat; Pannen, Einkauf); `MEDIA_TEAM` (Kosten, eigene Einnahmen, Image, Feed-Beiträge); `SHOPS` (Store in der Stadt: Miete, Umsatz, Fanbasis; Online-Shop); `SECURITY` (je Zuschauer × Risiko, Vorfall-Chancen, Strafen, Sanktionen Teilsperre/Geisterspiel, Familien); `TRAVEL` (Bus/Hotel/Flug, Schwellen je Leitlinie, Frische, Moral); `EQUIPMENT` (Kosten, Verletzungen, Moral, Ausrüster-Anteil, Zeugwart); `OPERATOR` (Mietaufschlag nach Betreiber-Ausbau, Zusage-Schwellen, Dauer-Ausverkauf); `AI_BUSINESS` (Grundstufen je Vereinstyp, Läden, Zeugwart-Anteil) | `GM_AMP`, `OFFICE_COST`, `SALES.*`, `MARKETING.*`, `FANCARE.*`, `ADMIN.*`, `MEDIA_TEAM.*`, `SHOPS.*`, `SECURITY.*`, `TRAVEL.*`, `EQUIPMENT.*`, `OPERATOR.*`, `AI_BUSINESS.*` | `business` (+ `pnpm simlab --welten 3 --saisons 4 --spiele wuerfel`) |
| (Ergänzung 04.12.2026) | `economy.ts`: Ligaumlage `COSTS.LEAGUE_LEVY`, Nachwuchs-Mindestbetrag KI `COSTS.AI_YOUTH_FLOOR`, Etatplanung `CALC.PLAN_TICKETS`; `venue.ts`: Lizenzauflagen `ROOMS.LICENCE_ROOMS`, `LICENCE_COMFORT`, `LICENCE_FINE`; `business.ts`: `SURPLUS_SPEND` (Abfluss im Winter, aus), `OPERATOR.RENT_SHARE`; `youth.ts`: `ACADEMY.AI_SURPLUS_*` (KI-Überschuss in die Akademie) | | `business` |
| `news.ts` | Meldungsarten: Gruppe und ob sie im Info-Fenster erscheint | `NEWS_TOPIC`, `NEWS_GROUP` | `events` |
| `events.ts` | Häufigkeit der Zufallsereignisse, Abnutzung, KI-Events, Rückkehr der Fanstimmung | `EVT.*` | `events` |
| `sponsors.ts` | Verhandlungsrunden, Pflichttermine, Kündigung, Angebote während der Saison; Sponsoren-Loyalität (Tempo je Typ, Verlängerungsaufschlag, Verzeihen, Treue nach Abstieg); Sponsorenmanager (Marktwert-Faktor, Verhandlungen, Zusatzangebot, KI-Anteil) | `SPON.*`, `SPON_LOYALTY.*`, `SPONSOR_WORK.*` | `sponsors` |
| `economy.ts` | Medien, Halle (seit W-14 je Platz nach Hallengröße gestaffelt: `E.ARENA_SIZE_REF`, `ARENA_SIZE_EXP`), Reisen; Kostenposten `COSTS` (Sozialabgaben, Nachwuchs-Richtwert der KI-Akademie, Spieltag ohne Security, Ticketing-Gebühr 2 %, Ausrüstung je Spieler, Medizin, Lizenz, Schiedsrichter – Geschäftsstelle, Marketing, Reisen und Security seit S-02b in `business.ts`), Investitionen `INVEST` (Marketing-Wirkung auf Treue/Fanbasis `MARKETING_LOYALTY`, `MARKETING_FANBASE`, Marketing-Kosten je Einwohnerklasse `MARKETING_CITY`); Aufsteiger-Stufen `PROMOTION.PHASE` (M-06); Saisonplanung (Mindestanteile Verwaltung/Sponsoren/Gehaltsrahmen, Toleranz der Verwaltung `ADMIN_GAP_TOLERANCE`), Vorstandsvertrauen je Monat (Zielplatz, Überziehung); Schulden-Stufen (Zinsen, Kreditlinie je Vereinstyp, Etatkürzung, Sanierungsfall mit Ziel und Zusage-Chance), Marktwert, Etat aus Einnahmen; KI-Vorsicht am Markt und Ausgeben des Rahmens (`UPGRADE_FROM_ROOM`, `UPGRADE_STEP`, `ROSTER_CAP`, Überbieten `OVERBID*`, Tausch bei vollem Kader `SWAP_*`, W-13), Notbremse während der Saison mit Vertragsauflösung gegen Abfindung (`CUT_*`, `RELEASE_FEE`, W-10); Annahmen der Saisonkalkulation | `E`, `PLAN`, `DEBT`, `AI_MONEY`, `CALC`, `MARKET_VALUE` (Marktwert: Ligabasis, Standort je Einwohnerklasse, Spreizung, Vereinstyp, Fans, Erfolg; Anzeige-Stufen `RATING`, Schwelle `FACTOR_NEUTRAL`, Fan-Loyalität `FANS_LOYALTY`, Ruf nach Zwangsabstieg `STAIN`), `BUDGET_PLAN` (Etat aus Einnahmen, Verwaltung, Gehaltsrahmen, Überschuss in den Folge-Etat `SURPLUS_*`, Vorsicht bei Playoff-Einnahmen `PLAYOFF_CAUTION`, Puffer bei dünner Kasse `RESERVE_*`, W-10), `CALC.PLAYOFF_GAME` (Playoff-Heimspiel gegenüber Hauptrunde), `BACKER` (Mäzen-Zuschuss, Bitte, Stimmung, Ausstieg; Konzernzuschuss; Spendenaufruf; toleranter Vorstand) | `economy` |
| `youth.ts` | Jugendarbeit (S-01): Kosten der Akademie (Basis-Teams, U17/U20 nach Stufe, Übungsleiter, Eisflächen, Wohnraum, Leistungszentrum, Ausrüstung), Bauten mit Rate, Zulauf (Füllgrad nach Stadtgröße, Teams je Eisfläche, Internat), Abbrecher, Talent (Anker für alle gleich, Ausnahmetalent-Chance, Jugendscouts), Entwicklungsfaktor, Jahreszuwachs-Grenze, KI-Teamstärken, Hochziehen; Nachwuchsligen (Größen, Auf-/Abstieg, Tore, Punkte); S-01b: Basis-Teams U9–U15 (Startstärke, Wachstum, regionale Staffeln, vier U15-Ligen, Titel-Ruf, U15-Bonus), Ausbildungsphilosophie (Schwerpunkt, Breite/Spitze, Umstellung über zwei Jahre), Charakterzüge beim Aufrücken | `ACADEMY.*`, `YOUTH_LEAGUE.*`, `BASIS.*`, `YOUTH_FOCUS.*`, `YOUTH_TRAITS.*`, `ACADEMY.BOARDING_PLACES` (Internatsplätze), `POACH.*` (Abwerbung: Ausbildungsentschädigung, Anfragen, Fördergeld, Bleibe-/Zusage-Chance, Top-Talente) | `development` (+ `pnpm sim seasons 10`, `pnpm simlab --welten 3 --saisons 4 --spiele wuerfel`) |
| `board.ts` | Saisonbilanz (Gewichte der Noten), Vorstandssitzung (Ultimatum, Urlaub, Ambition) | `BOARD_WEIGHTS`, `BOARD` | `board` |
| `grades.ts` | Spielernoten (L-02, rein darstellend): Gewichte je Position, Kurve je Position, Mindest-Eiszeit, Mannschaftsfaktor, Schnitt ab n Spielen | `GRADES` | `grades` (+ `npx tsx scripts/noten-check.ts 2`) |
| `magazine.ts` | Magazin „Eiszeit“ (L-02, rein darstellend): Monate, Sperre der Bausteine, Team des Monats, Ton der Kolumne, Power-Ranking, Gewicht der Geschichten | `MAGAZINE_CFG` (Inhalte `core/src/content/magazine/`) | `grades` (+ `npx tsx scripts/magazin-check.ts`) |
| `season.ts` | Testspiele, Höchstzahl Nachrichten, Three Stars (Punkte je Aktion), Vorbericht (Favoritenschwelle, Spitzenspiel) | `TEST`, `NEWS_MAX`, `STARS`, `PREVIEW`, `SHORTAGE` (Stärke der Nachwuchs-Platzhalter bei Personalnot), `LICENCE` (Aufstiegslizenz: Kontostand, Überziehung des Gehaltsrahmens, S-18), `SUMMER` (Urlaubspost `AWAY_DAYS`; Z-3: Frist Exit-Gespräche `TALK_DAYS`, Frist Nachwuchs `YOUTH_DEADLINE`) | `season` |

## Weitere Stellschrauben außerhalb von `config/`

Kataloge und Weltdaten bleiben bei ihrer Logik bzw. in `packages/data` (Inhalte statt Formeln). **Fett** = Zahlen stehen noch direkt in der Logik.

| Thema | Datei | Schlüssel | `check:params` |
|---|---|---|---|
| Gewichtung der Attribute je Aktion (Breakout, Forecheck, Schuss, Bully …) | `core/src/ratings.ts` | Gewichtstabelle oben in der Datei | `engine` |
| **Feinheiten der Entwicklung** (Abbau-Kurven je Alter und Attributklasse, Faktoren für Eiszeit, Trainer, Mentor, Professionalität, Sommerform) | `core/src/development.ts` | **direkt im Code** – herauslösen, wenn dort gedreht werden soll | `development` |
| **Spielerpräferenzen im Markt** (Gewicht Geld/Rolle/Sport/Sicherheit nach Alter und Traits) | `core/src/market/valuation.ts` | **direkt im Code** | `market` |
| **Training: Wirkung einzelner Einheiten** (über `INTENSITY`/`TRAIN` hinaus) | `core/src/training.ts` | **teils direkt im Code** | `training` |
| **Feinheiten der Taktik in der Engine** (Schussorte je Formation, PP/PK-Formationen, Swarm/Man, Block-/Fehlschuss-Formeln) | `core/src/engine/shots.ts`, `phases.ts`, `modifiers.ts` | **direkt im Code** – Kandidat für eine spätere Runde | `engine` |
| Standardtaktik, Special Teams, Coaching-Regel-Vorlagen | `schema/src/matchplan.ts` · `core/src/coaching.ts` | `DEFAULT_TACTICS`, `DEFAULT_SPECIAL_TEAMS` · `RULE_TEMPLATES` | `engine` |
| Training: Intensitäten und Schwerpunkte (mit Texten) | `core/src/training.ts` | `INTENSITY`, `FOCUS`, `FOCUS_ATTRS` | `training` |
| Verletzungsarten (Dauer, Rückfall) | `core/src/injuries.ts` | `INJURY` | `injuries` |
| Sponsoren-Flächen und Partner-Typen | `core/src/sponsors/catalog.ts` | `SLOT`, `TYPE` | `sponsors` |
| Vorstandspakete, Ziele | `core/src/boardMeeting.ts` | `PACKAGES`, `GOALS` | `board` |
| Events: einzelne Termine und Zufallsereignisse (Beträge, Chancen, Texte, Bilder) | `core/src/content/events/termine.ts`, `zufall.ts` | Eintrag je Event (reine Daten), Anleitung `docs/events-anleitung.md` | `events` |
| Spieltagsaktionen, Trainingslager-Ereignisse, Exit-Gespräche (Texte, Wirkungen, Chancen) | `core/src/content/events/aktionen.ts`, `camp.ts`, `gespraeche.ts` | Eintrag je Aktion/Ereignis/Thema (reine Daten), Anleitung `docs/events-anleitung.md` | `stadium` bzw. `season` |
| Trainingslager-Camps, Pressekonferenz, Sommerpläne, Combine | `core/src/camp.ts`, `mediaDay.ts`, `summerPlans.ts`, `combine.ts` | `CAMPS`, `PRESS`, `PLANS`, `DISCIPLINES` | `season` |
| Kommentar-Sätze | `core/src/commentary/catalog.ts` | `CATALOG` (`if`/`not`, Gewicht `w`, `once`) | `commentary` |
| Ligen: Ausländerplätze, Etat- und Gehaltsfaktor je Liga, Stärke und Importe je Ebene | `data/src/leagueSystem.ts` | `LEAGUE_*` (`rules`, `budgetFactor`, `payFactor`), `LEVEL_QUALITY`, `LEVEL_IMPORTS`, `STRONG_IMPORTS`, `FRESH_LEVELS` | `leagues` |
| Etat je Vereinsprofil | `data/src/del2.ts` | `BUDGET_BY_PROFILE` | `economy` |
| **Weltgenerator** (Streuung der Stärke, Alter, Verträge) | `data/src/generator.ts` | `LEAGUE_SPREAD` + **viele Zahlen im Code** (wirkt nur bei neuer Welt) | `development` |
| Mindestkader beim Neuaufbau | `data/src/rebuild.ts` | `MIN_ROSTER` | – |

## Darstellung (ohne Einfluss auf die Simulation)

| Thema | Datei | Schlüssel |
|---|---|---|
| Große Chancen als Szene, Druckkurve | `web/src/rinkShow.ts` | `BIG_CHANCE_XG`, `PRESSURE_BIN` |
| Drittelpause im Live-Spiel | `web/src/components/LiveMatch.tsx` | `BREAK_MS` |
| Social-Media-Feed (L-07): Menge je Fanbasis, Absender-Mischung, Bildanteil, Likes, gespeicherte Posts | `core/src/config/social.ts` | `SOCIAL` (Inhalte `core/src/content/feed/`) |
| Bilder: Zuordnung, Einfärbung | `web/src/images.ts` | `FILES` + Helfer |
| Porträts | `web/src/portraits.ts` | `FACES`, `BY_NATION` |
| Sounds, Pegel, Musik | `web/src/sound.ts` | `SFX`, `AMBIENCE`, `MUSIC`, `LEVEL`, `MUSIC_LIVE`, `DEFAULT_SOUND` |
| Beschriftungen (Positionen, Attribute, Traits, Taktik, Nationen) | `web/src/labels.ts` | `*_LABEL`, `TACTIC_OPTIONS` |
| Farben, Schriften, Ecken | `web/src/styles/base.css` | `--ice`, `--cond`, `--radius`, `--cut-corner` |

## Prüfwerkzeuge

| Befehl | Zweck |
|---|---|
| `pnpm check:params [bereich …] [--save]` | reine Parameteränderung |
| `pnpm check:full [--umbau] [--save]` | Funktionen und Umbauten |
| Langzeit kurz: `pnpm simlab --welten 3 --saisons 10 --spiele wuerfel` | Sanierungsfälle/Insolvenzen zeigen sich ab Saison 4–6; mit einer Variante dahinter gepaart gegen die Basis |
| `pnpm kennzahlen [--save]` | nur Kennzahlen (Basis `scripts/kennzahlen-basis.json`, Zielbereiche im Skript) |
| `pnpm fingerprint` | Hash des Spielverhaltens (Basis `scripts/fingerprint-basis.txt`) |
| `pnpm sim calibrate 10` | Engine-Kalibrierung über 10 Saisons (`docs/kalibrierung.md`) |
| `pnpm sim seasons 10` | Langzeit-Balance (Ligastärke, Alter) |
| `pnpm simlab [<variante…>] [--welten 8] [--saisons 15] [--ziel result,…]` | **Simulationsumgebung** (ersetzt das frühere Labor; jeder Lauf schreibt `sim-ergebnisse/<name>/dashboard.html`): Welten parallel, Variante gegen Basis gepaart je Startwert, Urteil mit Intervall; `docs/simlab.md` |
| `pnpm simlab spiel <liga1…3|spiegel1…3> [<variante…>] [--n 4000] [--genau 1] [--tag 0]` | **Spiel-Labor:** nur die Engine, Kennzahlen je Spiel mit Intervall gegen die Zielwerte, Variante gepaart je Spiel; `$team` ändert Taktik, Fitness, Form, Moral, Stärke; `docs/simlab.md` |
| `pnpm simlab eichen` | Würfeltabelle `packages/sim/calibration.json` neu messen (nach Engine-Änderungen; `check:full` meldet, wenn sie veraltet ist) |
| `pnpm simlab strategie [<strategie…>] [--lage arm,mittel,reich] [--welten 8] [--saisons 15]` | **Vereinsstrategien** gepaart je Welt gegen `nur-gehaelter` (Prüfung, ob sich Investitionen lohnen); eigene Strategie als JSON; Spiele gewürfelt (`--spiele engine` für die Engine) |
| `pnpm simlab verein plan` · `verein lauf [--platz 2,7,13]` · `verein tornado [--gruppe Wirtschaft] [--ziel result]` | **Vereins-Rechner:** Plan gegen Ist je Buchungsart; ein Verein über viele Jahre bei festem Tabellenplatz (Gleichgewicht der Fanbasis); Wirkung jeder Stellschraube einer Gruppe auf die Zielkennzahl |
| `npx tsx scripts/commentary-check.ts 10` | Kommentar lesen, Wiederholungen |

Pfade relativ zu `packages/` bzw. `apps/`.
