# P-12: Zugkatalog (Entwurf)

Stand: 13.12.2026 · **überarbeitet nach den Entscheidungen von Matthias (Abschnitt 8)**, Rest zur Freigabe · ersetzt den fehlenden Abschnitt 5 in `docs/ruhe-im-verein.md` · Grundlage: R4, R5, R8, R10, R24, Inventur `docs/p12-inventur-a48.md`

## Regeln für alle Züge

- **Herleitung:** Jeder Zug hat Gewichte auf die zehn Grundeigenschaften: ↑↑ = +2, ↑ = +1, ↓ = −1, ↓↓ = −2, leer = 0. Skala 0–200, **100 = Durchschnitt**, darunter geringe, darüber große Ausprägung (Matthias 13.12.2026). Daraus ergibt sich ein Wert: Summe aus Gewicht × (Grundeigenschaft − 100). Der Zug **entsteht ab der Schwelle S** und **verschwindet erst unter S − 5** (Puffer, R8). S wird je Zug per Skript auf erzeugten Welten so geeicht, dass die Zielhäufigkeit stimmt (R10, ohne Spielsimulation).
- **Ausschlüsse ergeben sich von selbst:** Wer Teamplayer ist (Verträglichkeit ↑↑, Ego ↓↓), kann rechnerisch kaum zugleich Egoist sein. Zusätzlich gilt eine kleine Liste fester Ausschlüsse (Abschnitt 6) für den Fall, dass zwei Züge knapp beide passen.
- **Wirkung (R24):** Ein Zug trägt **feste Boni/Mali** (Tabelle in `config/traits.ts`, Zug → Wert), **löst Events aus** und ist **sichtbar** (Scouting, Charakterprofil). Wie stark jemand auf Bank, Kritik oder Lob reagiert und wen er mag, regeln **nicht** die Züge, sondern die Grundeigenschaften.
- **Kein Zug ohne Wirkung:** Jeder Zug hat mindestens einen festen Bonus/Malus oder ein eigenes Event.
- Alle Zahlen sind Startwerte für die Kalibrierung (T-07).

⁰ = neue Engine-Wirkung, angelegt mit **Startwert 0** bis zur Kalibrierung (Matthias 13.12.2026), damit T-12 eine unveränderte Engine prüft.

Kürzel: **Pro** Professionalität · **Anp** Anpassung · **Ges** Geselligkeit · **Ver** Verträglichkeit · **Ner** Nervenstärke · **Ehr** Ehrgeiz · **Ego** Ego · **Füh** Führungswille · **Sel** Selbstbeherrschung · **For** Formbarkeit. (b) = besteht heute, **neu** = neuer Zug.

## 1 Persönlichkeit und Kabine (15)

