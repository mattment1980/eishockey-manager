# Paket B: Top-Talente aus dem normalen Jahrgang (O-156)

Stand 2.1.2027. **Weg B entschieden (Matthias, 18:42), noch nicht gebaut.** Offen: Abschnitt 7. Code gelesen auf `t14-schicht7` (8210953). Zahlen in Abschnitt 1 sind gerechnet (Ziehung je Verein, fünf Endwelten aus S7-L2), keine Simulation.

## 1. Lage

- KI-Vereine ziehen jeden Sommer einen Jahrgang 17-Jähriger (`academyYear.ts aiIntake`): 54 Vereine, zusammen 199 Talente je Jahr (Liga 1 rund 5, Liga 2 und 3 rund 3 je Verein).
- Spielt ein Manager mit, hat jeder KI-Verein zusätzlich zwei Top-Talente zwischen 15 und 19, je das beste aus sechs Ziehungen (`ensureTopTalents`). Mit 20 gehen sie in die Übernahme. Ein Platz wird im Mittel alle fünf Jahre neu besetzt, das sind 0,4 je Verein und Jahr.
- Ohne Manager entstehen sie nicht. Alle Kalibrierläufe sind ohne Manager.

| Je Jahr, ganze Welt | normaler Jahrgang | zusätzlich mit Manager | mehr |
|---|---|---|---|
| alle Talente | 199 | 21,6 | 11 % |
| Potenzial ab 4 Sternen (118) | 11,3 | 6,0 | 53 % |
| Potenzial ab 12,4 (Ausnahmetalent, 124) | 7,7 | 4,4 | 57 % |
| Potenzial ab 5 Sternen (130) | 5,3 | 3,1 | 58 % |

**Problem:** Die Zahl ist klein, die Spitze aber rund anderthalbmal so groß. Eine Welt mit Manager ist nicht die, die wir einstellen. Wie viel davon später als Stärke am Markt ankommt, ist nicht gemessen.

Zweitens verliert ein KI-Verein durch eine Abwerbung nichts: Im nächsten Sommer entsteht ein neues Top-Talent.

## 2. Optionen

| | Was | Zusätzliche Talente ab 4 Sternen | Nachteil |
|---|---|---|---|
| A | Jahrgang um die Top-Talente verkleinern (Vorschlag im Backlog) | 6,0 → rund 4,8 | ersetzt Durchschnitt durch Spitze, löst fast nichts |
| **B** | **Das beste Talent des normalen Jahrgangs kommt zwei Jahre früher ins Spiel** | **0** | abwerben nur noch mit 15 und 16 |
| C | ganze Jahrgänge ab 15 als echte Spieler | 0 | rund 400 Spieler mehr je Welt (heute 1.450), längere Läufe; Nutzen nur beim Abwerben |
| D | Auslese schwächer (bester aus zwei statt sechs) | nicht gerechnet | dreht an der Zahl, Ursache bleibt |

## 3. Empfehlung: B

1. Jeder KI-Verein zieht seinen Jahrgang, wenn die Spieler **15** sind, so wie der Verein des Managers. Zahl und Verteilung wie heute.
2. Das beste Talent wird sofort ein echter Jugendspieler. Von den übrigen merkt sich der Verein nur das Potenzial.
3. Zwei Jahre später, mit 17, kommen die übrigen dazu, und der Verein entscheidet über alle gemeinsam wie heute.
4. Damit hat jeder KI-Verein weiter zwei Top-Talente: eines mit 15, eines mit 16.
5. Wirbt der Manager eines ab, fehlt es dem Verein mit 17. Kein Ersatz.
6. Gilt immer, auch ohne Manager. Ein Weg, eine Welt.

Keine Hilfsgröße, keine neue Zahl. `POACH.TOP_PER_CLUB` und `TOP_DRAW` entfallen.

**Was sich für den Manager ändert**
- Abwerben geht mit 15 und 16, nicht mehr von 17 bis 19. Ab 17 hat die KI entschieden: Fördervertrag oder frei auf dem Markt.
- Die Liste bleibt mit zwei je Verein gleich lang. Die Talente sind im Mittel etwas schwächer (Potenzial 11,0 statt 11,5). In Liga 1 ist der Unterschied klein, in Liga 3 größer: Dort ist es das beste aus drei.

**Grenzen**
- Bessere Jugendscouts eines KI-Vereins wirken zwei Jahre später, wie beim Manager. Die Trainer wirken bei den übrigen weiter mit 17.
- Auch die Sperre „Konto im Minus / Jugendarbeit zu klein“ gilt dann beim Ziehen mit 15.
- Die frühen Talente entwickeln sich zwei Jahre wirklich, die übrigen bekommen ihre Stärke mit 17 aus der Formel. Überschlag mit 17: Potenzial 12,0 → 7,6 auf beiden Wegen; Potenzial 11,0 → 7,1 gegen 7,4. Im Test nachmessen.

## 4. Wirkungstabelle

| Wert / Regel | Stelle | Folge | Kennzahl |
|---|---|---|---|
| neues Feld am Verein: gezogene Jahrgänge (Jahr, Potenziale) | `schema` Akademie des Vereins; gesetzt beim Jahrgang, gelesen in `aiIntake` | Übrige kommen mit 17 | Test: gezogen = angekommen |
| Jahrgang mit 15 statt 17 | `academyYear.ts` | Zahl und Spitze wie heute | neue Talente je Jahr; davon ab 4 Sternen |
| `ensureTopTalents` entfällt | `academyYear.ts`, `ensureHumanYouth` | keine zusätzlichen Talente | Test: gleiche Zahl mit und ohne Manager |
| Altern | `core/youth/plans.ts ageTopTalents` | mit 17 statt 20 in die Übernahme | Alter bei Übernahme |
| Talent des Managers von der KI abgeworben | `youthPoach.ts moveYouth` | unter 17 wie oben; ab 17 im nächsten Sommer Entscheidung | Test |
| Startwelt | Anlegen der Welt | Jahrgänge 15 und 16 schon am ersten Tag gezogen | Test |
| Text „Top-Talente“ | `views/youth/Poach.tsx`, Seiten-Tour | Alter 15 und 16 | Sichtprüfung |
| übrige Leser von `player.youth` | vor dem Bau einzeln durchgehen | in KI-Läufen gibt es künftig rund 108 Jugendspieler mehr | Fingerabdruck, Dauerprüfungen |

