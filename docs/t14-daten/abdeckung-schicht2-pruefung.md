# T-14 Schicht 2 – Gegenprüfung der Abdeckungsliste („Was fehlt?“)

Stand 19.12.2026, Begleit-Chat (hat nicht mitkalibriert). Geprüft: `abdeckung-schicht2.md` (Stand `main` 4e9b591) gegen
Code `t14-runde` (`config/k08.ts`, `config/duels.ts`, alle `config/`-Dateien, die `engine/k08/` liest), Oberfläche
(`GameReport`, `LiveMatch`, `live.ts`, `League`, `PlayerProfile`, `CareerStats`, `HallOfFame`), Schema (`engineTypes.ts`,
`competition.ts`, `player.ts`), Bänder (`statistik-del.md`, `analyse.ts` Gruppe „Spielstatistik“ und „Spiel“).
Keine Bewertung der Bänder, keine Läufe, kein Code.

## 1 Fehlende Zeilen

| # | Fundstelle | Warum sie zählt | Vorschlag |
|---|---|---|---|
| F1 | `config/engine.ts` `C.AUTO_PULL_GA_EARLY/LATE`, `AUTO_PULL_EARLY/LATE_UNTIL` (`engine/k08/rules.ts`) | Automatischer Torhüterwechsel im Spiel. `analyse.ts` hat dafür schon die Kennzahl `pulled` (Torhüterwechsel 8–15 %), die Liste nicht | Zeile in A8 oder eigene Zeile; Band aus `analyse.ts` übernehmen, **Quelle des Bands fehlt** → Matthias bestätigt oder „ohne Ziel“ |
| F2 | `C.HOME` und `input.homeEdge` (aus Halle/Stimmung, `config/venue.ts`) | Heimvorteil kommt im Spiel nicht nur aus `HOME_K`, sondern aus der Halle. A18 nennt nur `HOME_K`, `HOME_FO`, `PEN_AWAY` | A18 ergänzen; Halle → Schicht 6 vermerken (Kennzahl Heimsiege bleibt in A18) |
| F3 | `STATE.G_DAYFORM_SD` (`config/playerState.ts`, `engine/k08/team.ts`) | Tagesform des Torhüters, wirkt direkt im Exponenten der Torchance. A19 nennt nur `FORM_SD` | A19 oder A8 ergänzen (Kennzahl: Streuung der Fangquote je Spiel bzw. Torhüter mit 6+ Gegentoren); sonst „Schicht 3“ |
| F4 | `K08.K_GG`, `K08.ATTR_REF`, `K08.KEEP_MISS_PTS`, `K08.LATE_SECONDS`, `K08_BO`, `K08_COVER`, `K08_ATTR` | Stehen in `config/k08.ts`, werden in der Engine gelesen, stehen in keiner Zeile (`K_GG` = 0, aus) | zuordnen: `K_GG` → A2 (aus), `ATTR_REF` → A8 (siehe H1), `KEEP_MISS_PTS`/`K08_BO` → A1, `K08_COVER` → A3/A16, `LATE_SECONDS` → A23/A16 (Nervenstärke „spät“), `K08_ATTR` → A16 |
| F5 | `DUELS.ICING_RACE`, `PTS_PER_UNIT`, `PASS_ENTRY_EDGE`, `PASS_OPEN`, `DZ_MIX` | Nur über `DUELS.*` in A16 erfasst, Kennzahl dort „Wirkung je Spielwert“. Sie verschieben aber andere Zahlen: Icings/Bullys (A12/A11), Konter und Abpraller (A1/A8), Eintritte (B10) | in A16 einzeln nennen und auf die Zeile der Kennzahl verweisen |
| F6 | Penaltyschießen: Trefferquote je Versuch (`r.so`, Spielbericht ✓/✗) | Sichtbar, A22 misst nur „Spiele mit Penaltyschießen“ | „ohne Ziel – Matthias entscheidet“ oder DEL-Wert erheben (penny-del.org, Shootout-Statistik) |
| F7 | Live „Coaching-Regeln“: Auslösungen, Zeit, Tore und Schüsse je Regel (`RuleReport`) | Sichtbar im Live-Spiel, nicht in B | „ohne Ziel“ (E-A4), Plausibilität; inhaltlich P-11 |
| F8 | Live „Reihe gegen Reihe“ (`lineMatrix`: Eiszeit, Schüsse, Tore je Paarung) und Spieler-Live (xG, Checks je Spieler) | Sichtbar, B17 nennt nur Reihen-Summen | B17 erweitern, „ohne Ziel“ |
| F9 | Ligastatistik „Noten“ (Saisonschnitt) und Magazin (Power-Ranking, Team des Monats aus Noten) | Sichtbar; B16 nennt nur Spielbericht/Spielerstatistik | B16 erweitern, „ohne Ziel“; Magazin → Schicht 9 |
| F10 | Torhüter-Siege (`w`) in `CareerStats`, Bestenlisten der Ruhmeshalle (Scorer, Torjäger, Spiele) | Sichtbar, folgen aus Spielzahlen | „folgt“ (ohne Ziel) vermerken; Ruhmeshalle → Schicht 4/6 (P-23) |