| Zug | Herleitung | Ziel | Fester Bonus/Malus | Events |
|---|---|---|---|---|
| Leader (b) | Füh ↑↑, Ner ↑, Ver ↑ | 5 % | zieht seine Reihe in der Spielmoral (`MOOD.SHIFT_LEADER`); Vorrang bei der Kapitänswahl | schlichtet Streit, Wortführer im Mannschaftsrat (Playoff-Prämie R14) |
| Mentor (b) | Ver ↑, Pro ↑, Ges ↑ · ab 27 J. | 4 % | Entwicklung junger Spieler im Kader × 1,08 (`DEV.MENTOR`); Treiber „Mentor ↔ Junger“ (R7) | Patenschaft für Talente |
| Teamplayer (b) | Ver ↑↑, Ego ↓↓ | 5 % | Reihenchemie + (`CHEM.TEAMPLAYER_BONUS`) | trägt Entscheidungen mit (Kapitänswechsel, Rollentausch) |
| Egoist (b) | Ego ↑↑, Ver ↓ | 4 % | zieht Schüsse an sich (`K08.EGO`), weniger Pässe in der Szene | Streit um Eiszeit und Powerplay |
| Diva (b) | Ego ↑↑, Ges ↑, Ner ↓ | 4 % | **a4b (Matthias 13.12.2026):** Starallüren: erwartet beim Vertrag ~10 % mehr Gehalt (`MARKET_TRAITS.diva.PAY`, wirkt); Rampenlicht: zu Hause vor überdurchschnittlicher Kulisse Duell-Bonus (`K08.TB_DIVA`, Ziel 6) ⁰. Wie stark sie leidet, regeln die Grundeigenschaften (a7) | öffentliche Kritik an Trainer oder Rolle, Diva-Interviews |
| Hitzkopf (b) | Sel ↓↓, Ner ↓ | 3 % | mehr Strafen (`K08.HOTHEAD`) | Ausraster, Schlägerei, Sperre |
| Kabinenclown (b) | Ges ↑↑, Pro ↓ | 2 % | negative Stöße im Kader klingen schneller ab | Streiche (gut oder daneben) |
| Freigeist (b) | Anp ↑↑, Pro ↓, Sel ↓ | 3 % | **a4b (Matthias 13.12.2026):** kreative Szenen (Kreisen, Querpass, Slotpass) + `K08.TB_FREI` (Ziel 8), in den übrigen Szenen − `TB_FREI_RISK` (Ziel 3; mehr Scheibenverluste) ⁰ | eckt bei strengen Trainern an |
| Stiller Arbeiter (b) | Pro ↑, Ges ↓, Ego ↓ | 3 % | **a4b (Matthias 13.12.2026):** Form schwankt nach Spielen weniger (× 0,6) – wirkt | selten Thema, „Arbeiter des Monats“ |
| Perfektionist (b) | Pro ↑↑, Ehr ↑, Sel ↑ | 3 % | Entwicklung × 1,1 (`DEV.PERFEKTIONIST`) | Sonderschichten, hadert nach Fehlern |
| Intrigant **neu** | Ego ↑, Ver ↓↓, Ges ↑, Füh ↑ | 2 % | **a4b (Matthias 13.12.2026):** „Gift in der Kabine“: a5 belastet laufend die Beziehungen anderer, besonders zum Trainer; 12b stößt stille Anlässe an (Grüppchen, Gerüchte). Jetzt noch keine feste Wirkung | Grüppchenbildung, Stimmung gegen Trainer (stiller Anlass) |
| Seele der Mannschaft **neu** | Ges ↑↑, Ver ↑ | 2 % | **a4b (Matthias 13.12.2026):** jetzt: im Kader wachsen neue Paare (Chemie unter 60) × 1,3; a5: stärkt Beziehungen um sich herum; 12b: organisiert Teamabende, Geburtstage | organisiert Teamabende, Geburtstage |
| Lautsprecher **neu** | Füh ↑, Ges ↑, Sel ↓ | 2 % | **a4b (Matthias 13.12.2026):** jetzt: Mannschaftsbesprechung wirkt × 1,3 in beide Richtungen; 12b: Ansagen in der Presse (rütteln auf oder reißen Gräben) | Ansagen in der Presse (rüttelt auf oder reißt Gräben) |
| Einzelgänger **neu** | Ges ↓↓, Ver ↓ | 2 % | **a4b (Matthias 13.12.2026):** jetzt: Chemie seiner Paare × 0,7; a7/12b: Kabinenstreit und schlechte Stimmung berühren ihn kaum (robust) | fehlt bei Teamterminen |
| Psycho **neu** ⁰ | Ehr ↑↑, Ner ↓↓, Sel ↓↓, Ver ↓↓ | 1 % | **a4b (Matthias 13.12.2026):** schüchtert ein, solange er auf dem Eis steht: Spielmoral jedes gegnerischen Feldspielers − `MOOD.PSYCHO_INTIMIDATE` × (200 − Nervenstärke)/100 (Ziel 10: nervenstark kaum, Nervenbündel doppelt); **Psycho gegen Psycho**: keiner eingeschüchtert, dafür beide mehr Strafen (`K08.PSYCHO_DUEL`, Ziel 1,3). Strafen × `K08.PSYCHO_PEN` (Ziel 1,8), große Strafen × `K08.PSYCHO_MAJOR` (Ziel 3: Bandencheck öfter 5 Min., Kopf-Check häufiger). Sperre durch den Verband später (I-51). Startwerte neutral bis zur Kalibrierung | ständig Skandale außerhalb des Spiels (Kabine, Presse, Nachtleben, Ärger mit Verband) – mit 12b |

## 2 Druck und Situation (8)

