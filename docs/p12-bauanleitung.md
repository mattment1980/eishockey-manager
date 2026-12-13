# P-12 Bauanleitung: Ruhe im Verein

Stand: 13.12.2026 (nach P-22) · für den Chat, der P-12 baut · Konzept: `docs/ruhe-im-verein.md` (maßgeblich, zuerst lesen; Entscheidungen R1–R23) · Grundsatz: `docs/entscheidungen.md` (Eintrag „Ruhe im Verein“) · Backlog: P-12 mit K-01, I-45, A-48, I-21, I-07, I-43, I-49, I-29, I-28, I-06, I-38, Zielwerte T-07

## 0 Einstieg

1. `main` holen, `docs/arbeitsstand.md` und `docs/uebergabe.md` lesen, dann `docs/ruhe-im-verein.md` vollständig.
2. P-22 ist online (13.12.2026). Eintragen (Art „Spiellogik“, Kennung P-12) und sofort nach `main`. Parallel läuft **T-12 Engine-Vollprüfung** in einem eigenen Prüf-Chat auf `main` (prüft nur, ändert keine Spiellogik); siehe „Staffelung“ in Abschnitt 1.
3. Arbeitszweig `p12-ruhe-im-verein` ab dem dann aktuellen `main`.
4. Matthias kurz sagen, womit du beginnst. Er entscheidet je Schritt; erst nach seinem OK weiter. Bei Problemen sein Schema: Situation → Complication → Solution → Recommendation.

## 1 Rahmen

- **Umfang:** nur das Konzept. Nicht dazu: I-48 Fitnesssteuerung (P-25), I-35, I-36, Kumpel-Beziehungen außer „Bester Freund“, Taktik.
- **Aufgehoben (Matthias 13.12.2026, 13:33): P-12 wartet nicht auf T-12** – a7 und `lineup/chemistry.ts` sind frei; Befunde von T-12 werden nachträglich eingearbeitet. Ursprüngliche Staffelung zur Nachvollziehbarkeit:
- ~~Staffelung mit T-12 (Matthias 13.12.2026):~~ P-12 startet parallel zur Engine-Vollprüfung, aber nur **bis vor die neue Moral**. Frei: a1–a4, a6, a8 sowie in a5 Matrix, Speicher und Dynamik der Beziehungen. **Warten auf das Zwischenurteil der Prüfung zu Moral und Charakterzügen:** a7 (neue Moral) und jede Änderung an `lineup/chemistry.ts` (Moral nach dem Spiel, `COMPAT`, Reihenchemie, `teamClimate`) – also auch der Chemie-Teil von a5 und alles aus 12b, das dort ansetzt. Befunde des Zwischenurteils vor a7 mit Matthias einarbeiten. Bis dahin nichts an Werten ändern, die die Prüfung misst (`config/k08.ts`, `config/playerState.ts`, `config/condition.ts`).
- **Ablauf (R22):** ein Zweig, drei Lieferungen 12a → 12b → 12c (12c = Oberfläche und Grafik mit A-50, Matthias 13.12.2026). **Keine eigene Messung:** beim Bauen nur Bereichstests und kurze Rauchtests. Gemessen wird erst in **einer vollen Kalibrierung nach P-25** (Zielwerte T-07, Nacheichung der Startwerte von P-22, P-25). **Deploy gemeinsam mit P-25**, nur auf Matthias' „Deploy“. Reine Doku darf nach `main`.
- **Keine Simulationsläufe ohne Rückfrage.**
- **Alle Zahlen sind Startwerte:** benannt und kommentiert in `packages/core/src/config/` (neue Datei je Bereich, z. B. `config/psyche.ts`, `config/relations.ts`, `config/calm.ts`), eingetragen in `docs/parameter.md` und im Labor-Katalog `packages/data/src/lab/catalog.ts`.
- **Keine Hilfsgrößen.** Abklingen zum Basiswert bzw. zur Mitte ist Ursache und Wirkung, kein Deckel. Wer einen Korridor oder Ausgleich braucht: nicht bauen, Matthias fragen.
- **Schalter** `P12.ON` in `config/` (Helfer zum Lesen, nach `CLAUDE.md`). Aus = heutiges Verhalten (alte Moralformel, zufällige Traits, fester Event-Takt, alte Loyalität in `offerUtility`). Abbau nach dem Deploy ist Pflicht.
- **Schema:** neue Felder über `packages/schema`, `SCHEMA_VERSION` erhöhen, keine Migration. Zufall für die neuen Werte aus einem **eigenen Rng-Strom** (abgeleiteter Startwert), damit mit Schalter aus der Fingerabdruck gleich bleibt. Geht das nicht: stoppen und Matthias fragen, bevor eine neue Basis gespeichert wird.
- **Architektur:** 20 Bereiche, Import nur nach unten, nur über `index.ts`, Architekturtest ohne Ausnahme; Selbsttest aus den Projektanweisungen (Abschnitt C) vor jeder Änderung. Siehe Abschnitt 5 (eine echte Klippe).
- **Gleiche Regeln für KI und Manager.** Die KI sieht nur, was ihr Staff weiß.
- **Oberfläche:** keine Zahlen oder Prozentwirkungen, nur Worte, Balken, Trend.

## 2 Zielbild in drei Sätzen