## 5. Messen

- **Kein eigener Lauf.** Ein Test zählt neue Talente und Spitze je Jahr, einmal mit und einmal ohne Manager-Verein: Soll gleich.
- Danach läuft Paket B in den ohnehin geplanten Läufen mit (Extremstrategien, 25 Saisons).
- Erwartung: Stärke, Preise und Bestand ab 13 wie im Lauf davor, innerhalb der Messungenauigkeit. Weicht der Bestand junger Deutscher ab Stärke 10 sicher ab, erst Ursache suchen.

**Nicht geprüft:** wie viele der zusätzlichen Talente heute in einem Spiel mit Manager Profi werden; Wirkung auf laufende Spielstände (Schema ändert sich, alte Stände verfallen ohnehin).

## 6. Entscheidung

Weg B, Abwerben nur noch mit 15 und 16 (Matthias, 2.1.2027, 18:42).

## 7. Nachfrage: Löst das alles? (18:42)

**Ja** für die zusätzlichen Talente bei KI-Vereinen: Sie entstehen nicht mehr. **Nein** für die Frage, ob eine Welt mit Manager dann genau der KI-Welt entspricht. Es bleibt ein zweiter Unterschied, die eigene Akademie des Managers. Derselbe Pool liefert dort viel mehr (`poolPerYear` direkt, KI: `YOUTH.SIZE` × (0,6 + Zulauf ÷ 25)).

| je Verein und Jahr, gleiche Akademie | KI-Jahrgang | Kandidaten beim Manager | davon mit 17 noch da | Talente ab 4 Sternen KI / Manager |
|---|---|---|---|---|
| Liga 1 | 5,0 | 29,5 | 8,8 | 0,35 / 1,68 |
| Liga 2 | 3,5 | 14,3 | 8,5 | 0,19 / 0,67 |
| Liga 3 | 3,1 | 10,5 | 7,8 | 0,14 / 0,40 |

Gerechnet wie Abschnitt 1, mit perfekter Auswahl durch den Manager (Obergrenze) und 10 % Abbrechern je Jahr. Für die Welt sind das höchstens 1,3 Talente ab 4 Sternen mehr je Jahr (+12 %), statt heute zusammen rund +65 %. Für den Verein des Managers ist es das Drei- bis Fünffache eines KI-Vereins (O-157).

Auch die KI-Welt selbst kann sich durch Weg B leicht verschieben, weil das beste Talent zwei Jahre wirklich entwickelt wird statt nach Formel.

**Messen nach dem Bau:** gleiche Welten mit und ohne Manager-Verein. Umfang und Freigabe vorher mit Matthias.

### Nachtrag 19:10: voll ausgebaute Akademie, mit den Sternen der Anzeige

Die Anzeige rundet: 4 Sterne gibt es ab Potenzial 115, 5 Sterne ab 127 (`talentStars`). Die Tabellen oben rechnen mit 118 und 130 und zählen deshalb etwas zu wenig; die Verhältnisse bleiben. Pool 35 (3 Eisflächen, großes Internat), Talente je Jahrgang mit 17:

| | 4 und 4,5 Sterne | 5 Sterne | zusammen |
|---|---|---|---|
| heute, Manager (beste Auswahl, Abbrecher abgezogen), Talent-Index 15 / 18 / 20 | 1,7 / 2,2 / 2,6 | 1,1 / 1,3 / 1,5 | 2,8 / 3,6 / 4,2 |
| angeglichen an die KI, Talent-Index 15 / 18 / 20 | 0,36 / 0,47 / 0,57 | 0,23 / 0,28 / 0,32 | 0,6 / 0,75 / 0,9 |

Index 15 = KI-Verein mit vollem Ausbau, 18 bis 20 = Manager mit sehr guten Jugendscouts. In den Endwelten S7-L2 (Welt 2027) haben 11 von 14 Erstligisten voll ausgebaut.

## 8. Entscheidung zur Akademie des Managers (O-157, Matthias 2.1.2027, 19:12)

**Angleichen:** Bei gleicher Akademie bekommen KI und Manager gleich viele gute Talente. Voll ausgebaut rund 0,75 ab 4 Sternen im Jahr; Matthias probiert es beim Spielen im Test aus, danach wird die Menge noch einmal angesehen.

**Vorschlag zum Bau (noch nicht freigegeben):** Der Jahrgang des Managers besteht aus zwei Gruppen.
1. Talente: gleiche Zahl und gleiche Ziehung wie beim KI-Verein (`YOUTH.SIZE` und Zulauf).
2. Breite: der Rest des Pools füllt U17 und U20, Potenzial deutlich niedriger und ohne Ausnahmetalente. Mittel und Streuung stehen benannt in `config/youth.ts`.

Die Breite gibt es beim KI-Verein auch, sie wird dort nur nicht als Spieler geführt. Vor dem Bau festlegen: Werte der Breite; Startkader U17/U20 (`ensureHumanYouth`) nach derselben Regel; was mit freigegebenen Spielern der Breite ab 17 geschieht.