| Zug | Herleitung | Ziel | Fester Bonus/Malus | Events |
|---|---|---|---|---|
| Big Game (b) | Ner ↑↑, Ehr ↑ | 4 % | Duelle in engen Schlussphasen und Playoffs + (`K08.TB_BIG`) | Playoff-Held |
| Nervenbündel (b) | Ner ↓↓ | 4 % | Duelle in engen Schlussphasen − (`K08.TB_NERV`); Spielmoral später positiv (`MOOD.TRAIT_SHIFT`) | Lampenfieber vor großen Spielen |
| Kämpfer (b) | Ehr ↑, Ner ↑, Sel ↑ | 3 % | Duelle an Bande und Torraum + (`K08.TB_KAEMPFER`); „Jetzt erst recht“ früher (`MOOD.TRAIT_SHIFT`) | nimmt Herausforderungen an |
| Schönwetter (b) | Ner ↓, Ehr ↓ | 2 % | Duelle bei Rückstand − (`K08.TB_SCHOEN`) | – |
| Heimstark (b) | Anp ↓, Ges ↑ | 2 % | Duelle zu Hause + (`K08.TB_HEIM`) | – |
| Eiskalt **neu** ⁰ | Ner ↑↑, Sel ↑ | 2 % | **a4b (Matthias 13.12.2026):** Abschluss in den letzten 2 Minuten der regulären Spielzeit bei höchstens einem Tor Abstand + `K08.EISKALT` Wertpunkte (Ziel 10); nicht im Penaltyschießen | Matchwinner im Shootout |
| Provokateur **neu** ⁰ | Sel ↑, Ego ↑, Ver ↓ | 2 % | **a4b (Matthias 13.12.2026, „mit Risiko“):** Gegner im Duell gegen ihn öfter bestraft (`K08.PROVO`, Ziel 1,4), Hitzköpfe und Psychos zusätzlich (`PROVO_HOT`, Ziel 1,5); er selbst öfter bestraft (`PROVO_SELF`, Ziel 1,2) | Rivalität, Derby-Zoff |
| Opferbereit **neu** ⁰ | Ver ↑, Ehr ↑, Ego ↓ | 2 % | **a4b (Matthias 13.12.2026):** blockt öfter und wird öfter Blocker – in jeder Spielsituation (`K08.OPFER`, Ziel 1,3), in Unterzahl zusätzlich (`OPFER_PK`, Ziel 1,3); dafür Verletzungsrisiko im Spiel × (1 + `INJ.OPFER_PER_BLOCK` × Blocks), Ziel 0,08 | – |

## 3 Arbeit und Entwicklung (7)

| Zug | Herleitung | Ziel | Fester Bonus/Malus | Events |
|---|---|---|---|---|
| Trainingsweltmeister **neu** ⁰ | Pro ↑, Ner ↓ | 2 % | **a4b (Matthias 13.12.2026):** verträgt harte Wochen besser (Belastung × `TRAIN_TRAITS` 0,85), Trainingsanteil der Entwicklung × 1,05, Form schwankt nach Spielen stärker (× 1,5) – wirkt mit Startwerten | glänzt im Training, enttäuscht am Spieltag |
| Schlendrian **neu** | Pro ↓↓, Ehr ↓ | 3 % | **a4b (Matthias 13.12.2026):** Entwicklung × 0,9, körperlicher Abbau 2 Jahre früher – wirkt mit Startwerten | zu spät zum Training |
| Spätzünder **neu** | For ↑, Ehr ↑ · entsteht bis 23 J. | 2 % | **a4b (Matthias 13.12.2026):** Technik und Mental wachsen 2 Jahre länger; ab 22 Sprungchance × 2,5 („Spätzünder – der Knoten ist geplatzt“ im Entwicklungsbericht) – wirkt mit Startwerten | „Der Knoten ist geplatzt“ |
| Musterschüler **neu** | Anp ↑, For ↑, Pro ↑ | 2 % | **a4b (Matthias 13.12.2026):** Taktik-Lerntempo des Vereins + 0,003 je Musterschüler im Kader, Chemie seiner Paare wächst × 1,3 – wirkt mit Startwerten | – |
| Athlet **neu** | Pro ↑↑, Sel ↑ | 3 % | **a4b (Matthias 13.12.2026):** Fitness erholt sich × 1,15, körperlicher Abbau 2 Jahre später (31 statt 29) – wirkt sofort | – |
| Partylöwe **neu** | Ges ↑↑, Sel ↓, Pro ↓ | 3 % | **a4b (Matthias 13.12.2026):** am 2. spielfreien Tag in Folge einmal Fitness −3, eigene Moral +2 – wirkt sofort | Feiern nach dem Spiel, Ärger mit dem Trainer (heute Freigeist/Hitzkopf in `zufall.ts`) |
| Karrierist **neu** | Ehr ↑↑, Ego ↑ | 3 % | **a4b (Matthias 13.12.2026):** Sommer-Antrieb × 1,05; Angebot eines größeren Vereins + 0,25 je Liga höher und + 0,15 × sportlichen Vorsprung, Treue zum eigenen Verein halbiert – wirkt mit Startwerten | Wechselwunsch bei Angebot eines größeren Vereins |