Jeder Spieler hat einen Charakter aus zehn Grundeigenschaften; daraus ergeben sich seine Züge und seine Beziehungen zu allen anderen im Kader. Aus den Beziehungen, dem Trainer, seiner Rolle und der Lage des Vereins entsteht seine Moral, aus den Beziehungen die Kabinenstimmung, aus Kabine und Führung die „Ruhe im Verein“. Diese Lage erzeugt Anlässe, die wieder auf Spieler und Beziehungen wirken – ein **Wirkkreis mit Kipppunkt**, der nur bei selbst gewählter schlechter Struktur kippt und den der Manager mit Gegenmitteln brechen kann.

## 3 Heutiger Stand im Code (Ausgangspunkt)

| Thema | Ort | Heute |
|---|---|---|
| Versteckte Werte | `schema/basics.ts` `HiddenAttributesSchema` | 6 Werte (0–200): Potenzial, Konstanz, Verletzungsanfälligkeit, Professionalität, Anpassung, Formbarkeit; **Anpassung und Formbarkeit werden nirgends genutzt**; Professionalität in `training/development.ts`, `training/training.ts`, `training/camp.ts`, `youth/plans.ts`, `youth/combine.ts`, `season/exitTalks.ts`, `media/mediaDay.ts`, `effects/eventCompile.ts` |
| Charakterzüge | `schema/basics.ts` `TRAIT_IDS`, `TraitSchema` | 15 Spieler-Züge + 5 Staff-Züge, an ab Stärke 50 (`hasTrait` in `lineup/chemistry.ts`) |
| Erzeugung | `data/generator.ts` (~Zeile 319–363, Staff ~391–430) | 0–2 Züge rein zufällig (35/45/20 %); Formbarkeit `180 − Alter·4 + Rauschen` |
| Wirkung der Züge | ~40 Stellen (vor a1 neu zählen, P-22 hat `engine/k08/mood.ts` dazugebracht): `lineup/chemistry.ts` (42), `data/generator.ts` (22), `content/events/*` (gespraeche 35, termine 7, zufall 7), `media/magazine` (10), `youth/plans.ts` (9), `training/development.ts` (7), `engine/k08/play.ts` und `game.ts` (je 7, `TB_*`), `media/commentary/narrator.ts` (7), `market/valuation.ts` (4), `season/exitTalks.ts`, `effects/eventFormat.ts`, `effects/eventHooks.ts` | verstreut, teils Bonus/Malus, teils Reaktion |
| Zugpaare | `lineup/chemistry.ts` `COMPAT` | feste Tabelle (Egoist + Teamplayer −12 …), auf die Reihenchemie aufgeschlagen |
| Moral (Entstehung) | `lineup/chemistry.ts` `updateAfterGames` (Zeile ~147–220), `config/chemistry.ts` `MORALE` | von P-22 unverändert: nach jedem Spiel Sieg +2 / Niederlage −2, Eiszeit gegen Rolle, Tribüne, Züge, Staff-Züge; Pendeln Richtung `60 + lockerMorale` mit Tempo nach Trainer-Motivation |
| Zustand im Spiel (P-22, online) | `base/playerState.ts` (`readiness`, `stateFactor`, `effectiveRating`, `conditionFlags`), `config/playerState.ts` (`STATE`, `TANK`, `MOOD`) | eine Quelle für Engine, Aufstellung, Anzeige, Würfeltabelle; Bezugswerte Moral `STATE.REF_MORALE` 35 / 60 / 85; Moral führt in der Bereitschaft. **P-12 ändert hier nichts**, liefert nur die Moral |
| Spielmoral (P-22) | `engine/k08/mood.ts`, `MOOD` | Reaktion im Spiel; Schwellen `MOOD.HIGH`/`LOW`; Züge über die Tabelle `MOOD.TRAIT_SHIFT` (Kämpfer +10, Nervenbündel −10) – **Vorbild für A-48**; Leader/Kapitän, Motivator |
| Form gegen Erwartung (P-22) | `training/expectation.ts` (`expectedGame`), `training/condition.ts`, `config/condition.ts` `FORM_EXP` | Leistung gegen erwartete Leistung je Spieler; laut Kommentar **eine Quelle auch für Feed und Moral (P-12)** – nutzen für R23 (Erwartungen) und Leistung beim Fanliebling, keine zweite Erwartung bauen |
| Teamklima | `lineup/chemistry.ts` `teamClimate`, `climateIssues` | gewichtete Moral (Kapitän, Leader, Diva stärker); genutzt in `flow/matchday.ts` |
| Kapitän | `matchplan.captain`, `captainOf`, `chooseCaptain` | vorhanden |
| Scouting-Sicht | `people/scouting.ts` (Stufen, `traitsVisible`) | Züge fremder Spieler nach Stufe 1–5 |
| Vertragsentscheidung | `market/valuation.ts` `offerUtility` (Zeile ~300–353), `homegrownDiscount`, `credibilityOf`, `config/market.ts` (`UTILITY.LOYALTY*`, `HOMEGROWN_DISCOUNT`) | Loyalität = Grundwert + (Moral − Bezug) − gebrochene Versprechen; Eigengewächs-Rabatt; Glaubwürdigkeit |
| Führung | `Club.boardConfidence`, `lead/trust.ts`, `lead/stress.ts` (Eskalation), `board/board.ts`, `lead/backers.ts` (Mäzen) | vorhanden |
| Fans/Sponsoren | `Club.mood.fans`, `Club.mood.sponsors` (`schema/events.ts`) | vorhanden |
| Events | `core/content/events/` (zufall 85, gespraeche 56, camp 19, baustelle 16, termine 11, aktionen 10), `effects/eventCompile.ts`, `eventFormat.ts`, `docs/events-anleitung.md` | Zufallsereignisse in festem Takt (alle 2–3 Wochen) |
| Termine | `content/events/termine.ts` | Teamabend, Besprechung, Wellness, Einzelgespräch, „Spiel der Saison“ … wirken pauschal |
| Staff | `schema/player.ts` `StaffRoleSchema`, `people/` (`hireStaff`, `releaseStaff`) | keine Rolle Psychologe |
| Medien | `media/feed.ts`, `media/magazine`, `media/mediaDay.ts` | vorhanden |

