# Änderungen aus Schicht 3 – Liste zum Zurücknehmen

Stand 22.12.2026, Zweig `t14-runde`, **nicht online**. Jede Zeile ist eine eigene Änderung mit eigener Kennung und eigenem Commit.

**Stand 30.12.2026: Die Schalter sind abgebaut (A-78).** Die Laborvarianten `zurueck-S3-…` gibt es nicht mehr, eine einfache Einzelrücknahme auch nicht. Die Liste bleibt als Nachweis; wer etwas ändern will, baut es neu.

**So war es bis dahin gedacht:** Kennung nennen, zum Beispiel „Nimm S3-19 zurück“. Claude macht `git revert <Commit>`, passt den zugehörigen Test an und trägt es unten ein.

**Vorher ausprobieren (ohne Umbau):** Jede Kennung S3-01 bis S3-29 hat eine Laborvariante, die nur diese Änderung ausschaltet: `pnpm simlab zurueck-S3-19 --welten 8 --saisons 8`. Mehrere zusammen: `zurueck-S3-19+zurueck-S3-20`.

**Geprüft am 22.12.2026:** S3-01 bis S3-29 und S3-31 bis S3-36 lassen sich einzeln ohne Konflikt zurücknehmen; bei S3-30, S3-A und S3-B ist ein kleiner Handgriff nötig (Changelog, eine Exportzeile). Alle 29 Wertänderungen zusammen ergeben exakt den Stand von Lauf 4 (Fingerabdruck an allen sieben Stellen gleich).

**Nach einer Rücknahme** stimmen die Ergebnisse von Lauf 4 nicht mehr für die betroffenen Kennzahlen. Die Werte sind gemeinsam kalibriert; was einzeln herausgenommen wird, muss im nächsten Lauf nachgemessen werden.


## A  Zustand der Spieler (Form, Fitness, Moral)