## 4 Karriere und Verein (6)

| Zug | Herleitung | Ziel | Fester Bonus/Malus | Events |
|---|---|---|---|---|
| Vereinsmensch **neu** | Ver ↑, Ges ↑, Ego ↓, Anp ↓ | 3 % | **a4b (Matthias 13.12.2026):** verlängert beim eigenen Verein ~10 % günstiger, Treue × 2; Fanliebling-Chance folgt mit a8 – wirkt mit Startwerten | will bleiben, auch im Abstiegskampf |
| Söldner **neu** | Ego ↑, Ver ↓, Ehr ↑ | 3 % | **a4b (Matthias 13.12.2026):** keine Treue, Geld zählt × 1,3, Rolle × 0,3, Verein/Sport × 0,5 – wirkt mit Startwerten | Berater pokert |
| Heimweh **neu** | Anp ↓↓ | 3 % | **a4b (Matthias 13.12.2026):** nur als Import: im ersten Jahr im Land Ruhewert der Moral −10; Angebote deutscher Vereine −0,2, will nur 1 Jahr – wirkt mit Startwerten (Moral geht mit a7 in die persönliche Mitte über) | will nach Hause |
| Weltenbummler **neu** | Anp ↑↑ | 2 % | **a4b (Matthias 13.12.2026):** nur als Import: kein Tief, Angebote +0,15, Treue halbiert – wirkt mit Startwerten | – |
| Familienmensch **neu** | Ver ↑, Ges ↑, Ego ↓ · ab 26 J. | 3 % | **a4b (Matthias 13.12.2026):** hat immer Familie (Zufallswurf für alle anderen bleibt), Sicherheit +0,3, will 1 Jahr länger – wirkt mit Startwerten | Geburt, Umzug der Familie |
| Medienliebling **neu** | Ges ↑↑, Ner ↑, Ego ↑ | 2 % | **a4b (Matthias 13.12.2026):** „mit Kehrseite“: je Medienliebling im Kader Fanstimmung +0,3 je Spiel, Fanshop +4 %, Pressetermine und Trikotverkauf × 1,25 – wirkt mit Startwerten; Kehrseite (lange Tribüne → Presse, Unruhe) kommt mit 12b | gute Interviews, TV-Auftritte |

## 5 Staff (10)