## 2 Lücken in vorhandenen Zeilen

**Bänder und Quellen**
- **L1 Anteil Überzahltore 20–23 % für Liga 1:** Quelle ist nur DEL2 (`statistik-del.md` Abschnitt 4); für die DEL nicht erhoben. Liste sagt „beide“ → Quelle DEL fehlt.
- **L2 Schussversuche, Anteil aufs Tor, Blocks (A1, A3):** Liste „L2 –“, `analyse.ts` legt das DEL-Band aber auf alle Ligen (kein `byLv`). Eine Entscheidung „DEL-Band auch für Liga 2/3, weil die DEL2 nichts veröffentlicht“ steht nirgends.
- **L3 Zu-null-Spiele (B13):** Band nur DEL; `analyse.ts` „Liga 2/3 vorläufig gleich“ – nicht in Abschnitt C entschieden.
- **L4 Heimsiege Liga 3:** `analyse.ts` hat eigenes Band 52–56 % (`home`, `byLv 3`), gegen E-A1 (Liga 3 = DEL2-Band 54–60). Quelle des Liga-3-Bands fehlt.
- **L5 Torhüterwechsel 8–15 %, 6+ Gegentore 4–10 %, Fangquote 90,2–91 % Liga 2:** in `analyse.ts` bzw. A8 ohne genannte Quelle (vermutlich Abgleich 04.12.2026 – vermerken).
- **L6 Schussquote Liga 1 „≈ 9,5–10,5 %“:** abgeleitet („folgt daraus“), keine eigene Erhebung – als abgeleitet kennzeichnen.
- **L7 Zellen noch „offen“:** A11, A12, A17, A20, A21, A22, B11, B13, B17 tragen in den Tabellen noch „offen“, entschieden ist es nur in C (E-A2, E-A5, E-A6). Zellen nachziehen, sonst zählt die Liste formal nicht als vollständig.
- **L8 Zählung:** D2 nennt 26 Zeilen „Spielstatistik“, `analyse.ts` hat 25.

**Liga 3 und Normierung**
- **L9 Scorer-Kennzahlen je Liga 3:** Bänder gelten für 14 Teams und 52 Spiele. Liga 2 hat 14 Teams, Liga 3 aber zwei Staffeln (Nord 12 Teams, Süd 14, Spiele je Staffel verschieden). Zähl-Kennzahlen (50+/40+ Punkte, 20+ Tore) und Spitzenwerte (Topscorer, Torjäger, bester Verteidiger) brauchen eine Normierung je Staffel (auf 14 Teams/52 Spiele) – im Messweg nicht beschrieben.

**Messweg**
- **L10 Abschnitt B hat keine Spalte „Messung“.** Für die Zeilen „ohne Ziel, Plausibilität“ (B8–B10, B16–B19, E-A2, E-A4, E-A6) fehlt, wer wie auf Plausibilität prüft (Statistik-Bericht mit ausgeben? Sichtprüfung in Schicht 9?).
- **L11 Live-Werte werden in der Oberfläche neu gezählt:** Breakout sauber, Eintritte, Dump-ins, Puckverluste kommen im Live-Spiel aus `apps/web/src/live.ts` (aus den Szenen), nicht aus `TeamStats` von `record.ts`. Messung und Anzeige können auseinanderlaufen; der Messweg muss angeben, welche Quelle gilt.
- **L12 Momentum (E-A2):** Kennzahl „keine Torserie nach einem Tor über Zufall“ und „Auszeiten je Spiel“ – kein Werkzeug misst das heute (A20 Messung „–“, D nennt es nicht).
- **L13 A11/A12:** Bullys je Spiel ist die einzige Kennzahl mit Band für Spieluhr, Icing, Abseits und Torhüter-Freeze zusammen; Icing/Abseits ohne Ziel. In D erwähnen, dass das Labor Icings, Abseits und Freezes getrennt mitschreibt, damit eine Abweichung bei Bullys zuzuordnen ist.

## 3 Andere Schicht (nicht vermerkt)

