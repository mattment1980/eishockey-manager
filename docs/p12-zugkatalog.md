# P-12: Zugkatalog (Entwurf)

Stand: 13.12.2026 · **Entwurf, wartet auf Freigabe durch Matthias** · ersetzt den fehlenden Abschnitt 5 in `docs/ruhe-im-verein.md` · Grundlage: R4, R5, R8, R10, R24, Inventur `docs/p12-inventur-a48.md`

## Regeln für alle Züge

- **Herleitung:** Jeder Zug hat Gewichte auf die zehn Grundeigenschaften: ↑↑ = +2, ↑ = +1, ↓ = −1, ↓↓ = −2, leer = 0. Daraus ergibt sich ein Wert: Summe aus Gewicht × (Grundeigenschaft − 50). Der Zug **entsteht ab der Schwelle S** und **verschwindet erst unter S − 5** (Puffer, R8). S wird je Zug per Skript auf erzeugten Welten so geeicht, dass die Zielhäufigkeit stimmt (R10, ohne Spielsimulation).
- **Ausschlüsse ergeben sich von selbst:** Wer Teamplayer ist (Verträglichkeit ↑↑, Ego ↓↓), kann rechnerisch kaum zugleich Egoist sein. Zusätzlich gilt eine kleine Liste fester Ausschlüsse (Abschnitt 6) für den Fall, dass zwei Züge knapp beide passen.
- **Wirkung (R24):** Ein Zug trägt **feste Boni/Mali** (Tabelle in `config/traits.ts`, Zug → Wert), **löst Events aus** und ist **sichtbar** (Scouting, Charakterprofil). Wie stark jemand auf Bank, Kritik oder Lob reagiert und wen er mag, regeln **nicht** die Züge, sondern die Grundeigenschaften.
- **Kein Zug ohne Wirkung:** Jeder Zug hat mindestens einen festen Bonus/Malus oder ein eigenes Event.
- Alle Zahlen sind Startwerte für die Kalibrierung (T-07).

Kürzel: **Pro** Professionalität · **Anp** Anpassung · **Ges** Geselligkeit · **Ver** Verträglichkeit · **Ner** Nervenstärke · **Ehr** Ehrgeiz · **Ego** Ego · **Füh** Führungswille · **Sel** Selbstbeherrschung · **For** Formbarkeit. (b) = besteht heute, **neu** = neuer Zug.

## 1 Persönlichkeit und Kabine (14)

| Zug | Herleitung | Ziel | Fester Bonus/Malus | Events |
|---|---|---|---|---|
| Leader (b) | Füh ↑↑, Ner ↑, Ver ↑ | 9 % | zieht seine Reihe in der Spielmoral (`MOOD.SHIFT_LEADER`); Vorrang bei der Kapitänswahl | schlichtet Streit, Wortführer im Mannschaftsrat (Playoff-Prämie R14) |
| Mentor (b) | Ver ↑, Pro ↑, Ges ↑; ab 27 Jahren | 7 % | Entwicklung junger Spieler im Kader × 1,08 (`DEV.MENTOR`); Treiber „Mentor ↔ Junger“ (R7) | Patenschaft für Talente |
| Teamplayer (b) | Ver ↑↑, Ego ↓↓ | 10 % | Reihenchemie + (`CHEM.TEAMPLAYER_BONUS`) | trägt Entscheidungen mit (Kapitänswechsel, Rollentausch) |
| Egoist (b) | Ego ↑↑, Ver ↓ | 7 % | zieht Schüsse an sich (`K08.EGO`), weniger Pässe in der Szene | Streit um Eiszeit und Powerplay |
| Diva (b) | Ego ↑↑, Ges ↑, Ner ↓ | 6 % | zieht Fans und Medien: kleiner Plus bei Fanstimmung und Trikotverkauf | öffentliche Kritik an Trainer oder Rolle, Diva-Interviews |
| Hitzkopf (b) | Sel ↓↓, Ner ↓ | 7 % | mehr Strafen (`K08.HOTHEAD`) | Ausraster, Schlägerei, Sperre |
| Kabinenclown (b) | Ges ↑↑, Pro ↓ | 5 % | negative Stöße im Kader klingen schneller ab | Streiche (gut oder daneben) |
| Freigeist (b) | Anp ↑↑, Pro ↓, Sel ↓ | 6 % | kreative Szenen (`kreisen`, `quer`) + | eckt bei strengen Trainern an |
| Stiller Arbeiter (b) | Pro ↑, Ges ↓, Ego ↓ | 9 % | Form schwankt weniger | selten Thema, „Arbeiter des Monats“ |
| Perfektionist (b) | Pro ↑↑, Ehr ↑, Sel ↑ | 5 % | Entwicklung × 1,1 (`DEV.PERFEKTIONIST`) | Sonderschichten, hadert nach Fehlern |
| Intrigant **neu** | Ego ↑, Ver ↓↓, Ges ↑, Füh ↑ | 3 % | belastet Beziehungen Dritter (Treiber, R7) | Grüppchenbildung, Stimmung gegen Trainer (stiller Anlass) |
| Seele der Mannschaft **neu** | Ges ↑↑, Ver ↑ | 5 % | Neuzugänge finden schneller Anschluss (Eingewöhnung) | organisiert Teamabende, Geburtstage |
| Lautsprecher **neu** | Füh ↑, Ges ↑, Sel ↓ | 4 % | – | Ansagen in der Presse (rüttelt auf oder reißt Gräben) |
| Einzelgänger **neu** | Ges ↓↓, Ver ↓ | 5 % | Eingespieltheit wächst langsamer | fehlt bei Teamterminen |

