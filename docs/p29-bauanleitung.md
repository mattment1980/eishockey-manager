# P-29 Wertelogik der Engine – Bauanleitung

Stand 17.12.2026. Wunsch Matthias (17.12.2026, nach Nacht 1 der Runde T-14): Die Engine soll **deutlich nachvollziehbarere Ergebnisse** liefern. Wie stark ein Spielwert wirkt, soll sich aus einer Tabelle ausrechnen lassen und nicht erst aus Millionen simulierter Spiele.

## Ausgangslage

- **Messung Nacht 1** (`docs/t14-daten/L2-L3/ist-gegen-soll.md`, Rohdaten daneben): Ist und Soll liegen weit auseinander.
  - Die Wirkung bündelt sich auf wenige Sturm-Werte: Einsatz, Schussgenauigkeit, Puckführung, Beweglichkeit, Laufen.
  - Passen, Spielintelligenz, Bully und die Abwehrwerte wirken fast nicht.
  - Beim Torhüter wirkt Puckspiel mehr als Stellungsspiel.
  - Summe der Wirkungen: Sturm 23,6, Abwehr 9,2, Torhüter 7,5 Punkte Siegchance.
- **Ursache am Code** (`docs/t14-daten/L2-L3/ursachen.md`): Jeder Wert wirkt über viele **Kanäle** (Spielsituationen, in denen er vorkommt), und jeder Kanal rechnet anders.
  - Das Hauptduell nutzt `K` (0,028 je 20 Punkte).
  - Daneben gibt es eigene Faktoren mit eigenem Maßstab, ohne `K`: `SK_RUSH`, `WR_BACK`, `WR_DUEL`, `GPUCK`, `GPP_BO`, `FO_K`, `IQ_K`, `STK_K`, `CHK_K`, `MISS`, `AIM`, `SP_K`, `COMP_K`, `BLK_K`, `AG_BLOCK`, `PRESS.K`, `K_G`, dazu `EDGE`.
  - Folge: `K` dreht nur an einem Teil des Systems, und die Gesamtwirkung eines Werts lässt sich nicht ausrechnen.
- **Soll je Wert:** `docs/t14-daten/L2-L3/soll.md` (Matthias). Seit **E2.7** gilt es als **Rangfolge**. Die Klassen sind Anteile an der Summe der Wirkungen der Position: groß ≥ 1/10, klein 1/30–1/10, kein darunter.

## Ziel: die Logik von Matthias

1. **Primärwerte** kämpfen gegeneinander. Jede Spielsituation hat ein festes Paar, zum Beispiel Passen gegen Stockcheck.
2. **Modifikatoren** sind die Kopf- und Charakterwerte. Sie kämpfen nicht selbst, sondern verbessern Primärwerte in bestimmten Situationen.
   - Beispiel: effektives Passen = Passen + m × (Spielintelligenz − Bezugswert).
3. **Eigene Aufgaben** sind Werte ohne Zweikampf: Ausdauer (Ermüdung im Spiel), Disziplin (Strafen), Führung (außerhalb des Eises).

Daraus folgt eine **einheitliche Rechenart** für alle Zweikämpfe:

```
Ausgang = K × (A_eff − D_eff) / 20 + Zufall N(0,1) − Lage (Risiko der Szene, Form, Druck, Chemie …)
X_eff   = Σ Gewicht_i × Primärwert_i + Σ m_j × (Modifikator_j − Bezugswert)
```

- `K` ist **der eine** Stärkeregler.
- Die Torchance (Schütze gegen Torhüter) bleibt eine eigene Formel, rechnet aber im selben Maßstab: effektive Werte, ein Faktor.
- **Nachvollziehbarkeit heißt dreierlei:**
  1. Kein Spielwert steht in der Engine außerhalb der Tabelle.
  2. Für jeden Wert lässt sich seine Wirkung ausrechnen: Summe über seine Situationen von Gewicht × Häufigkeit je Spiel.
  3. Im Szenenprotokoll ist sichtbar, welche Werte und Modifikatoren ein Duell entschieden haben.

## Regeln für dieses Paket