## 4 Bauschritte

Jeder Schritt endet mit grünen Bereichstests und kurzer Rückmeldung an Matthias.

### Lieferung 12a – Charakter und Beziehungen (L)

**a1 Inventur A-48 (vor dem Code).** Jede der ~40 Fundstellen der Züge einordnen: (1) **Reaktion/Sympathie/Auslöser** → wird künftig aus Grundeigenschaften gerechnet; (2) **Bonus/Malus** → bleibt am Zug, Wirkung als Tabelle in `config/`; (3) **Text/Erzeugung** → bleibt Code. Liste an Matthias, erst nach Freigabe umbauen.

**a2 Schema.** Je Spieler und Staff ein Objekt `psyche` mit den zehn Grundeigenschaften (R5): Professionalität, Anpassung, Geselligkeit, Verträglichkeit, Nervenstärke, Ehrgeiz, Ego, Führungswille, Selbstbeherrschung, Formbarkeit. Professionalität, Anpassung, Formbarkeit wandern aus `hidden` hierher; Potenzial, Konstanz, Verletzungsanfälligkeit bleiben in `hidden`. Neue Staff-Rolle `psychologist`. Weitere Felder siehe a5–a8.

**a3 Erzeugung (R10).** Unabhängig um die Mitte mit breiten Rändern (seltene extreme Profile), wenige Zusammenhänge (Ego ↔ Verträglichkeit leicht gegenläufig, Professionalität ↔ Ehrgeiz leicht gleichläufig, Reife mit dem Alter), keine Profile nach Spielertyp; Staff genauso; CSV-Import würfelt mit. Regeln in `core`, Aufruf in `data`.

**a4 Züge aus Grundeigenschaften (R4, R8).** Geteilt (Matthias 13.12.2026): **a4a** Herleitung und Eichung, **a4b** Wirkungen der Züge – Schritt für Schritt gemeinsam mit Matthias, Optionen je Zug („hier steckt viel Spielspaß“). Kombinationsregeln als Tabelle in `config/` (Entwurf: Konzept Abschnitt 5; Staff-Züge analog herleiten). Züge bleiben im Spielstand gespeichert (wegen des Puffers: entstehen ab z. B. 60, verschwinden unter 55), werden aber nur aus der Tabelle gesetzt. **Zielhäufigkeit je Zug** (z. B. Diva ≈ 8 %, Leader ≈ 10 %) in `config/`, Schwellen per Skript auf erzeugten Welten geeicht (keine Spielsimulation nötig). Bonus/Malus-Wirkungen der Züge laut a1 als Tabelle, nach dem Vorbild `MOOD.TRAIT_SHIFT` in `config/playerState.ts` (Zug → Wert, kein Code in der Logik). Die P-22-Tabellen selbst erst nach dem Zwischenurteil von T-12 anfassen.

**a5 Charakter- und Beziehungsmatrix (R6, R7).** Charaktermatrix Grundeigenschaft × Grundeigenschaft → Beitrag zur Sympathie (Ähnlichkeit verbindet, z. B. Geselligkeit; Gleiches kann kollidieren, z. B. Ego, Führungswille) in `config/`. Basiswert je Paar daraus berechnet. **Beziehungswert** je Paar im Kader (Spieler–Spieler und Spieler–Trainer/Staff), wechselseitig gleich; gespeichert **nur die Abweichung vom Basiswert** (dünn, Vorbild `world.chemistry`/`pairKey`), beim Verlassen des Kaders gelöscht. Treiber laut R7 (aufbauend, belastend, Spieler ↔ Trainer); **Abklingen** zum Basiswert etwa über eine Saison, Zusammenspiel hält frisch. Wie stark eine Beziehung jeden trifft, hängt an seinen eigenen Grundeigenschaften. `COMPAT` entfällt; die Reihenchemie nimmt künftig die Beziehung als Anteil (P12 an). Die Beziehungen in eine **eigene Datei** legen (z. B. `lineup/relations.ts`); der Teil in `lineup/chemistry.ts` (`COMPAT` ersetzen, Reihenchemie) wartet auf das Zwischenurteil von T-12.

**a6 Veränderung der Grundeigenschaften (R8).** Erlebnis → Grundeigenschaft mit Richtung als Tabelle (Mentor/Spielerversteher → Professionalität, Selbstbeherrschung; Kapitänsamt → Führungswille; große Spiele, Titel → Nervenstärke; lange Bank/Tribüne → Nervenstärke ↓; Auslandswechsel → Anpassung). Stärke × Formbarkeit (sinkt mit Alter) × Beweglichkeit je Grundeigenschaft (Ego, Ehrgeiz fast fest). Klein, dauerhaft.