| Zug | Herleitung | Ziel | Fester Bonus/Malus | Events |
|---|---|---|---|---|
| Disziplinfanatiker (b) | Sel ↑↑, Pro ↑, Ver ↓ · nur Trainer, Co-Trainer | 10 % | **a4b (Matthias 13.12.2026):** weniger Strafen als Cheftrainer (`K08.DISZ_COACH`); als Co-Trainer halb so stark (`K08.DISZ_ASSIST`, Ziel 0,5) ⁰. Der ungenutzte Faktor im Spieltag (× 0,88) ist entfernt | Strafenkatalog |
| Spielerversteher (b) | Ver ↑↑, Ges ↑ | 10 % | Treiber Spieler ↔ Trainer + (R7) | Einzelgespräche gelingen öfter |
| Motivator (b) | Füh ↑, Ges ↑, Ner ↑ | 10 % | Spielmoral (`MOOD.SHIFT_MOTIVATOR`), Mannschaftsbesprechung + | Kabinenansprache |
| Förderer (heute Ausbilder) | Ver ↑, Sel ↑, Ego ↓ · nur Trainer, Co-, Entwicklungs-, Jugendtrainer | 10 % | Geduld mit Jungen: Entwicklung bis 23 Jahre × 1,1 (`DEV.AUSBILDER`); Treiber „Trainer ↔ junger Spieler“ + | gibt Talenten Eiszeit-Empfehlungen |
| Tüftler (heute Taktikfuchs) | Anp ↑↑, Pro ↑, Ehr ↑ · nur Trainer, Co-Trainer | 10 % | probiert und analysiert: Eingespieltheit + (`K08.FOX_MASTERY`), +1 Taktikplatz, Auszeit klüger | stellt nach Niederlagen um (Gespräch mit dem Manager) |
| Schleifer **neu** | Sel ↑, Füh ↑, Ver ↓ · nur Trainer, Co-, Athletiktrainer | 8 % | **a4b (Matthias 13.12.2026):** Training bringt × 1,1 Entwicklung, kostet × 1,15 Fitness; in Wochen mit ≥ 2 harten Einheiten Moral − 1,5 × (100 − Professionalität)/100 – wirkt | Straftraining |
| Pressefuchs **neu** | Ges ↑, Sel ↑, Ner ↑ · nur Cheftrainer | 8 % | **a4b (Matthias 13.12.2026):** jetzt: negative Fan-Folgen von Presseterminen halbiert; 12b: Pressearbeit beruhigt das Lagebild | – |
| Feuerwehrmann **neu** | Ner ↑↑, Füh ↑ | 6 % | **a4b (Matthias 13.12.2026):** jetzt: in der Krise (3+ Niederlagen oder Moral < 45) Mannschaftsbesprechung (Termin) + 0,2 Erfolgschance; a8: sieht die Kabine nach Amtsantritt schneller; 12b: dämpft Krisen-Anlässe | „Neuer Besen“ |
| Alter Haudegen **neu** | Ner ↑, Sel ↑ · ab 50 J., nur Trainer | 6 % | halbiert den Malus von Nervenbündeln (heute schon in `engine/k08/play.ts` abgefragt, aber nie vergeben) | – |
| Menschenkenner **neu** | Ver ↑, Anp ↑ · nur Trainer, Co-Trainer, Psychologe | 8 % | **a4b (Matthias 13.12.2026):** jetzt: gute Ausgänge der Exit-Gespräche + 0,1 (Faktor „kenner“ in den Inhalten); a8: Charakter und Beziehungen doppelt so schnell sichtbar, Gutachten zu fremden Spielern | – |

**Bestehende Wirkungen (a4b Schritt 5a):** Werte bleiben unverändert und stehen jetzt alle in `config/` (`K08.TB_*`, `K08.EGO`, `K08.HOTHEAD`, `K08.CLUTCH_*`, `K08.HAUDEGEN`, `MOOD.TRAIT_SHIFT`, `DEV.*`, `CHEM.TEAMPLAYER_BONUS`, `EVENT_TRAITS.leader/motivator`, `TRAIN_TRAITS.taktikfuchs`). Die Reaktionen in der Moral nach dem Spiel (Diva, Teamplayer, Perfektionist, Kabinenclown, Spielerversteher) bleiben bis a7 und werden dort durch Grundeigenschaften ersetzt. **Regel:** Neue Wirkungen von Zügen, die es schon vor P-12 gab, wirken nur mit eingeschaltetem P-12 (sonst änderte sich das Spiel mit Schalter aus).

## 6 Feste Ausschlüsse

Psycho ⟂ Hitzkopf (der Psycho schließt den Hitzkopf ein) · Teamplayer ⟂ Egoist · Big Game ⟂ Nervenbündel · Kämpfer ⟂ Schönwetter · Vereinsmensch ⟂ Söldner · Heimweh ⟂ Weltenbummler · Athlet ⟂ Partylöwe · Perfektionist ⟂ Schlendrian · Seele der Mannschaft ⟂ Einzelgänger. Passen beide, bleibt der mit dem höheren Wert über der Schwelle.

## 7 Umfang

36 Spieler-Züge (heute 15) und 10 Staff-Züge (heute 5). Die Zielhäufigkeiten ergeben im Schnitt **etwa 1 Zug je Spieler** (Summe der Ziele = 100 %, Vorgabe Matthias: höchstens 1); gut ein Drittel der Spieler hat keinen Zug, wenige haben zwei oder mehr. Seltene Züge (2 %) kommen je Kader von 25 Spielern etwa einmal in zwei Vereinen vor – das macht sie auffällig. Beim Staff im Schnitt unter 1 Zug je Person.

## 8 Entscheidungen Matthias (13.12.2026) und Umsetzung