| Kennung | Was sich im Spiel ändert | Wert vorher → jetzt | Hängt zusammen mit | Entscheidung | Commit |
|---|---|---|---|---|---|
| **S3-01** | **Eine Note gegen die Erwartung für Anzeige und Form; Form hält länger.** Die Note misst, ob ein Spieler besser war als erwartet; dieselbe Note bewegt seine Form. Form hält 4–6 Wochen statt 1–2. | `GRADES.REL.ON` aus → an<br>`COND.FORM_REVERT` 0.1 → 0.04<br>`COND.FORM_GRADE_K` 4.2 → 2.7 | keine | E3.18/E3.19/E3.36 | `9cdaf67` |
| **S3-02** | **Torhüter: Zustand wirkt nach unten schwächer, nach oben leicht stärker.** Ein müder oder frustrierter Torhüter ist weniger schlimm als vorher, ein starker bringt minimal mehr. | `STATE.G_FORM_SHIFT_UP` 0.076 → 0.0795<br>`STATE.G_FORM_SHIFT_DOWN` 0.076 → 0.053<br>`STATE.G_READY_SHIFT_UP` 0.05 → 0.0525<br>`STATE.G_READY_SHIFT_DOWN` 0.025 → 0.017 | keine | E3.20/E3.40 | `4dc45eb` |
| **S3-03** | **Torhüterzustand in der Anzeige mit der Schärfe der Engine.** Die angezeigte aktuelle Stärke des Torhüters passt zu dem, was er im Spiel bewirkt. Betrifft auch die Aufstellung der KI. | `K08.K_G` 0.049 → 0.1 | keine | E3.21 | `f27af57` |
| **S3-08** | **Eiszeit macht stärker müde.** Vielspieler gehen müder ins nächste Spiel (rund 84 statt 88 % Frische). | `COND.DRAIN_PER_MIN` 0.7 → 1 | keine | E3.28 | `e2b5b2c` |
| **S3-09** | **Moral kann hoch gehen (Kabine, Trainer, Druck, Heimkabine, Eiszeit).** Gute Kabine, guter Trainer, Heimkabine und viel Eiszeit heben die Moral spürbar. | `MORALE_MIDDLE.BEST_W` 0.08 → 0.16<br>`MORALE_MIDDLE.WORST_W` 0.12 → 0.24<br>`MORALE_MIDDLE.COACH_W` 0.08 → 0.12<br>`MORALE_MIDDLE.OUTSIDE_W` 0.06 → 0.08<br>`ROOMS.LOCKER_MORALE` [-3, 0, 1.5, 3] → [-3, 0, 2.5, 5]<br>`MORALE_MIDDLE.ICE_MAX` 8 → 12<br>`MORALE_MIDDLE.ICE_UP_PER_MIN` 0 → 0.6<br>`MORALE_MIDDLE.ICE_UP_MAX` 0 → 4 | keine | E3.34/E3.35 | `cec1a69` |
| **S3-10** | **Topfitness ist erreichbar.** Ein sehr gut geführter Verein erreicht Topfitness in der Saison wirklich. | `STATE.REF_FITNESS.top` 82 → 78 | keine | E3.37 | `681108c` |
| **S3-11** | **Fitness gemessen am Tempo des Spiels.** In langsameren Ligen reicht weniger Fitness für dieselbe Wirkung. | `STATE.DEMAND_ON` aus → an | keine | E3.38 | `23585c0` |
| **S3-12** | **Zustand wirkt in jeder Liga gleich viel (Punkte statt Prozent).** Form, Moral und Fitness bringen in Liga 3 genauso viele Stärkepunkte wie in Liga 1. | `STATE.ABS_REF` 0 → 120 | keine | E3.39 | `00c3020` |
| **S3-13** | **Topzustand der Feldspieler wirkt 1,5-mal so stark.** Eine Mannschaft in Topform ist deutlicher im Vorteil. Nach unten bleibt alles gleich. | `STATE.READY_UP` 0.043 → 0.0645<br>`STATE.FORM_UP` 0.02 → 0.03 | keine | E3.40 | `e190d37` |

## B  Kabine und Anlässe

| Kennung | Was sich im Spiel ändert | Wert vorher → jetzt | Hängt zusammen mit | Entscheidung | Commit |
|---|---|---|---|---|---|
| **S3-04** | **Unklare Rollen erzeugen Reibung.** Zwei fast gleich starke Spieler auf einer Position reiben sich. | `REL.ROLE_ON` aus → an | keine | E3.23 | `95e45ec` |
| **S3-05** | **Konflikte schlagen auf die Kabine durch.** Abneigung und Feindschaft wiegen in der Kabine viermal so schwer. | `CABIN.DISLIKE_W` 2 → 8<br>`CABIN.ENEMY_W` 4 → 16 | keine | E3.24 | `660331e` |
| **S3-07** | **Anlässe seltener, aber schärfer.** Etwa 40 % weniger Anlässe, dafür jeder mit mehr Wirkung. | `LAGE.RATE` { cabin: 1, lead: 0.8 } → {cabin: 0.6, lead: 0.5}<br>`LAGE.NEUTRAL` 0.5 → 0.3<br>`LAGE.STRENGTH` 1 → 1 / 0.6<br>`EVT.AI_P12.PRESS_GAP` 2 → 6 | keine | E3.26/E3.27 | `86a27fa` |
| **S3-22** | **Zufallsereignisse mit Schweregrad, zehn schwere.** Kleine, mittlere und schwere Ereignisse; schwere etwa alle drei Saisons. | `GRADES_T14.ON` aus → an | ohne sie sind S3-30, S3-31 und S3-36 ohne Wirkung | E3.49 | `0bd03d8` |
| **S3-26** | **Unruhestifter: ab zwei Feinden, KI trennt sich früher.** Zwei Feindschaften machen zum Unruhestifter; die KI trennt sich früher, aber nie von den drei Besten. | `TROUBLE.ENEMIES` 3 → 2<br>`TROUBLE.BOND_BELOW` 40 → 101<br>`TROUBLE_RELEASE.CABIN` -40 → -10<br>`TROUBLE_RELEASE.MAX_STAGE` 0 → 1<br>`TROUBLE_RELEASE.PROTECT_TOP` 0 → 3 | keine | E3.53 | `c145457` |
| **S3-27** | **Kapitän prägt die Kabine stärker, KI wählt ihn bewusst.** Ein beliebter Kapitän hilft doppelt so stark, ein zerstrittener schadet doppelt; die KI wählt ihn gezielt. | `CABIN.CAPTAIN_W` 1.5 → 3<br>`CAPTAIN_AI.ON` aus → an | keine | E3.53 | `ebfde50` |