- **Zweig:** Die Arbeit läuft auf `t14-runde`, weil der Runde-Chat T-14 so lange pausiert (Schicht 2a wartet auf P-29). Nach `main` geht nur Doku. Code nach `main` ist ein Deploy und kommt nur auf Matthias' „Deploy“.
- **Arbeitsstand:** Übernimm die Zeile „Spiellogik“ des Runde-Chats T-14 mit dem Text „Bau-Chat P-29 auf `t14-runde`“. Am Ende gibst du sie zurück mit „Runde-Chat T-14: P-29 fertig, Schicht 2a misst neu“.
- **Vorgehen:** Erst sagen, was du vorhast. Bei Entscheidungen Situation → Complication → Lösungen → Empfehlung, **ein Punkt nach dem anderen**, erst nach Matthias' Antwort weiter. Deutsch, knapp, Begriffe erklären, Beispiele geben. Matthias ist oft am Handy: Wo es geht, Auswahlfragen zum Anklicken stellen (je Situation eine Frage).
- **Architektur** (`CLAUDE.md`):
  - Keine Hilfsgrößen.
  - Zahlen nur benannt in `config/` mit Kommentar (Wirkung, Spanne), dazu `docs/parameter.md` und `data/lab/catalog.ts`.
  - Ein Ort je Thema; Architekturtest ohne Ausnahme; in `core` keine Config-Werte auf Modulebene kopieren.
- **Schalter:** `config/p29.ts` mit `P29 = { ON: true }`, im Code nur über `p29On()` gelesen, nach Muster `config/p12.ts`.
  - Bei „aus“ rechnet die Engine wie heute, und der Fingerabdruck bleibt gleich (Nachweis mit `check:full --umbau` bei ausgeschaltetem Schalter).
  - Den Abbau nach dem Deploy (Schalter, alter Pfad, Prüfmodi) als Pflichtschritt in den Backlog eintragen.
- **Simulationen:** Erst aus Code und vorhandenen Läufen ableiten. Jeden Lauf vorher bei Matthias erfragen. Für den Laptop gilt `laptop-rechnen.md` (Claude-Projekt), nie zwei Läufe gleichzeitig. Kleine Diagnoseläufe (einige hundert Spiele) dürfen in der Cloud laufen.

## Schritt 1 · Entscheidungen mit Matthias (vor jedem Bau)

Lege ihm den Entwurf unten **Situation für Situation** vor. Der Entwurf stammt vom Runde-Chat und ist nicht beschlossen. Halte das Ergebnis in `docs/engine-wertelogik.md` fest (neu; Verweis aus `docs/engine-k08.md`).

**E1 Rollen der Werte.** Entwurf:
- **Primär:** Laufen, Beweglichkeit, Puckführung, Passen, Schusskraft, Schussgenauigkeit, Bully, Stellungsspiel, Stockcheck, Körpercheck, Schüsse blocken, Kraft.
- **Modifikatoren:** Spielintelligenz, Antizipation, Nervenstärke, Einsatz.
- **Eigene Aufgabe:** Ausdauer, Disziplin, Führung.

**E2 Duell-Tabelle Feldspieler** (Situationen wie heute in `K08_SCENES`, `K08_W`, `K08_BO`, Konter in `game.ts`):

| Situation | Angreifer | gegen Verteidiger | Modifikatoren (Angriff / Abwehr) |
|---|---|---|---|
| Scheibe ins Drittel tragen | Laufen + Puckführung | Laufen + Stellungsspiel | Spielintelligenz / Antizipation |
| Neutralzonenfalle | Puckführung + Beweglichkeit | Stockcheck + Stellungsspiel | – / Antizipation |
| Spielaufbau hinten heraus | Passen (Variante „tragen“: Laufen + Puckführung) | Forecheck: Laufen + Körpercheck | Spielintelligenz / Einsatz |
| Kreisen | Puckführung + Beweglichkeit | Stellungsspiel + Stockcheck | – |
| Pass in den Slot, Querpass | Passen | Stockcheck + Stellungsspiel | Spielintelligenz / Antizipation |
| Pass von der blauen Linie | Passen + Schusskraft | Stockcheck + Stellungsspiel | Spielintelligenz / Antizipation |
| Ecke, Torraum | Kraft (+ Körpercheck) | Körpercheck + Kraft | Einsatz / Einsatz |
| Lose Scheibe, Nachsetzen nach Dump-in | Laufen (+ Kraft) | Laufen (+ Kraft) | Einsatz, Antizipation / Einsatz, Antizipation |
| Konter | Laufen | Laufen des Rückwärtsspielers | Spielintelligenz / Einsatz |
| Schuss aufs Tor | Schussgenauigkeit (Linie: + Schusskraft) | Torhüter (E3) | Nervenstärke |
| Bedrängnis beim Schuss | Puckführung + Beweglichkeit | Stellungsspiel + Stockcheck | – / Antizipation |
| Block | Schussgenauigkeit | Schüsse blocken | – / Antizipation |
| Bully | Bully | Bully | Kraft klein (Primär-Zusatz) |
| Verlängerung 3 gegen 3, Penaltyschießen | wie Scheibe tragen bzw. Schuss | wie oben | wie oben |

