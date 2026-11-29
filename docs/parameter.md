# Parameter-Karte – wo welche Stellschraube liegt

Zweck: Bei „Wert X ändern“ direkt die richtige Datei öffnen, ohne zu suchen. Stand 29.11.2026, **vor** Architektur-Stufe B – danach liegen die Werte gebündelt in `packages/core/src/config/` und diese Karte wird angepasst.

**Ablauf bei einer reinen Parameteränderung:** Wert ändern → Prüfung aus der letzten Spalte → eine Zeile im `CHANGELOG.md` (alter → neuer Wert, Anlass, wichtigste Kennzahl). Übergabe-Dokument nicht anfassen; Fachdokument nur, wenn eine Kennzahl ihren Zielbereich verlässt.

Legende Prüfung: **cal** = `pnpm sim calibrate 10` (Ergebnis in `docs/kalibrierung.md`) · **seas** = `pnpm sim seasons 10` (Ligastärke/Alter stabil) · **econ** = `npx tsx scripts/econ-check.ts 4 2026` (Auslastung 75–80 %, Heimvorteil Ø ≈ 0,04) · **league** = `npx tsx scripts/league-check.ts 2` (Stärke, Meister, Absteiger je Liga) · **comm** = `npx tsx scripts/commentary-check.ts 10` · immer zusätzlich `pnpm typecheck && pnpm test`

## Spiel auf dem Eis

| Thema | Datei | Schlüssel | Prüfung |
|---|---|---|---|
| Match-Engine (Duelle, Schüsse, Schussqualität, Strafen, Wechsel, Ermüdung, Penaltyschießen, Taktik-Effekte) | `core/src/engine/constants.ts` | `C.*` (z. B. `K`, `Q_SLOT`, `PENALTY_PER_DUEL`, `DRAIN`, `SHOOTOUT_ROUNDS`) | cal |
| Heimvorteil | `core/src/engine/constants.ts` | `C.HOME_BASE`, `HOME_CROWD`, `HOME_ATMOS` | cal, econ |
| Tagesform, Form/Moral/Fitness/Chemie-Wirkung im Spiel, Charakter-Deckel | `core/src/engine/constants.ts` | `C.DAY_FORM_SD`, `FORM_EFFECT`, `MORALE_EFFECT`, `FITNESS_EFFECT`, `CHEM_EFFECT`, `CHARACTER_CAP` | cal |
| Taktik-Eingespieltheit | `core/src/engine/constants.ts` · `core/src/familiarity.ts` | `C.FAMILIARITY_EFFECT` · `FAM_DEFAULT`, `FAM_NEUTRAL`, `FAM_FLOOR` | cal |
| Positions-Malus | `core/src/engine/constants.ts` | `C.POS_FIT_SIDE`, `POS_FIT_C_TO_W`, `POS_FIT_W_TO_C`, `POS_FIT_CROSS` | cal |
| Gewichtung der Attribute je Aktion (Breakout, Forecheck, Schuss, Bully …) | `core/src/ratings.ts` | Gewichtstabelle oben in der Datei | cal |
| Standardtaktik, Special Teams | `schema/src/matchplan.ts` | `DEFAULT_TACTICS`, `DEFAULT_SPECIAL_TEAMS` | cal |
| Coaching-Regel-Vorlagen | `core/src/coaching.ts` | `RULE_TEMPLATES` | cal |
| Große Chancen als Szene im Live-Spiel, Druckkurve | `web/src/rinkShow.ts` | `BIG_CHANCE_XG`, `PRESSURE_BIN` | Sichtprüfung |
| Drittelpause im Live-Spiel | `web/src/components/LiveMatch.tsx` | `BREAK_MS` | Sichtprüfung |
| Kommentar-Sätze | `core/src/commentary/catalog.ts` | `CATALOG` (Bedingungen `if`/`not`, Gewicht `w`, `once`) | comm |

## Spieler und Kader

| Thema | Datei | Schlüssel | Prüfung |
|---|---|---|---|
| Entwicklung, Alterung, Talent, Sprünge, Grenze je Liga | `core/src/development.ts` | `DEV.*` (z. B. `YEAR_RATE`, `TALENT_PER_STAR`, `DECLINE_*`, `JUMP_CHANCE`, `LEVEL_CAP`) | seas |
| Fitness und Form | `core/src/condition.ts` | `COND.*` | cal |
| Training (Intensität, Schwerpunkte, Belastung) | `core/src/training.ts` | `INTENSITY`, `FOCUS`, `TRAIN.*`, `FOCUS_ATTRS` | seas |
| Verletzungen (Arten, Dauer, Risiko, Medizin-Abteilung) | `core/src/injuries.ts` | `INJURY`, `INJ.*` | seas |
| Chemie, Moral, Kapitänswahl | `core/src/chemistry.ts` | `CHEM_START`, `CAPTAIN_PICK` (+ Zahlen im Code) | cal |
| Nachwuchsjahrgang | `core/src/youth.ts` · `data/src/youth.ts` | `YOUTH` · `YOUTH_BASE` | seas |
| Scouting-Kenntnis | `core/src/scouting.ts` | `CATEGORY` (+ Zahlen im Code) | – |
| Sommerpläne, Umschulung | `core/src/summerPlans.ts` | `PLANS` | seas |
| Combine-Disziplinen | `core/src/combine.ts` | `DISCIPLINES`, `GOALIE_SHOT` | – |