## C  Fans, Vorstand, Führungslage

| Kennung | Was sich im Spiel ändert | Wert vorher → jetzt | Hängt zusammen mit | Entscheidung | Commit |
|---|---|---|---|---|---|
| **S3-15** | **Fans urteilen gegen die Erwartung, Lieblinge verschieben die Mitte.** Sieg als Außenseiter zählt viel, Pflichtsieg wenig. | `FANS_T14.ON` aus → an | S3-23 und ein Teil von S3-21 wirken nur mit dieser Änderung | E3.42 | `f3fe61b` |
| **S3-16** | **Vorstand bewertet im Sommer neu (halber Weg zu 60).** Zum Saisonstart rückt das Vertrauen des Vorstands den halben Weg zu 60. | `BOARD_T14.ON` aus → an | keine | E3.43 | `4ba5533` |
| **S3-17** | **Pleitenserie zählt nur reguläre Niederlagen.** Eine Niederlage nach Verlängerung beendet die Pleitenserie. | `REL.STREAK_REG_ONLY` aus → an | keine | E3.44 | `dcf5568` |
| **S3-19** | **Serien wirken beim Vorstand gegen die Erwartung, in beide Richtungen.** Pleitenserien des Favoriten kosten viel Vertrauen, die des Außenseiters wenig; Siegesserien bringen etwas. | `BOARD_STREAK.TRUST` 1 → 1.5<br>`BOARD_STREAK.EXPECT` aus → an | keine | E3.46 | `fddb07b` |
| **S3-20** | **Dämpfer in Euphorie und Krise.** In der Euphorie tut die zweite Niederlage in Folge mehr weh, in der Krise hilft der zweite Sieg mehr. | `DAMPER.MAX` 1 → 3 | keine | E3.47 | `9f2b858` |
| **S3-21** | **Normale Lage ist neutral (Finanzen, Mäzen, ein Fanliebling).** Ein gesundes Konto oder ein normal gelaunter Mäzen sorgt nicht mehr von allein für gute Laune. | `CALM.FINANCE` [20, -20, -50, -80, -100] → [0, -20, -50, -80, -100]<br>`BACKER.PATRON_TRUST_MID` 50 → 60<br>`FANS_T14.FAV_NORMAL` 0 → 1 | Fanlieblinge nur mit S3-15 | E3.48 | `6380388` |
| **S3-23** | **Fans messen den Tabellenplatz am Saisonziel.** Ab dem 10. Spiel zählt für die Fans der Platz gegen das Saisonziel, 4 Punkte je Platz, höchstens 15. | `FANS_T14.GOAL.PER` 0 → 4 | braucht S3-15 | E3.54 | `4427747` |

## D  Entscheidungen der KI-Vereine