**a7 Neue Moral (R11).** Moral = **persönliche Mitte** (träge) + **Stöße** (je Art schnell oder langsam abklingend). Mitte aus: Grundeigenschaften als Gewichte, Beziehungen (Ausreißer zählen mehr als der Schnitt), Beziehung zum Trainer, Rolle/Eiszeit gegen Erwartung, Führungslage × Umfeldfaktor (kommt mit 12b; bis dahin neutral). **Sieg/Niederlage wirken nicht mehr direkt**; das feste Pendeln Richtung 60 entfällt. Stöße als Liste je Spieler mit Art und Abklingtempo. Pfad mit Schalter aus = heutige Formel. **Erst nach dem Zwischenurteil von T-12** (Abschnitt 1). **Verteilung halten:** P-22 ist auf die heutige Verteilung der Moral geeicht. Die Startwerte der neuen Moral so wählen, dass Lage und Streuung der Moral über eine Saison etwa wie heute bleiben (gemessen mit einem kleinen Diagnose-Skript im Cloud-Arbeitsbereich, 1–3 Minuten, nach Rückfrage). Das ist keine Hilfsgröße, sondern die Wahl der Startwerte; es hält die Nacheichung von P-22 in der späteren Kalibrierung klein.

**a8 Bindung, Fanliebling, Bester Freund, Sichtbarkeit (R15–R17, R9).**
- **Bindung** je Spieler zum aktuellen Verein als langsamer Wert aus Heimatverbundenheit (Ausbildungsverein), Zugehörigkeit (Dauer), Beziehungen (Freunde, Trainer/Verein; gebrochene Versprechen, Ausbootung belasten); Tempo nach Grundeigenschaften.
- **Fanliebling** ab drei Saisons, Chance nach Zugehörigkeit, Leistung, Eigengewächs, Kämpfer/Leader; Bindungsbonus; Verlust bei Wechsel zum Rivalen oder öffentlichem Streit.
- **Bester Freund:** Beziehungswert > 12 Monate über Schwelle → festes, gegenseitiges Attribut (höchstens einer je Spieler), bleibt nach Wechsel.
- **Sichtbarkeit eigener Spieler:** Stufe 1–5, +1 je halbes Jahr Zugehörigkeit (Zählung ab Jugend), Psychologe beschleunigt (alles nach einem Jahr); Startstufe nach Scouting-Stand. Fremde Spieler über das vorhandene Scouting (auffällige Züge zuerst), Gutachten des Psychologen. **Beziehungsgeflecht** sichtbar je nach Beziehung des Trainers zu den Spielern, Psychologe verstärkt.

**Stand 13.12.2026: 12a gebaut** (a1–a8, Zweig `p12-ruhe-im-verein`; Doku: `p12-inventur-a48.md`, `p12-zugkatalog.md`, `p12-charaktermatrix.md`, `p12-moral-entwurf.md`; Abnahme: Schalter aus = Fingerabdruck gleich, alle Tests grün, Rauchtests Züge/Beziehungen/Moral). **Abnahme 12a:** Bereichstests grün; Architekturtest grün; Schalter aus → `pnpm check:full --umbau` mit gleichem Fingerabdruck; Rauchtest: eine Welt erzeugen, Häufigkeit der Züge, Verteilung der Grundeigenschaften und eine Saison Beziehungen/Moral grob plausibel (kurz, ohne großen Lauf).

### Lieferung 12b – Lagebild und Anlässe (L)

**b1 Kabinenstimmung (R13).** −100 … +100, **berechnet** aus der Beziehungsmatrix (tiefe Feindschaften und Integrationsfiguren stärker), kein eigener Speicherwert. Ersetzt `teamClimate`/`climateIssues` inhaltlich (Namen dürfen bleiben, wenn die Oberfläche sie nutzt).

**b2 Führungslage, Umfeld, Ruhe (R18).** Führungslage aus vorhandenen Werten (Vorstandsvertrauen, Stimmung des Mäzens, Finanzlage/Eskalationsstufe, Fanstimmung) – keine neuen Werte. **Umfeldfaktor** neu: fester Wert je Verein aus Vereinstyp plus Zufall (Weltaufbau). *Gebaut 13.12.2026:* Umfeld Tradition 1,25 · Mäzen 1,1 · junger Verein 1,0 (`promoted` ist ein Typ, keine Lage – Aufstiegseuphorie läuft über die Führungslage) · Konzern 0,85 · Ausbildung 0,8, ±0,15; Führungslage Vorstand 30 · Fans 30 · Finanzen 20 · Mäzen 20 (Finanzen bewusst zusätzlich zum Vorstand, Matthias 13.12.2026). **Ruhe = (Kabinenstimmung + Führungslage) × Umfeldfaktor.** In die persönliche Mitte (a7) geht **nur Führungslage × Umfeldfaktor** (keine doppelte Zählung der Kabine).

**b3 Anlässe – geteilt in b3a Mechanik und b3b Eventkatalog (Matthias 13.12.2026).**

**b3a Mechanik (R13, R3, R23).** Fester Takt entfällt (P12 an). Häufigkeit und Richtung (negativ/positiv) nach Kabinenstimmung; Anlässe suchen passende Beteiligte (Zoff: Paar mit schlechtester Beziehung; Ausraster: geringste Selbstbeherrschung; Hochzeitseinladung: enge Freunde). Zwei Arten: **stille Anlässe** (ohne Entscheidung; Meldung/Feed nur, was der Trainer mitbekommt) und **Events mit Handlung** (gedrosselt – nur die Fragen an den Manager, nicht die Anlässe). **Rückweg im Kreis:** die Führungslage erzeugt Anlässe (Vorstand macht Druck, Presse, Pfiffe, Schuldzuweisungen), die Spieler nach Nervenstärke treffen und Beziehungen belasten. **Symmetrisch (R23):** eine gute Führungslage erzeugt positive Anlässe (Fans feiern, Presse lobt, Vorstand spricht Vertrauen aus); Bremsen aus dem Erfolg selbst – Führungslage gegen das Saisonziel gemessen, wachsende Ansprüche bei hohem Ego (Gehalt, Eiszeit, Prämien), Selbstzufriedenheit bei wenig Ehrgeiz, Abklingen positiver Stöße. Kein Deckel. Vokabular in `effects/eventFormat.ts` + `eventCompile.ts` um Grundeigenschaften, Charakterzüge, Beziehung (auch zwischen zwei Beteiligten), Kabinenstimmung, Lagebild erweitern; vorhandene Events bleiben nutzbar. Ergebnis von b3a für b3b: Liste der Bedingungen und Folgen, die das Vokabular jetzt kennt. Ein, zwei Beispiel-Events zum Testen der Mechanik reichen (z. B. Geburtstag: alle außer dem Intimfeind / Intimfeind auch eingeladen). Prüfen mit `pnpm check:params events`.