## 2 Druck und Situation (8)

| Zug | Herleitung | Ziel | Fester Bonus/Malus | Events |
|---|---|---|---|---|
| Big Game (b) | Ner ↑↑, Ehr ↑ | 7 % | Duelle in engen Schlussphasen und Playoffs + (`K08.TB_BIG`) | Playoff-Held |
| Nervenbündel (b) | Ner ↓↓ | 7 % | Duelle in engen Schlussphasen − (`K08.TB_NERV`); Spielmoral später positiv (`MOOD.TRAIT_SHIFT`) | Lampenfieber vor großen Spielen |
| Kämpfer (b) | Ehr ↑, Ner ↑, Sel ↑ | 9 % | Duelle an Bande und Torraum + (`K08.TB_KAEMPFER`); „Jetzt erst recht“ früher (`MOOD.TRAIT_SHIFT`) | nimmt Herausforderungen an |
| Schönwetter (b) | Ner ↓, Ehr ↓ | 6 % | Duelle bei Rückstand − (`K08.TB_SCHOEN`) | – |
| Heimstark (b) | Anp ↓, Ges ↑ | 7 % | Duelle zu Hause + (`K08.TB_HEIM`) | – |
| Eiskalt **neu** | Ner ↑↑, Sel ↑ | 4 % | Penalty und Shootout + | Matchwinner im Shootout |
| Provokateur **neu** | Sel ↑, Ego ↑, Ver ↓ | 3 % | holt gegnerische Strafen heraus (Engine: gegnerische Strafwahrscheinlichkeit +) | Rivalität, Derby-Zoff |
| Opferbereit **neu** | Ver ↑, Ehr ↑, Ego ↓ | 5 % | Schussblocks in Unterzahl + | – |

## 3 Arbeit und Entwicklung (7)

| Zug | Herleitung | Ziel | Fester Bonus/Malus | Events |
|---|---|---|---|---|
| Trainingsweltmeister **neu** | Pro ↑, Ner ↓ | 4 % | verträgt harte Trainingswochen besser, Form im Spiel schwankt stärker | glänzt im Training, enttäuscht am Spieltag |
| Schlendrian **neu** | Pro ↓↓, Ehr ↓ | 5 % | Entwicklung −, Abbau im Alter früher (`DEV.PRO_DECLINE_*`) | zu spät zum Training |
| Spätzünder **neu** | For ↑, Ehr ↑ | 4 % | Wachstum bei Technik/Mental hält länger an (`DEV.GROWTH_AGE` verschoben) | „Der Knoten ist geplatzt“ |
| Musterschüler **neu** | Anp ↑, For ↑, Pro ↑ | 5 % | lernt Taktik und neue Reihen schneller (Eingespieltheit) | – |
| Athlet **neu** | Pro ↑↑, Sel ↑ | 5 % | körperlicher Abbau später, Fitness erholt sich schneller (Abgleich mit P-25) | – |
| Partylöwe **neu** | Ges ↑↑, Sel ↓, Pro ↓ | 5 % | Fitness-Abzug nach freien Tagen | Feiern nach dem Spiel, Ärger mit dem Trainer (heute Freigeist/Hitzkopf in `zufall.ts`) |
| Karrierist **neu** | Ehr ↑↑, Ego ↑ | 5 % | Antrieb im Sommer + | Wechselwunsch bei Angebot eines größeren Vereins |

## 4 Karriere und Verein (6)

| Zug | Herleitung | Ziel | Fester Bonus/Malus | Events |
|---|---|---|---|---|
| Vereinsmensch **neu** | Ver ↑, Ges ↑, Ego ↓, Anp ↓ | 6 % | Gehaltsabschlag bei Verlängerung, höhere Chance auf Fanliebling (R16) | will bleiben, auch im Abstiegskampf |
| Söldner **neu** | Ego ↑, Ver ↓, Ehr ↑ | 5 % | Bindung wirkt kaum, folgt dem besten Angebot | Berater pokert |
| Heimweh **neu** | Anp ↓↓ | 5 % | fern der Heimat (Import) Moral-Stöße im ersten Jahr; Bindung an den Ausbildungsverein + | will nach Hause |
| Weltenbummler **neu** | Anp ↑↑ | 4 % | als Import schnell eingewöhnt, offen für Auslandswechsel | – |
| Familienmensch **neu** | Ver ↑, Ges ↑, Ego ↓; ab 26 Jahren | 7 % | Wunsch nach Familienleistungen (ersetzt den Zufallswurf `PREFS.FAMILY_CHANCE`) | Geburt, Umzug der Familie |
| Medienliebling **neu** | Ges ↑↑, Ner ↑, Ego ↑ | 4 % | Fans und Sponsoren bei Medienterminen + | gute Interviews, TV-Auftritte |