## Markt und Verträge

| Thema | Datei | Schlüssel | Prüfung |
|---|---|---|---|
| Spielerwert, Gehaltsforderung, Rollen, Wünsche | `core/src/market/valuation.ts` | **Zahlen direkt im Code** (Gehaltsdeckel 260.000, Altersfaktoren, Rollenschwellen), `CAP_WISH` | seas, econ |
| Perks und ihre Kosten | `core/src/market/labels.ts` | `PERK_COST` | econ |
| KI-Kaderplanung | `core/src/market/ai.ts` | `TARGET` | seas |
| Staff (Rollen, Höchstzahl, Verlängerung) | `core/src/staff.ts` | `ROLE_LIMIT`, `STAFF_TERM_DISCOUNT` | econ |

## Verein und Wirtschaft

| Thema | Datei | Schlüssel | Prüfung |
|---|---|---|---|
| Buchungskategorien, Grundwerte der Wirtschaft | `core/src/economy.ts` | `E` (+ Zahlen im Code) | econ |
| Zuschauer, Preise, Catering, Fanshop, Dauerkarten, Tagesschwankung | `core/src/stadium/constants.ts` | `ST.*` (z. B. `REF_PRICE`, `ELASTICITY`, `SPEND`, `ST_RATE`, `DAY_SWING`) | econ |
| Nachfragefaktoren (Derby, Playoffs, Feiertage, Tabelle, Form, Gegner) | `core/src/stadium/demand.ts` | **Zahlen direkt im Code** (`add(…)`-Aufrufe) | econ |
| Spieltagsaktionen | `core/src/stadium/actions.ts` | `ACTIONS` | econ |
| Sponsoring (Flächen, Partner-Typen, Verhandlung) | `core/src/sponsors/catalog.ts` | `SLOT`, `TYPE`, `SPON.*` | econ |
| Events: Häufigkeit, Abnutzung, KI-Events | `core/src/events.ts` | `EVT.*` | econ |
| Events: einzelne Termine und Zufallsereignisse (Beträge, Chancen, Texte) | `core/src/eventCatalog.ts` | **im jeweiligen Eintrag** (`resolve`) | econ |
| Vorstand: Saisonbilanz | `core/src/board.ts` | `BOARD_WEIGHTS` | – |
| Vorstand: Sitzung, Pakete, Ultimatum | `core/src/boardMeeting.ts` | `BOARD`, `PACKAGES`, `GOALS` | – |
| Etat je Vereinsprofil | `data/src/del2.ts` | `BUDGET_BY_PROFILE` | econ |

## Ligen und Saison

| Thema | Datei | Schlüssel | Prüfung |
|---|---|---|---|
| Ligen: Ausländerplätze, Etat- und Gehaltsfaktor je Liga | `data/src/leagueSystem.ts` | `LEAGUE_1`, `LEAGUE_2`, `LEAGUE_3N/3S`, `LEAGUE_4` (`rules`, `budgetFactor`, `payFactor`) | league, econ |
| Spielerstärke und Importe je Ligaebene | `data/src/leagueSystem.ts` | `LEVEL_QUALITY`, `LEVEL_IMPORTS`, `STRONG_IMPORTS`, `FRESH_LEVELS` | league, seas |
| Streuung der Stärke im Generator | `data/src/generator.ts` | `LEAGUE_SPREAD` (+ viele Zahlen im Code) | seas |
| Mindestkader beim Neuaufbau | `data/src/rebuild.ts` | `MIN_ROSTER` | – |
| Testspiele | `core/src/testGames.ts` | `TEST` | – |
| Trainingslager (Camps, Ereignisse) | `core/src/camp.ts` | `CAMPS`, `CAMP_EVENTS` | seas |
| Pressekonferenz, Trikots | `core/src/mediaDay.ts` | `PRESS`, `JERSEYS` | – |
| Exit-Gespräche | `core/src/exitTalks.ts` | `TOPICS` | seas |
| Nachrichten-Höchstzahl | `core/src/news.ts` | `NEWS_MAX` | – |

## Darstellung

| Thema | Datei | Schlüssel |
|---|---|---|
| Bilder: Zuordnung, Einfärbung | `web/src/images.ts` | `FILES` + Helfer |
| Porträts | `web/src/portraits.ts` | `FACES`, `BY_NATION` |
| Sounds, Pegel, Musik | `web/src/sound.ts` | `SFX`, `AMBIENCE`, `MUSIC`, `LEVEL`, `MUSIC_LIVE`, `DEFAULT_SOUND` |
| Beschriftungen (Positionen, Attribute, Traits, Taktik, Nationen) | `web/src/labels.ts` | `*_LABEL`, `TACTIC_OPTIONS` |
| Farben, Schriften, Ecken | `web/src/styles/base.css` | `--ice`, `--cond`, `--radius`, `--cut-corner` |

Pfade relativ zu `packages/` bzw. `apps/`. **Fett** = Werte stehen noch direkt in der Logik; genau diese zieht Stufe B in die Konfiguration um.