| Kennung | Was sich im Spiel ändert | Wert vorher → jetzt | Hängt zusammen mit | Entscheidung | Commit |
|---|---|---|---|---|---|
| **S3-06** | **KI bucht ein eigenes Sommerlager.** KI-Vereine buchen im Sommer ein Trainingslager wie du. | `CAMP.AI_ON` aus → an | keine | E3.25 | `cac1495` |
| **S3-14** | **KI baut die Heimkabine zuerst.** KI-Vereine bauen zuerst die Heimkabine, dann Medizin und Kraftraum. | `AI_VENUE.ROOM_ORDER` ['medical', 'gym', 'homeLocker', 'vip', 'comfort', 'press'] → [homeLocker, medical, gym, vip, comfort, press] | wirkt schwächer ohne S3-09 | E3.41 | `df47d93` |
| **S3-18** | **KI hält ihren Gehaltsrahmen ein.** KI-Vereine überziehen ihren Gehaltsrahmen seltener; bewilligte Gehälter kosten kein Vertrauen. | `SQUAD.PRE_SHARE` [1, 1, 1] → [0.95, 0.9, 0.85]<br>`SQUAD.RELEGATION_CUT` [0, 0, 0] → [0.1, 0.2, 0.3]<br>`SQUAD.LEVEL_PAY_NEXT` aus → an<br>`SQUAD.FRAME_FOR_MIN` aus → an<br>`PLAN.APPROVED_FREE` aus → an | S3-34 (Anzeige) gehört dazu, kann aber bleiben | E3.45/E3.50 | `b41f26b` |
| **S3-24** | **Trainerwechsel der KI: Saisonziel, Sommer, Stufe 2; Vorschuss nach Können.** KI wechselt den Trainer auch bei verfehltem Ziel und im Sommer. Ein guter Neuer bringt Kredit beim Vorstand, auch bei dir. | `COACH_FIRE.MAX_STAGE` 1 → 2<br>`COACH_FIRE.GOAL.TRUST` 0 → 40<br>`COACH_FIRE.SUMMER` aus → an<br>`COACH_CHANGE.TRUST.BASE` 0 → 1/6<br>`COACH_CHANGE.TRUST.PER` 0 → 1/6<br>`COACH_CHANGE.TRUST.MAX` 0 → 0.5 | S3-32 (Text) gehört dazu | E3.53/E3.55 | `26bc9aa` |
| **S3-25** | **20 freie Cheftrainer, Suche durch den Sportdirektor.** 20 statt 4 freie Cheftrainer; bei der KI hängt die Wahl am Sportdirektor. | `STAFF_POOL.HEAD_COACHES` 4 → 20<br>`COACH_FIRE.DIRECTOR` aus → an | S3-32 (Liste) gehört dazu | E3.55 | `9adf6d7` |
| **S3-28** | **KI macht Fan-Aktionen nur mit Anlass.** Die KI macht Fan-Tage nur noch, wenn die Fans unzufrieden sind. | `EVT.AI_TERMIN_CHANCE` 0.1 → 0<br>`ST.AI_ACTIONS.DERBY_BELOW` 101 → 50 | keine | E3.54 | `d121ca8` |
| **S3-29** | **KI ehrt den Mäzen und umwirbt den Vorstand in der Krise.** In der Krise ehrt die KI ihren Mäzen und veranstaltet Benefizspiele oder Kindertage. | `EVT.AI_P12.HONOR.CALM` -101 → -30<br>`ST.AI_CRISIS.CALM` -101 → -30 | keine | E3.53 | `1b2e39d` |

## E  Feed und Bilder

| Kennung | Was sich im Spiel ändert | Hängt zusammen mit | Commit |
|---|---|---|---|
| **S3-30a** | 48 Feed-Beiträge zu den zehn schweren Ereignissen | braucht S3-22 | `f4abc62` |
| **S3-30b** | Zehn eigene Bilder für die schweren Ereignisse (Paket 55) | braucht S3-22 | `60c78b9` |
| **S3-31** | Schwere Ereignisse lösen immer mehrere Beiträge aus, nur eigene (Variante C); drei weitere Texte | baut auf S3-30a auf: erst S3-31 zurück, dann S3-30a | `2b10bd2` |