**b3a Konzept – Entscheidungen Matthias 13.12.2026 (vor dem Bau vollständig festgelegt):**
1. **Ein Taktgeber (B).** Alle Zufallsereignisse – vorhandene und neue – in einem Topf, gezogen nach der Lage. Jedes Ereignis trägt **Quelle** (Kabine / Führung / neutral) und **Richtung** (gut / schlecht / offen); die Zuordnung der 24 vorhandenen Ereignisse geschieht in b3b. Mit P-12 aus bleibt der alte Takt (`EVT.MIN_GAP`/`MAX_GAP`), Abbau mit dem Schalter.
2. **Häufigkeit und Richtung (B):** je Quelle getrennte Raten für gute und schlechte Anlässe; Lagewert der Quelle (Kabine: Kabinenstimmung, Führung: Führungslage, jeweils × Umfeld) verschiebt sie gegenläufig, Startwert Verdopplung je 50 Punkte (Lage 0: 1 / 1 je Monat; −100: 4 schlecht / 0,25 gut; +100 umgekehrt). Kein Deckel. Neutrale Anlässe (Wirtschaft) in fester Rate. Grundraten und Verdopplung als Stellschrauben, eingestellt gegen R21 (1–2 Kipper je Liga und Saison).
3. **Still und mit Handlung (B):** Art je Ereignis im Katalog. Gedrosselt nur die Fragen an den Manager: höchstens ein Popup offen, mindestens 7 Tage Abstand (Ziel 1–3 im Monat). Was die Drossel aufhält, **passiert trotzdem**: der Co-Trainer wählt (Punkt 6), der Manager bekommt eine Meldung. Vorrang beim Fragen nach Gewicht des Anlasses (Katalogfeld). **Sichtbarkeit:** öffentliche Anlässe (Presse, Fans, Vorstand) immer; Kabinen-Anlässe nur als Meldung, wenn der Trainer davon weiß (Regel wie `seesRelation`), sonst wirken sie still. **Social Media:** öffentliche Anlässe erzeugen Posts im Feed (Krise = mehr Anlässe = mehr Posts); Kabinen-Anlässe können **durchsickern** (eher mit Lautsprecher/Intrigant oder schlechter Kabine) und werden dann öffentlich mit Fan-Reaktionen. Bildstellen für 12c (c1) notieren.
4. **Wahl der Beteiligten (B):** nur wer die Bedingung erfüllt (z. B. Zoff: Beziehung unter „Abneigung“), darunter gewichtet nach Ausprägung (tiefste Feindschaft am wahrscheinlichsten); niemand passend → Anlass findet nicht statt. Neues Vokabular: schlechtestes Paar, enge Freunde, Extrem einer Grundeigenschaft, Trainer–Spieler mit schlechter Beziehung, Integrationsfigur, isolierter Spieler (dazu die vorhandenen Filter).
5. **Folgen (B):** **flüchtig = Moral** (Stoß läuft zur Mitte zurück; Größe nach Grundeigenschaften, z. B. Kritik trifft Nervenschwache stärker, Lob Ehrgeizige), **nachhaltig = Beziehung** (neue Wirkung: zwischen den Beteiligten, Spieler–Trainer, Spieler–Kader; verschiebt Mitte und Kabinenstimmung, verblasst langsam). Neu für die Lage: Mäzen-Stimmung. Prägung des Charakters (Erlebnis für a6) bleibt offen – Vokabular erweiterbar, Bedarf je Event in b3b.
6. **Bremsen im Erfolg (B, R23):** Vorstand misst schon am Saisonziel; Abklingen über Mitte und Verblassen vorhanden; Ansprüche (hohes Ego) und Selbstzufriedenheit (wenig Ehrgeiz) als Anlässe in b3b. **Neu: Fans reagieren mit P-12 gegen die Erwartung des Spiels** (Siegchance aus der Stärke beider Teams): Pflichtsieg wenig, Überraschung viel, Niederlage als Favorit mehr. Trade-off: Fanstimmung wirkt auf Zuschauer und Einnahmen – Messung in der Kalibrierung.
7. **KI und Co-Trainer (B):** jede Antwort im Katalog hat eine **Neigung** in Grundeigenschaften (z. B. „hart durchgreifen“: Führungswille hoch, Verträglichkeit niedrig); KI-Vereine wählen nach dem Charakter des Cheftrainers, beim Manager wählt der Co-Trainer nach derselben Regel, gewichtet statt starr. Größere Eingriffe (Suspendierung, Trainerwechsel, Psychologe) in b5/b7.

8. **Ergänzungen aus b3b (13.12.2026):** Textlisten mit Zufallswahl (abwechslungsreiche Texte für alle Einträge); **ausgelöste Anlässe** neben den gezogenen (an Ereignisse wie Wechsel, Geburtstag gebunden, nicht über die Raten). Katalog: `docs/p12-eventkatalog.md`.