**E3 Torhüter.** Entwurf:
- **Primär:** Stellungsspiel und die Seite des Schusses (Fanghand, Stockhand, Tiefe Schüsse) bei normalen Schüssen. Beweglichkeit + Reflexe nach Querpass und Pass in den Slot. Reflexe beim Nachschuss. Stellungsspiel + Tiefe Schüsse im Torraum.
- **Abpraller** entscheidet, ob ein Nachschuss entsteht (heute `reboundControl` in `game.ts`).
- **Puckspiel:** Primär gegen den Forecheck beim Stoppen von Einwürfen. Soll laut Matthias „kein“, also kleines Gewicht.
- **Modifikatoren:** Konzentration (Aussetzer), Nervenstärke (Schlussphase).
- Soll laut Matthias: Reflexe, Stellungsspiel und Abpraller groß.

**E4 Form der Modifikatoren.** Vorschlag:
- Additiv in Wertpunkten, `m × (Modifikator − Bezugswert)`, ein `m` je Modifikator und Situation.
- Bezugswert ist der heutige `ATTR_REF` 140. Er ist ein fester Nullpunkt und keine Korrekturgröße.
- Trade-off zu einem Faktor (`× (1 + …)`): Die additive Form ist linear und direkt ausrechenbar; ein Faktor würde starke Spieler zusätzlich verstärken.

**E5 Was mit den heutigen Sonderfaktoren geschieht.** Jeden der oben genannten Faktoren Matthias zeigen, mit Vorschlag:
- (a) wird zu einem Primär- oder Modifikator-Eintrag der Tabelle, oder
- (b) bleibt als Lage-Größe, die keinen Spielwert enthält (z. B. Risiko einer Szene, Heimvorteil), oder
- (c) fällt weg.

Beispiele: `WR_BACK` und `SK_RUSH` → Konter-Duell aus E2. `GPUCK` → Torhüter-Puckspiel aus E3. `MISS` → Schussgenauigkeit gegen einen festen Wert der Szene oder gegen die Bedrängnis.

**E6 `EDGE`** (Werte über dem eigenen Schnitt zählen extra). Vorschlag: streichen. Es verdeckt, was ein Wert bewirkt, und wirkt wie eine Hilfsgröße. Spielertypen entstehen dann nur noch über ihre Werte.

**E7 Folgestellen, die auf dieselbe Tabelle zeigen sollen:**
- Rollenwahl in den Szenen (`pickRole`, `K08_ROLE_W`), Wahl des Schützen (`K08_SHOT_W`), Ziel bei Fehlpaarungen (Mismatch).
- Spielertypen im Weltgenerator (`K08_TYPES_*`): nur prüfen, ob die Typ-Stärken noch Sinn ergeben.
- Gesamtstärke `OVERALL_W` (`config/engine.ts`): **nicht** in diesem Paket ändern. Sie gehört zur T-14 Schicht 8 „Anzeige“, die direkt nach Schicht 2 läuft. Nur festhalten, wie sie sich aus der Tabelle ableiten lässt.

**Offene Frage am Code:** In `team.ts` (≈ Z. 160) kommt `composure` aus `p.psyche.composure`, daneben gibt es den Spielwert `v.composure`. Kläre, welche Nervenstärke wo wirkt, und lege mit Matthias fest, welche der Modifikator ist.

## Schritt 2 · Bau