## F  Oberfläche

| Kennung | Was sich ändert | Gehört zu | Commit |
|---|---|---|---|
| **S3-32** | Staff-Markt: Cheftrainer nach Können sortiert, Vergleich mit dem Ligaschnitt, erst acht, Rest auf Klick; Hinweis auf den Kredit beim Vorstand | S3-24, S3-25 | `adaf28f` |
| **S3-33** | Fanstimmung: Texte zu Erwartung und Saisonziel; Hinweis in der Übersicht, wenn der Tabellenplatz stark zieht | S3-15, S3-23 | `75bdaf8` |
| **S3-34** | Gehaltsetat: zeigt, was der Vorstand bewilligt hat, und rechnet es nicht als Überziehung | S3-18 | `dfbafe1` |
| **S3-35** | Erklärtexte zu Note, Form, Moral, Kapitän, Trainerwechsel | S3-01, S3-04, S3-09, S3-24, S3-27 | `3648de3` |
| **S3-36** | Bildausschnitt bei schweren Ereignissen: Köpfe nicht mehr abgeschnitten | S3-30b | `17d5b2b` |
| **S3-37** | Die Fans messen am Saisonziel, das zur Kaderstärke passt, auch wenn der Manager das Ziel mit dem Vorstand verschoben hat (Regel, nicht nur Anzeige; betrifft nur den Manager) | S3-23 | `231af76` |

## G  Schon früher in Schicht 3 fest eingebaut

Diese beiden hatten nie einen Schalter und galten in allen Läufen der Schicht als Grundlage.

| Kennung | Was sich im Spiel ändert | Wert vorher → jetzt | Commit |
|---|---|---|---|
| **S3-A** | **Charakterzüge wirken im Spiel** (E3.13): Psycho, Provokateur, Opferbereit, Eiskalt, Freigeist, Diva | `K08.PSYCHO_PEN/MAJOR/DUEL` 1/1/1 → 1.8/3/1.3<br>`K08.PROVO/PROVO_HOT/PROVO_SELF` 1/1/1 → 1.4/1.5/1.2<br>`K08.OPFER/OPFER_PK` 1/1 → 1.3/1.3<br>`INJ.OPFER_PER_BLOCK` 0 → 0.08<br>`K08.EISKALT` 0 → 10<br>`K08.TB_FREI/TB_FREI_RISK` 0/0 → 8/3<br>`K08.TB_DIVA` 0 → 6<br>`MOOD.PSYCHO_INTIMIDATE` 0 → 10 | `8054377` |
| **S3-B** | **Moral erholt sich auch in Wochen ohne Pflichtspiel** (O-84); harte Vorbereitung kostet nur die halbe Moral. Vorher startete die Liga mit Moral um 28 | `MORALE.IDLE_WEEK_GAMES` neu, 2<br>`TRAIN.HARD_IDLE` neu, 0.5 | `a6e5865` |

Sonst hat sich in Schicht 3 am Spielverhalten nichts geändert (geprüft mit dem Fingerabdruck gegen den Online-Stand; dazugekommen ist nur das Buchungsfeld `lead.approved` für S3-18).

## Nicht geprüft

- **Wirkung einzelner Rücknahmen auf die Welt.** Geprüft ist, dass sie technisch gehen, nicht, wie sich die Kennzahlen dann verschieben.
- **Du als Manager mit den 20 freien Trainern.** Lauf 4 misst nur die KI, und die darf nur Trainer ihrer Klasse holen. Du kannst auch in Liga 2 einen Spitzentrainer einstellen (Beispiel Kassel: Können 16 für 324.000 € im Jahr, eigener Trainer Können 10).
- **Bedienung auf dem Handy** für die geänderten Seiten.

## Zurückgenommen

| Datum | Kennung | Grund | Commit |
|---|---|---|---|
| | | | |