**Ebenen b3a:** Taktgeber und Auswahl in `flow/eventWeek.ts` (Ablauf) bzw. `effects/` (Vokabular, Übersetzer `eventFormat.ts`/`eventCompile.ts`); Lagewerte kommen als Zahlen aus `club/calm.ts` bzw. `lineup/cabin.ts` über den Event-Kontext; Fanreaktion gegen Erwartung in `updateMoods` (Stellschrauben `config/events.ts`); Stellschrauben des Taktgebers in `config/events.ts`; keine Logik in Katalogeinträgen.

**b3b Eventkatalog gemeinsam mit Matthias** (wie a4b: Schritt für Schritt, Optionen je Event, „hier steckt viel Spielspaß“). Gruppe für Gruppe: (1) Kabine und Beziehungen (Freundschaft, Feindschaft, Bester Freund, Mentor, Grüppchen), (2) je Charakterzug laut Spalte „Events“ im Zugkatalog und Vorgaben in Abschnitt 4a (Psycho, Intrigant, Lautsprecher, Seele der Mannschaft, Diva, Medienliebling …), (3) Lagebild negativ und positiv (Vorstand, Presse, Fans, Mäzen), (4) Privates (Geburtstag, Hochzeit, Familie; Privatleben I-50 nur, wenn beschlossen). Je Event: Anlass und Bedingung, still oder mit Handlung, Antworten mit Upside/Downside, Folgen (Beziehungen, Stöße, Lagebild, Geld), wen es trifft, Tonlage des Texts. Als Daten in eine eigene Inhaltsdatei (z. B. `core/content/events/kabine.ts`), keine Logik in Einträgen; neue Einträge ans Ende der Gruppe. Jede Bildstelle eines Events notieren – sie geht in die Bestandsliste von 12c (c1). Prüfen mit `pnpm check:params events`.

**b4 Playoff-Prämien (R14).** Event mit Handlung zu Playoff-Beginn: Mannschaftsrat (Kapitän/Leader) fordert Prämie je Runde nach Erwartung, Grundeigenschaften des Wortführers, Umsatzniveau der Liga; voll zahlen / Gegenangebot / ablehnen; Geld nur bei erreichter Runde (`ledger.ts`). KI nach Vereinsführung.

**b5 Gegenmittel (R19, Konzept Abschnitt 4).** Neu: Staff-Rolle **Psychologe** (Gehalt, Wirkung auf Sichtbarkeit, Frühwarnung, Veränderung); **Suspendierung** (Event mit Handlung, Tribüne, Folgen für Bindung/Moral); **Trainerwechsel** als Mittel (I-38: Abfindung, neuer Trainer sieht die Kabine anfangs kaum); **Mäzen-Events** (I-06). Umbau: Termine (Teamabend, Wellness, Besprechung …) wirken auf **Beziehungen** statt pauschal auf die Moral, in einer kaputten Kabine schwach. **Einzelgespräch** separat terminierbar, höchstens 3 je Saison (**vor dem Bau mit Matthias klären: je Spieler oder insgesamt**), Upside/Downside nach Beziehung zum Trainer und Grundeigenschaften. Kapitänswechsel bekommt Wirkung. Pressearbeit (Ton, Presseraum) wirkt aufs Lagebild. Alle Eingaben als `core`-Funktion in `flow/commandList.ts`.

**b6 Markt (R15, R17, R18).** **Wechselwunsch (Matthias 13.12.2026):** abgeleitet aus der Bindung unter einer Schwelle (kein Speicherwert), ausgelöster Anlass „Bittet um Freigabe“ (Vertrag auflösen mit reduzierter Abfindung / Überzeugen / Ablehnen), bei Verlängerung kaum zu halten; Einzelheiten `docs/p12-eventkatalog.md`. In `offerUtility`: Bindung ersetzt die heutige Loyalität (Grundwert + Moral − Versprechen) und den Eigengewächs-Rabatt (ein Ort); Bester Freund als Wechselwunsch; Unruhe gegen Strahlkraft (fremde Spieler sehen die Ruhe unscharf nach Ruf/Berater). Stellschrauben in `config/market.ts`. **Ergänzung R25 (Matthias 13.12.2026):** (1) Das Gewicht der Unruhe hängt an Grundeigenschaften und Zügen des Spielers (wenig Nervenstärke scheut sie stark; Söldner/hohes Ego kaum, wenn das Geld stimmt; Karrierist schaut auf die Strahlkraft; Vereinsmensch/Geselliger auf die Kabinenstimmung) – Gewichte in `config/market.ts`. (2) `offerUtility` liefert seine **Teile** (Geld, Rolle, Sport/Strahlkraft, Sicherheit, Klauseln, Versprechen, Ruhe, Bindung, Bester Freund …) als eigene Funktion, deren Summe der Nutzen bleibt (eine Quelle, Fingerabdruck mit Schalter aus gleich). Daraus zwei Auskünfte für das Verhandlungsfenster: **Prioritäten des Spielers** („legt viel Wert auf …“) und **Gründe zu einem abgegebenen Angebot** („Ihm gefällt X, er mag Y nicht“) – Genauigkeit nach Wissen (Scouting, Berater, Sportdirektor; eigene Spieler nach Sichtbarkeitsstufe), als `core`-Funktion, nur Worte.

**b7 KI.** Dieselben Anlässe; Entscheidungen der KI bei Events mit Handlung, Prämien und Gegenmitteln nach einfachen Regeln (Charakter des Vorstands, Korridor aus K-14); sie nutzt nur ihr Wissen (Staff).

