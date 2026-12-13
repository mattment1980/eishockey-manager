# P-12 a1: Inventur der Charakterzüge (A-48)

Stand: 13.12.2026 · **Abgrenzung freigegeben** (Matthias 13.12.2026, R24): Grundeigenschaften = Reaktion/Beziehungen, Charakterzüge = Boni, Events, Sichtbares; Zugkatalog wird deutlich erweitert · Konzept `docs/ruhe-im-verein.md` (R4–R8), Bau `docs/p12-bauanleitung.md` (a1)

Erfasst: alle Stellen, an denen ein Charakterzug (`TRAIT_IDS`, 15 Spieler- und 5 Staff-Züge) oder ein versteckter Charakterwert (`hidden.professionalism`, `adaptability`, `malleability`) etwas bewirkt. rund 30 Dateien mit gut 130 Treffern in Logik, Inhalten, Texten und Oberfläche. Treffer zu „leader“ im Sinne von „Tabellenführer“ (Magazin, Leitartikel) sind nicht mitgezählt.

## Kategorien

| Kat. | Bedeutung | Künftig |
|---|---|---|
| **1 Reaktion** | wie stark ein Spieler auf etwas reagiert, wen er mag, ob er Auslöser eines Anlasses ist | aus den **Grundeigenschaften** gerechnet (stufenlos), nicht mehr am Zug |
| **2 Bonus/Malus** | feste sportliche Wirkung eines sichtbaren Zugs | bleibt **am Zug**, Wert in einer Tabelle in `config/` (Vorbild `MOOD.TRAIT_SHIFT`) |
| **3 Text/Erzeugung** | Wortwahl, Stil, Anzeige, Erzeugung | bleibt Code bzw. Inhalt; Erzeugung wird durch a3/a4 ersetzt |

**Vorgeschlagene Abgrenzung:** Die 10 **Persönlichkeitszüge** (Leader, Mentor, Teamplayer, Freigeist, Hitzkopf, Diva, Egoist, Stiller Arbeiter, Kabinenclown, Perfektionist) wirken fast nur als Reaktion → Kat. 1. Die 5 **situativen Züge** (Big Game, Nervenbündel, Kämpfer, Schönwetter, Heimstark) und die 5 **Staff-Züge** wirken als feste Boni in Engine, Training und Aufstellung → Kat. 2. Bei Anlässen bleibt der Zug dort Auslöser, wo der Text ihn beim Namen nennt („Die Diva …“); die Stärke der Reaktion kommt trotzdem aus den Grundeigenschaften.

## 1 Reaktion → Grundeigenschaften (Kat. 1)