| Fundstelle | Wirkung im Spiel | Ziel-Schicht | Hinweis |
|---|---|---|---|
| `TANK.*` (`playerState.ts`; Müdigkeit im Spiel, Auszeit) | Eiszeit, Wirkung der Reihen | 3 (Testkonzept Tabelle Schicht 3) | **Widerspruch:** E2.1 sagt „Tank gehört zur Engine“, Schicht 3 listet `TANK` als Stellschraube. In der Liste klären |
| `MOOD.*` außer `TAILWIND` (Spielmoral, Spielstand, Blowout, Führungsspieler) | Duelle über Moral | 3 | nur `MOOD.TAILWIND` steht (A20) |
| `config/chemistry.ts`, `config/training.ts` `FAM_*` (Eingabe des Spiels) | Chemie, Eingespieltheit | 3 bzw. 7 | A15 nennt nur die K08-Seite |
| `COMMENTARY.STATE_*` (Ticker „Trotz/Einbruch/müde“) | nur Text | 2 (B19) oder 9 | ohne Ziel |
| `xgaNominal` (Torhüter-Form nach dem Spiel, `training/condition.ts`) | Form | 3 | |
| Noten (`config/grades.ts`) → Saisonwertung Entwicklung (`training/seasonScore.ts`) und Markt-KI | Entwicklung, Markt | 7 / 5 | Noten nur in Ligen mit Manager-Verein – im reinen KI-Lauf fehlen sie |
| `INJ.GAME_BASE` u. a. (Verletzungen nach dem Spiel) | Kader | 3 | |
| Zuschauer im Spielbericht | – | 6 | |
| Spielbericht zeigt jede Strafe als „2 Min.“ (auch 5-Min.-Strafen, 2+2) | Anzeige | 9 | Schema `pens` speichert keine Dauer |
| `K08.K_G` (0,049) neben `DUELS.K_G` (0,08) | Engine liest nur `DUELS.K_G`; `K08.K_G` steckt in `goalieStatePoints` (Anzeige Torhüter-Zustand) | 8 / 3 | zwei Zahlen für dasselbe, Anzeige rechnet mit dem alten Wert |

**H1 (Hinweis, keine Bewertung):** `K08.AIM` rechnet mit festem Bezug `ATTR_REF` 140 (`play.ts`, Zielen auf die Seite). E2.25 sagt, nur der Aussetzer nutze noch einen festen Bezug. Wenn das so gewollt ist, in der Liste vermerken; sonst ein Liga-Parameter wie vor E2.24.

## 4 Querbezüge (in der Liste nicht erkennbar)

- **Schuss-Kette:** Versuche = aufs Tor + daneben + geblockt; Blocks des einen sind Geblockte des Gegners. A1, A3, A4 gemeinsam auswerten (Beispiel heute: 45,4 = 27,4 + 6,9 + 11,1 daneben).
- **Tore-Kette:** Tore = 2 × Schüsse aufs Tor × Schussquote; Fangquote ≈ 100 % − Schussquote (ohne leeres Tor). Bänder Liga 1 Schussquote 9,5–10,5 % und Fangquote 90,2–91 % überlappen nur bei 9,5–9,8 % – gemeinsam ansehen.
- **Punkte-Kette:** Vorlagen je Tor ↔ Verteidiger-Punkte ↔ Scorer-Spitze. Mehr Vorlagen (1,58 → 1,7) heben alle Punkte um ≈ 5 % (2,58 → 2,70 Punkte je Tor); der Topscorer Liga 1 liegt schon über dem Band (81). A5, A6, A7 nur zusammen stellen.
- **Überzahl-Kette:** kleine Strafen → Gelegenheiten → Quote → Anteil PP-Tore (A9, A10).
- **Eiszeit ↔ Scorer:** Eiszeit der Top-Reihe (A24) treibt Topscorer und 50+-Spieler (A7).
- **Ende des Spiels:** Verlängerung ↔ Penaltyschießen ↔ 1-Tor-Spiele (A17, A22); Torhüterwechsel ↔ 6+ Gegentore ↔ Zu-null (A8, F1).
- **Härte:** Taktik „hart“ ↔ Strafen ↔ Checks (A10, A14, B8 ohne Ziel).

## 5 Fazit

**Nicht vollständig:** Es fehlen vor allem der automatische Torhüterwechsel, Heimvorteil aus der Halle, Torhüter-Tagesform und sieben unbenannte Engine-Werte; dazu fehlen Quellen für mehrere Liga-2/3-Bänder, die Normierung der Scorer-Kennzahlen für Liga 3, ein Messweg für die „ohne Ziel“-Zeilen und die Querbezüge.