**Abnahme 12b:** Bereichstests grün, `check:params events` grün, Schalter aus = Fingerabdruck gleich; Rauchtest einer Saison: Anlässe entstehen, Kabinen unterscheiden sich, keine Event-Flut.

### Lieferung 12c – Oberfläche und Grafik (L, mit A-50)

Oberfläche und Bilder/Symbole für das ganze Beziehungs- und Moralthema **in einem Zug** (Matthias 13.12.2026): A-50 ist hier integriert, nicht mehr ein eigener Schritt danach. Am Ende steht ein **Prompt für ChatGPT**.

**c1 Bestandsliste.** Alle neuen Stellen, die P-12 zeigt, in einer Liste: Ansichten, Anzeigen, Symbole, Bildstellen (Event-Bilder der neuen Anlässe, Charakterzüge, Grundeigenschaften, Beziehungsarten der Kabinengrafik, Lagebild, Warnsignale), dazu die Symbole für **Form, Moral, Fitness im TV-Look** statt der vorläufigen Emojis aus P-22. Je Stelle: was sie zeigt, ob Bild oder Symbol, Format. Liste an Matthias, Umfang gemeinsam festlegen. Privatleben (I-50) nur, wenn es bis dahin gebaut ist.

**c2 Gestaltung gemeinsam mit Matthias**, Ansicht für Ansicht, Optionen mit Skizze bzw. Bildschirmfoto:
- **Reiter „Charakterprofil“** im Spielerprofil (zweiter Reiter): Züge, Grundeigenschaften als Worte/Spannen nach Sichtbarkeitsstufe, Bindung, Fanliebling, Bester Freund; **Suche** nach Zügen und bekannten Grundeigenschaften.
- **Kabinengrafik (R12)** als **Stakeholder-Map**, reine Anzeige: Spieler als Knoten (Gesichter), Linien für Freundschaft/Feindschaft mit Stärke, laufend neu gruppiert – Integrationsfiguren in der Mitte, Freundesgruppen als Cluster; Trainer mit seinen Linien; nur was der Trainer weiß.
- **Anzeige „Ruhe im Verein“** mit Trendpfeil (Wort und Balken), Kabinenstimmung.
- **Verhandlungsfenster (R25):** vor dem Angebot „XY legt viel Wert auf …“, nach einem abgegebenen Angebot „Ihm gefällt X, er mag Y nicht“ (`components/Negotiation.tsx`, Neuverpflichtung und Verlängerung); Texte aus den Teilen von b6, Genauigkeit nach Wissen, keine Zahlen.
- **Warnsignale (R20):** Frühwarnung von Co-Trainer/Psychologe (Meldungsart nach `config/news.ts` – neue Art: Matthias fragen, ob ein Fenster kommt), stille Anlässe im Feed, **Zeitungsartikel und Social-Media-Posts** zur Lage.
- **Bilder und Symbole** aus c1: Bildsprache und Symbolstil (TV-Look, eckig) gleich mitentscheiden, damit Oberfläche und Grafik zusammenpassen.

**c3 Bau der Oberfläche** mit Platzhaltern an jeder Bild- und Symbolstelle (vorhandene Platzhalter-Mechanik in `components/Scene.tsx` / `web/src/images.ts`; Symbole an einer Stelle, nicht verstreut). Namen über `PlayerName`/`ClubName`, Tooltips über `data-tip`, keine Zahlen in Texten. Seiten-Tour in `web/src/tutorial/pages.ts` (Test `tutorial.test.ts`).

**c4 Prompt für ChatGPT.** Ein Prompt-Dokument `docs/p12-bilder-prompt.md` wie bei den bisherigen Bildpaketen: **Paket-Prompt** (ganzes Paket in einem Durchgang, ZIP je Paket, nicht Bild für Bild), gemeinsamer Stil (TV-Sendungslook, Türkis-Akzent `#3ee6f2`), Verbote (keine Schrift, Logos, echten Marken, Personen erkennbar nur wo gewollt), Format je Bild, Technik (WebP, Zuschnitt), `manifest.csv` im Format von `docs/bilder-manifest.csv`, Dateinamen passend zu den Platzhaltern aus c3. Symbole: als eigenes Paket (Vektor/PNG mit transparentem Hintergrund) oder als SVG im Code – mit Matthias in c2 entscheiden. Matthias erzeugt die Bilder und lädt die ZIPs hoch.

**c5 Einbau** der gelieferten Bilder über `Scene.tsx`/`images.ts` (Gesichter nur an `FACES` anhängen), Bildschirmfotos vorher/nachher. Blockiert P-25 und die Kalibrierung nicht – Bilder ändern die Rechnung nicht; Einbau spätestens vor dem gemeinsamen Deploy.

**Abnahme 12c:** Bildschirmfotos der neuen Ansichten an Matthias; Prompt-Dokument freigegeben; `pnpm check:full` vor dem Merge (mit `--save` erst nach Freigabe).

## 4a Vorgaben aus a4b für spätere Schritte (Matthias 13.12.2026)

Wirkungen der Züge, die erst mit späteren Schritten gebaut werden (Einzelheiten `docs/p12-zugkatalog.md`):