| # | Frage | Entscheidung | Umsetzung |
|---|---|---|---|
| 1 | Züge je Spieler | höchstens 1 im Schnitt | Ziele oben halbiert (Summe ≈ 100 %) |
| 2 | Bedingungen außerhalb der Grundeigenschaften | „überleg dir, was Sinn macht“ | Regeln unten (Abschnitt 8a) |
| 3 | Fachzüge beim Staff | anders formulieren | Taktikfuchs → **Tüftler** (neugierig, analytisch), Ausbilder → **Förderer** (geduldig, uneitel); Wirkung bleibt |
| 4 | Neue Engine-Wirkungen | bauen, Startwert 0 bis zur Kalibrierung | markiert mit ⁰ |
| 5 | Athlet, Partylöwe | Fitnesswirkung jetzt | in 12a angelegt, P-25 übernimmt sie |
| 6 | Weitere Züge | erst einmal nicht, aber erweiterbar; nachgereicht: **Psycho** (Matthias 13.12.2026) | Abschnitt 8b |

### 8a Bedingungen außerhalb der Grundeigenschaften

Grundsatz: Ein Zug **entsteht** aus den Grundeigenschaften. Weitere Bedingungen gibt es nur, wo der Zug sonst unsinnig wäre, und nur in drei Arten – als Spalten der Zugtabelle, ohne eigene Logik:

- **Mindest- oder Höchstalter fürs Entstehen** (Lebenserfahrung bzw. Lebensphase): Mentor ab 27, Familienmensch ab 26, Alter Haudegen ab 50; Spätzünder entsteht nur bis 23 (ein Spätzünder mit 30 ist keiner mehr – die Wirkung bleibt aber, wenn er den Zug hat). Ein Zug, der einmal da ist, verschwindet nicht wegen des Alters, nur über die Grundeigenschaften (Puffer R8).
- **Rolle beim Staff:** Staff-Züge nur in Rollen, in denen sie wirken können (Tabelle Abschnitt 5). Spieler-Züge nur für Spieler, Staff-Züge nur für Staff.
- **Lage für die Wirkung** (nicht fürs Entstehen): Heimweh und Weltenbummler wirken nur, solange der Spieler Import ist (`homeNation(world, clubId)`); Heimstark nur zu Hause; Big Game/Nervenbündel nur in engen Schlussphasen und Playoffs. Der Zug ist trotzdem sichtbar.

Nicht als Bedingung: Position, Spielstärke, Herkunft fürs Entstehen. So bleiben Charakter und Können getrennt.

### 8b Erweiterbarkeit

- **Ein neuer Zug = Einträge an festen Orten, kein Code in der Logik:** Kennung in `TRAIT_IDS` (`packages/schema`), Herleitung in `config/traits.ts` (Gewichte, Zielhäufigkeit, Bedingungen, Ausschlüsse), Name und Erklärtext in `web/labels.ts`; jede Wirkung in der `config/`-Datei ihres Bereichs (Bereinigung 13.12.2026, Matthias: ein Ort je Thema): Engine `K08`/`MOOD`, Training `TRAIN_TRAITS`, Entwicklung `DEV_TRAITS`, Form/Fitness `COND_TRAITS`, Reihenchemie `CHEM_TRAITS` (Moral `MORALE_MIDDLE`), Markt `MARKET_TRAITS`, Besprechung/Gespräche/Presse/Fanstimmung `EVENT_TRAITS`, Fanshop `STADIUM_TRAITS`. Bestehende Bonus-Arten nimmt jeder Zug über diese Objekte an.
- **Neue Bonus-Art:** ein benannter Haken an genau einer Stelle (z. B. „Shootout“ in der Engine), der die Tabelle fragt; danach kann jeder Zug ihn nutzen.
- **Events** fragen Züge über das vorhandene Vokabular (`trait`, `subjectTrait`, `traitList`); ein neuer Zug ist dort sofort nutzbar.
- Eichung der Schwellen per Skript; ein neuer Zug wird mitgeeicht, ohne die anderen zu verschieben.
- Kurzanleitung „Neuer Zug“ kommt beim Bau in `docs/events-anleitung.md` bzw. ein eigenes Kapitel in `docs/ruhe-im-verein.md`.

## 9 Nebenbefund

`engine/k08/play.ts` fragt den Trainerzug `alterHaudegen` ab, der nicht in `TRAIT_IDS` steht und nie vergeben wird; die Halbierung des Nervenbündel-Malus greift also nie. Der Katalog führt den Zug ein (Abschnitt 5) und behebt das damit.