## 5 Staff (10)

| Zug | Herleitung | Ziel | Fester Bonus/Malus | Events |
|---|---|---|---|---|
| Disziplinfanatiker (b) | Sel ↑↑, Pro ↑, Ver ↓ | 10 % | weniger Strafen (`K08.DISZ_COACH`, `flow/matchday.ts`) | Strafenkatalog |
| Spielerversteher (b) | Ver ↑↑, Ges ↑ | 10 % | Treiber Spieler ↔ Trainer + (R7) | Einzelgespräche gelingen öfter |
| Motivator (b) | Füh ↑, Ges ↑, Ner ↑ | 10 % | Spielmoral (`MOOD.SHIFT_MOTIVATOR`), Mannschaftsbesprechung + | Kabinenansprache |
| Ausbilder (b) | Pro ↑, Ver ↑, Sel ↑ | 10 % | Entwicklung bis 23 Jahre × 1,1 (`DEV.AUSBILDER`) | – |
| Taktikfuchs (b) | Pro ↑, Anp ↑, Ehr ↑ (Frage 3) | 10 % | Eingespieltheit + (`K08.FOX_MASTERY`), +1 Taktikplatz, Auszeit klüger | – |
| Schleifer **neu** | Sel ↑, Füh ↑, Ver ↓ | 8 % | Trainingswirkung +, Fitness-Belastung + | Straftraining |
| Pressefuchs **neu** | Ges ↑, Sel ↑, Ner ↑ | 8 % | Pressearbeit wirkt stärker aufs Lagebild (R19) | – |
| Feuerwehrmann **neu** | Ner ↑↑, Füh ↑ | 6 % | sieht die Kabine nach Amtsantritt schneller (R9), dämpft Anlässe in der Krise | „Neuer Besen“ |
| Alter Haudegen **neu** | Ner ↑, Sel ↑; ab 50 Jahren | 6 % | halbiert den Malus von Nervenbündeln (heute schon in `engine/k08/play.ts` abgefragt, aber nie vergeben) | – |
| Menschenkenner **neu** | Ver ↑, Anp ↑ | 8 % | sieht Charakter und Beziehungen schneller (R9), auch als Psychologe | – |

## 6 Feste Ausschlüsse

Teamplayer ⟂ Egoist · Big Game ⟂ Nervenbündel · Kämpfer ⟂ Schönwetter · Vereinsmensch ⟂ Söldner · Heimweh ⟂ Weltenbummler · Athlet ⟂ Partylöwe · Perfektionist ⟂ Schlendrian · Seele der Mannschaft ⟂ Einzelgänger. Passen beide, bleibt der mit dem höheren Wert über der Schwelle.

## 7 Umfang

35 Spieler-Züge (heute 15) und 10 Staff-Züge (heute 5). Die Zielhäufigkeiten ergeben im Schnitt etwa **2 Züge je Spieler** (heute 0,85) und gut jeder Achte ohne Zug. Die Zahl lässt sich über die Schwellen senken, ohne den Katalog zu ändern.

## 8 Fragen an Matthias

1. **Zahl der Züge je Spieler:** im Schnitt etwa 2 (Vorschlag) oder weniger, damit jeder Zug auffällt?
2. **Bedingungen außerhalb der Grundeigenschaften:** Alter (Mentor ab 27, Familienmensch ab 26, Alter Haudegen ab 50) und Import (Heimweh wirkt nur fern der Heimat). Zulässig, oder sollen Züge rein aus den Grundeigenschaften kommen?
3. **Fachzüge beim Staff:** Taktikfuchs und Ausbilder sind eher Können als Charakter. Herleitung aus den Fachwerten des Staffs statt aus den Grundeigenschaften?
4. **Neue Engine-Wirkungen** (Eiskalt, Provokateur, Opferbereit, Freigeist, Trainingsweltmeister): Sie greifen in die Engine ein, die T-12 gerade prüft. Bauen, aber jede Wirkung mit Startwert 0 bis zur Kalibrierung, oder gleich mit Wirkung?
5. **Athlet und Partylöwe** berühren die Fitness (P-25). Wirkung jetzt anlegen oder erst in P-25?
6. Fehlt ein Zug, den du unbedingt willst, oder soll einer raus?

## 9 Nebenbefund

`engine/k08/play.ts` fragt den Trainerzug `alterHaudegen` ab, der nicht in `TRAIT_IDS` steht und nie vergeben wird; die Halbierung des Nervenbündel-Malus greift also nie. Der Katalog führt den Zug ein (Abschnitt 5); andernfalls die Abfrage entfernen.