- **a5 Beziehungen:** Intrigant belastet laufend die Beziehungen anderer (besonders zum Trainer); Seele der Mannschaft stärkt die Beziehungen um sich herum; Mentor ↔ junger Spieler; Förderer ↔ junger Spieler; Spielerversteher stärkt Spieler ↔ Trainer.
- **a7 Moral:** Einzelgänger wird von Kabinenstimmung und Streit kaum berührt; Heimweh-Ruhewert (heute in der alten Formel) geht in die persönliche Mitte über; die Reaktionen in `updateAfterGames` (Diva, Teamplayer, Perfektionist, Kabinenclown, Spielerversteher) werden durch Grundeigenschaften ersetzt; Kabinenclown: negative Stöße klingen schneller ab.
- **12b Anlässe:** Psycho – ständig Skandale (Kabine, Presse, Nachtleben, Verband); Medienliebling – Kehrseite: lange auf der Tribüne → Presse, Unruhe; Intrigant – stille Anlässe (Grüppchen, Gerüchte); Lautsprecher – Presse-Ansagen; Seele – Teamabende, Geburtstage; Diva – öffentliche Kritik, Interviews. Verbandssperre nach großen Strafen: I-51.
- **Engine-Werte** (Psycho, Eiskalt, Provokateur, Opferbereit, Freigeist, Diva-Rampenlicht, Disziplinfanatiker als Co) stehen neutral; Zielwerte im Kommentar und Labor-Katalog, eingeschaltet in der Kalibrierung.

## 5 Architektur-Hinweise

- **Entschieden (Matthias 13.12.2026): Führungslage oben berechnen, als Zahl nach unten reichen (Option B).** Die Bedeutung von Vorstandsvertrauen, Mäzen-Stimmung und Eskalationsstufe kennt nur ihr eigener Bereich; das Lagebild „Ruhe im Verein“ sitzt in `club/`, der Spieltag (`flow`) gibt die Führungslage je Verein an die Moral (`lineup`) weiter. `lineup` rechnet nie selbst aus diesen Werten (ein Ort je Thema, auch für das Wissen über Bedeutungen). Matthias: im weiteren Verlauf deutlich schärfer auf die drei Ebenen achten (Pakete, Bereiche, Thema an einem Ort).
- **Die Klippe:** Die Moral wird heute in `lineup/` aktualisiert, die Führungslage braucht aber Werte aus höheren Bereichen (`lead`, `finance`, `board`, Fans). Import nach oben ist verboten. Lösung nicht improvisieren, sondern Matthias vorlegen. Naheliegend: die tägliche bzw. spielweise Aktualisierung von Moral, Beziehungen und Lagebild in einen Bereich oberhalb von `board` legen (z. B. `club/`) und die reinen Rechenregeln unten lassen; oder die Führungslage oben berechnen und als Eingabe nach unten reichen.
- Charakter, Grundeigenschaften, Erzeugungsregeln, Zugtabelle: unten (`people/`). Beziehungen und Kabinenstimmung: `lineup/` (neben der Chemie). Anlässe: `effects/` und `content/`. Bindung im Markt: `market/`. Medien: `media/`. Eingaben: `flow/`.
- Vorhandenes nutzen: `pairKey`, `updatePlayer`/`updateClub`, `clubOf`/`rosterOf`/`staffOfClub`, `myNews`, `bookExpense`, Scouting-Stufen aus `people/scouting.ts`.
- Manager-Zustand je Verein, kein neues `humanClub(world)` in `core`.

## 6 Offene Punkte für den Bau

- Einzelgespräche: höchstens 3 je Spieler und Saison oder 3 insgesamt (Matthias vor b5).
- Alle Zahlen (Schwellen, Gewichte, Matrix, Tempo, Treiber, Stöße, Häufigkeiten, Prämienhöhe, Umfeldspanne) als Startwerte; eingestellt in der vollen Kalibrierung.
- Form: in P-22 gelöst (Form gegen Erwartung, `training/expectation.ts`). Für R23 die vorhandene Erwartung nutzen; die Führungslage misst sich am Saisonziel (K-14). Braucht der Kreis über die Form mehr als eine Stellschraube: Matthias fragen.
- Zwischenurteil T-12 zu Moral und Charakterzügen: vor a7 lesen, Befunde mit Matthias einarbeiten.
- Live-Urteil im Verhandlungsfenster (12c, Matthias 13.12.2026): `components/Negotiation.tsx` zeigt heute beim Einstellen ein exakt gerechnetes Urteil (`verdict(offerUtility)`) – damit lässt sich ein Angebot durch Ausprobieren genau auf die Grenze legen. Passend zu R25 an das Wissen koppeln oder unschärfer machen (Genauigkeit nach Scouting, Berater, Sportdirektor bzw. Sichtbarkeitsstufe); Varianten in c2 mit Matthias entscheiden. Gilt für KI und Manager gleich (KI kennt nur, was ihr Staff weiß).
- Zielwerte T-07 (R21, dazu R23: Euphorie-Phasen kommen vor, halten aber selten eine ganze Saison) nach `packages/data/src/lab/analyse.ts` eintragen, gemessen wird erst in der Kalibrierung.

## 7 Abschluss

- Nach 12c (inkl. Prompt für ChatGPT; der Einbau der Bilder darf parallel zu P-25 laufen): Doku nach `CLAUDE.md` (CHANGELOG-Abschnitt, `docs/parameter.md`, Fachdokument `docs/ruhe-im-verein.md` mit Stand „gebaut“, Backlog), Zweig bleibt offen, **kein Deploy**.
- Arbeitsstand austragen; Übergabe an P-25 (Bau auf demselben Stand), danach volle Kalibrierung P-12 + P-25 nach einem Testprotokoll (Vorbild `docs/p22-testprotokoll.md`), dann gemeinsamer Deploy auf „Deploy“.