| # | Ort | Heute | Künftig (Grundeigenschaft) | Schritt |
|---|---|---|---|---|
| 1 | `lineup/chemistry.ts` `COMPAT`, `compatibility` | feste Zugpaar-Tabelle (Egoist+Teamplayer −12 …), Leader +3, Landsleute +4 | Charaktermatrix → Basiswert der Beziehung; Landsleute wird Treiber (R7) | a5 |
| 2 | `lineup/chemistry.ts` `updateAfterGames` | Diva ×(1+Stärke) und Teamplayer ×(1−0,7) bei Bank/Eiszeit/Tribüne; Perfektionist −1 bei ±≤−2; Freigeist −1 unter Disziplinfanatiker; Kabinenclown; Spielerversteher dämpft ×0,7 | Rolle/Eiszeit gegen Erwartung nach Ego, Verträglichkeit, Ehrgeiz; Trainer über Beziehung Spieler–Trainer | a7 |
| 3 | `lineup/chemistry.ts` `teamClimate` | Gewicht Leader +0,5, Diva +0,3; Motivator +3 | Kabinenstimmung aus Beziehungsmatrix | b1 |
| 4 | `lineup/chemistry.ts` Kapitänswechsel | abgesetzter Teamplayer milder (`CAPTAIN_PICK.DEPOSED_TEAMPLAYER`) | Stoß nach Ego, Verträglichkeit | a7/b5 |
| 5 | `lineup/chemistry.ts` `chooseCaptain` | Führung + 40 × Leader (gleiche Formel doppelt in `web/…/StaffTalks.tsx`) | Führungswille + Führung; Oberfläche ruft künftig die `core`-Funktion | a4 |
| 6 | `lineup/chemistry.ts` Reihenchemie | `CHEM.TEAMPLAYER_BONUS` je Teamplayer | Beziehung als Anteil der Reihenchemie | a5 |
| 7 | Inhalte: Moral-Faktoren `traits: {…}` | `zufall.ts` (9 Stellen), `termine.ts` (3 + Tabelle `SOCIAL`), `aktionen.ts` (3), `camp.ts` (1), `media/mediaDay.ts` (1), `effects/eventHooks.ts` (2) | Faktoren nach Grundeigenschaften (Vokabular `psyche: { ego: 1.5 }`), ausgewertet in `effects/events.ts` | b3 |
| 8 | Inhalte: Auslöser und Bedingungen | `zufall.ts` 11 (Freigeist/Hitzkopf/Prof. < 70), 31 (Hitzkopf/Egoist/Diva), 63 (Kämpfer); `termine.ts` 16, 55, 77, 81 | Anlass sucht Beteiligte nach Grundeigenschaften (R13); Zug nur, wo der Text ihn nennt | b3 |
| 9 | Kapitän als Schlichter | `zufall.ts` 38 (`captainTrait: leader` 0,8/0,45), `eventHooks.ts` Besprechung (+2) | Führungswille und Beziehung des Kapitäns | b3 |
| 10 | `content/events/gespraeche.ts` + `season/exitTalks.ts` | 15 Bedingungen auf Züge, 13 auf Professionalität, `times: 'diva'` | Bedingungen und Faktoren auf Grundeigenschaften | b3 |
| 11 | `training/development.ts` Antrieb | Diva verstärkt Unlust (`DEV.DRIVE_DIVA`) | Ego/Ehrgeiz | a4 |
| 12 | `market/valuation.ts` `preferences` | Diva/Teamplayer → Rolle, Egoist → Geld, Big Game → Sport (`PREFS`) | Ego, Verträglichkeit, Ehrgeiz | a4 |

## 2 Bonus/Malus → bleibt am Zug, Tabelle in `config/` (Kat. 2)

| # | Ort | Wirkung | Wert heute |
|---|---|---|---|
| 13 | `engine/k08/play.ts` | Kämpfer, Schönwetter, Big Game, Nervenbündel, Heimstark auf Abschluss | `K08.TB_*`; Haudegen halbiert Nervenbündel (0,5 **im Code**) |
| 14 | `engine/k08/play.ts` | Egoist zieht Schüsse an sich | `K08.EGO` |
| 15 | `engine/k08/game.ts` | Hitzkopf mehr Strafen, Kämpfer, Taktikfuchs Auszeiten, Disziplinfanatiker | `K08.HOTHEAD`, `TB_KAEMPFER`, `DISZ_COACH` |
| 16 | `engine/k08/team.ts`, `rules.ts` | Taktikfuchs Taktik-Beherrschung | `K08.FOX_MASTERY` |
| 17 | `engine/k08/mood.ts` | Spielmoral: Kämpfer/Nervenbündel, Motivator, Leader zieht Reihe | `MOOD.TRAIT_SHIFT`, `MOOD.SHIFT_MOTIVATOR` |
| 18 | `engine/k08/util.ts` | Big Game +10, Leader +6, Nervenbündel −10 | **im Code** |
| 19 | `training/development.ts` | Perfektionist ×1,1, Mentor im Kader ×1,08, Ausbilder ×1,1 | `DEV.*` |
| 20 | `lineup/coaching.ts`, `familiarity.ts` | Taktikfuchs +1 Taktikplatz, schnelleres Eingewöhnen | +1 und Schwelle 50 **im Code** |
| 21 | `flow/matchday.ts` | Disziplinfanatiker senkt Strafen ×0,88 | **im Code** |
| 22 | `effects/eventHooks.ts` | Motivator +4 bei der Besprechung | **im Code** |