- **Eine Tabelle** in `config/` (Vorschlag `config/duels.ts`): Situation → Angriff (Primär mit Gewichten), Abwehr, Modifikatoren mit `m`, dazu `K` und der Faktor der Torchance. Jeder Wert ist kommentiert (Wirkung, Spanne).
- **Ein Rechenweg** in `engine/k08` (z. B. `effective(p, situation, side)` und `duel(...)`), den alle Situationen nutzen. Keine Spielwerte mehr direkt in Formeln (`p.v.passing` usw.) außerhalb dieses Wegs.
  - Eigene Aufgaben (Ausdauer → Tank, Disziplin → Strafen) bleiben an ihrem Ort.
- **Test „nachvollziehbar“** (Bereichstest Engine): Kein Spielwert wird in `engine/k08` außerhalb des Rechenwegs und der eigenen Aufgaben gelesen. Der Test arbeitet ohne Ausnahmeliste, wie der Architekturtest.
- **Szenenprotokoll** (`record.ts`): Je Duell kommen die effektiven Werte beider Seiten und der Beitrag der Modifikatoren hinzu. Nur wenn `rec.keep` an ist, damit Läufe nicht langsamer werden.
- **Wirkungskarte** `scripts/wirkungskarte.ts`:
  - Zählt in einigen hundert Spielen (Labor, neutral, Liga 1) die Häufigkeit jeder Situation je Spiel und Position.
  - Rechnet je Spielwert und Position die erwartete Wirkung aus: Gewicht × Häufigkeit × `K`, über alle Situationen.
  - Gibt die Anteile an der Summe der Position aus und vergleicht sie mit dem Soll (`soll.json`, Klassen nach E2.7).
  - Ausgabe als Tabelle in `docs/t14-daten/wirkungskarte.md`. Das ist das Werkzeug, mit dem die Runde künftig kalibriert.
- **Startwerte:** Gewichte und `m` so wählen, dass die Wirkungskarte die Soll-Rangfolge trifft. `K` und der Torchancen-Faktor so, dass die Stärkekurve ungefähr gleich bleibt (heute +1 Stärkepunkt 70,7–75,2 %).
  - Die Feinkalibrierung macht danach der Runde-Chat in Schicht 2a: Nacht 1 mit den gleichen Variantenlisten wiederholen, Ist gegen Wirkungskarte gegen Soll.
- **Doku:**
  - `docs/engine-wertelogik.md` (neu): Rollen, Tabelle, Formel, Beispielrechnung.
  - `docs/engine-k08.md` anpassen; `docs/parameter.md`; CHANGELOG-Abschnitt mit Kennung P-29.
  - Backlog: P-29 fortschreiben, neue Punkte eintragen, Schalter-Abbau als Pflichtschritt.

## Schritt 3 · Prüfen

- Beim Bauen nur die Bereichstests (`pnpm vitest run tests/<bereich>.test.ts`).
- Schalter **aus**: `pnpm check:full --umbau`, der Fingerabdruck muss gleich `scripts/fingerprint-basis.txt` bleiben.
- Schalter **an**: `pnpm check:full`. Der Fingerabdruck ändert sich gewollt; mit Matthias' Zustimmung `--save`, mit Ursache im CHANGELOG.
- **Engine-Änderung** (`CLAUDE.md`): `pnpm simlab spiel liga1` (`liga2`, `liga3`) und danach `pnpm simlab eichen`, beides nach Rückfrage auf dem Laptop.
  - Erwartung: Tore, Verlängerungen und Stärkekurve in der Nähe der Ausgangswerte (`docs/t14-daten/L1/pruefkette-phase1.md`).
  - Große Abweichungen Matthias zeigen, nicht nachstellen. Das Nachstellen ist Aufgabe von Schicht 2.
- **Wirkungskarte gegen Messung:** Ein kleiner Lauf vergleicht für 3–4 Werte die Vorhersage der Wirkungskarte mit der gemessenen Wirkung (Werkzeug `scripts/t12/kette.ts phase3`, Variante ±1 Streuung). Abweichung über ≈ 1 Punkt → Ursache suchen. Lauf vorher erfragen.
- **Abschluss:** Bericht an Matthias. Was ist gebaut, wie sieht die Wirkungskarte gegen das Soll aus, was fiel weg (E5), wie hat sich der Fingerabdruck geändert.