## 3 Text und Erzeugung (Kat. 3)

| # | Ort | Inhalt | Künftig |
|---|---|---|---|
| 23 | `data/generator.ts` | 0–2 Züge zufällig (Leader nach Führung, Hitzkopf nach Disziplin), Staff 0–1 Zug | ersetzt durch a3 (Grundeigenschaften) + a4 (Züge aus Tabelle) |
| 24 | `youth/plans.ts` | neuer Zug beim Übergang aus der Jugend (Internat → Professionalität) | wird Erlebnis → Grundeigenschaft (a6) |
| 25 | `data/csv.ts` | Spalte „Charakter“ (Züge, Stärke 75) | a3: Grundeigenschaften würfeln (Frage 5) |
| 26 | `media/magazine/index.ts`, `content/magazine/interview.ts` | Interview-Stil nach Zug (Leader, Diva, Clown, Hitzkopf, Stiller; Trainer streng/Motivator/Analytiker) | bleibt |
| 27 | `media/commentary/narrator.ts`, `catalogK08.ts` | Kommentarzeilen zu 7 Zügen | bleibt |
| 28 | `media/feed.ts`, `content/feed/format.ts` | Feed-Bedingung `subjectTrait` | bleibt |
| 29 | `lineup/chemistry.ts` `climateIssues`; `training/development.ts` Gründe | Warn- und Begründungstexte nennen Züge | bleibt als Text, Auslöser aus b1/a7 |
| 30 | `web/labels.ts` `TRAIT_LABEL`, `views/squad/Locker.tsx` | Namen und Erklärtexte der Züge | 12c (Reiter Charakterprofil) |

## 4 Versteckte Charakterwerte

- **Professionalität** (`hidden.professionalism`, 0–200): 9 Stellen im Code (`training/training.ts`, `camp.ts`, `development.ts` ×3, `media/mediaDay.ts`, `youth/combine.ts`, `youth/plans.ts`, `effects/eventCompile.ts`) und 13 in den Gesprächen (`proAbove`, `of: 'pro'`) → zieht nach `psyche.professionalism` um (a2). Die Wirkung bleibt gleich, nur der Ort ändert sich.
- **Anpassung, Formbarkeit:** werden nirgends gelesen, nur erzeugt → ziehen ohne Folgen um.

## 5 Zahlen, die im Code stehen

Beim Umbau nach `config/` (Regel „Zahlen gehören nicht in die Logik“): `COMPAT`, die Faktoren der Moral in `updateAfterGames` (2, 3, 1,5, 0,7, −1), die Gewichte in `teamClimate` (0,5, 0,3, +3), `chooseCaptain` (40), `engine/k08/util.ts` (10, 6, −10), Haudegen in `play.ts` (0,5), `flow/matchday.ts` (0,88), `eventHooks.ts` (+4, +2), `familiarity.ts` (50), `coaching.ts` (+1). Die Stellen aus Kat. 1 fallen weg, die aus Kat. 2 wandern in die Zugtabelle.

## 6 Offene Fragen an Matthias

1. Abgrenzung Kat. 1/2 wie oben (Persönlichkeit → Grundeigenschaften, situativ und Staff → feste Boni)?
2. Anlässe: Zug als Auslöser nur, wo der Text ihn nennt; Stärke der Reaktion immer aus Grundeigenschaften?
3. **Führung** (Fähigkeit `skater.leadership`) und **Disziplin** bleiben neben Führungswille und Selbstbeherrschung bestehen; hängen sie bei der Erzeugung leicht zusammen (heute: Leader nach Führung, Hitzkopf nach Disziplin)?
4. Skala der Grundeigenschaften 0–100 (wie die Zugstärke, Schwellen 60/55 aus R8); Professionalität wird dabei von 0–200 umgerechnet.
5. CSV-Import: Spalte „Charakter“ streichen oder als Wunsch behalten (Grundeigenschaften so würfeln, dass der Zug entsteht)?
6. Konzept Abschnitt 5 (Herleitung der 15 Züge) fehlt in `docs/ruhe-im-verein.md`; nötig vor a4.
