# T-12 Engine-Vollprüfung

Unabhängige Prüfung der Spiel-Engine nach P-22 in acht Phasen (Prüfauftrag von Matthias, 13.12.2026). Je Phase ein Abschnitt; die Befundtabelle am Ende gilt über alle Phasen, Nummern bleiben stabil. Daten je Phase unter `docs/engine-vollpruefung-daten/phase-<n>/`, Werkzeuge unter `scripts/t12/` (Zweig `engine-vollpruefung`, nur Labor).

**Geprüfter Stand (alle Phasen):** Spielcode `main` `32530aa` (identisch mit `2cbacc2`, P-22 Schalter abgebaut) · `engineStand` 08dcca1530 · Config-Prüfsumme (simlab) fbf55515 · Code-Stand 57110633cc · Werkzeuge `engine-vollpruefung` `f7fd030`/`be99c45` (`pnpm check:full --umbau`: Fingerabdruck gleich).

**Aktionsliste** (Entscheidung Matthias je Befund, Umsetzung nach P-12): `docs/engine-vollpruefung-aktionen.md`.

**Währung:** Wirkung zuerst als Siegchance in Prozentpunkten, dahinter in Stärkepunkten nach der Stärkekurve aus Phase 1 (Abschnitt 1.6). Faustregel bei ausgeglichenem Spiel: **1 Prozentpunkt Siegchance ≈ 0,05 Stärkepunkte**, 10 Prozentpunkte ≈ 0,5 Stärkepunkte.

---

## Phase 1 – Fundament

**Rechenumfang:** Laptop (8 Kerne, Windows), Kette mit Protokoll 13.12.2026 14:53–15:43, rund 0,9 Mio. Spiele plus 2 Welt-Läufe (8 Welten × 3 Saisons) und Neueichung; Diagnosen und Plattformvergleich in der Cloud. Mannschaften aus 4 Welten (2026–2029), Saisonstart und nach 39 Spieltagen.

**Frage:** Hält die Engine ihre eigenen Regeln, und womit messen wir?

**Antwort:** Ja im Kern: Jedes Spiel ist bit für bit wiederholbar (auch Windows gegen Linux, Live-Weg, Spieltag, Worker), es gibt keinen Absturz, kein NaN, keinen Hänger und immer einen Sieger. Gebrochen ist eine Regel im Spiel selbst: Schüsse aufs Tor einer Mannschaft ohne Torhüter werden zu 57–58 % „gehalten“ (B1); dazu liest die Engine drei vor dem Spiel berechnete Eingaben nicht (Teamklima, Trainer-Disziplin, Matchup-Stärke; B2, B3).

### 1.1 Wiederholbarkeit

| Prüfung | Ergebnis |
|---|---|
| gleicher Startwert zweimal | 1.800/1.800 gleich (Liga 1–3, je 600, Hauptrunde und Playoff) |
| mit/ohne Aufzeichnung (`keepEvents`) | 1.800/1.800 gleich |
| Eingabe kopiert (wie beim Web-Worker des Live-Spiels) | 1.800/1.800 gleich |
| ein Stück gegen vier Worker | 1.800/1.800 gleich |
| erstes Spiel nach 599 anderen im selben Worker | gleich (keine Rückstände im Modul) |
| Windows (Laptop) gegen Linux (Cloud), mit Ereignisliste | 1.800/1.800 bitgleich; Mannschaften aus dem Weltgenerator ebenfalls gleich |
| Spieltag-Weg gegen Live-Weg (Welt 2026, 14 Spieltage ab Tag 31) | 366/366 gleiche Eingabe und gleiches Ergebnis; Tag mit „preplayed“-Ergebnissen gleich |
| Welt-Lauf Engine 8 × 3 gegen P-22-Freigabe T-9 | gleiche Werte (Liga 1: 6,24 Tore, 12,3 % 10+, +1 Punkt 67,8 %, Top 4 88,3 %) |

### 1.2 Buchhaltung (30.000 Spiele, 4 Welten × 3 Ligen × Saisonstart/Spieltag 39, Hauptrunde/Playoff, jedes vierte mit Ereignisliste)

| Regel | verletzt | Ursache |
|---|---|---|
| Sieger vorhanden, kein Penaltyschießen im Playoff, Spielstand = Drittel (+1 SO), Teamtore = Summe Torschützen, Tor-Ereignisse = Teamtore, Strafminuten, Bullys, Schüsse aufs Tor ≤ Versuche, NaN | **nie** | – |
| Torhüter-Eiszeit über der Spieldauer | 51 % der Spiele (3,5 % > 10 s) | Spielsekunden laufen über das Drittelende (B5) |
| Paraden + Gegentore der Torhüter ≠ gegnerische Schüsse aufs Tor | 16–20 % der Seiten | Schüsse aufs leere Tor „gehalten“ (B1), Tore ins leere Tor ohne Schuss (B6) |
| Torschütze mit mehr Toren als Schüssen | 2,5 % der Seiten (≈ 1 % aller Tore) | Tore ins leere Tor aus Aufbau/Konter zählen keinen Schuss (B6) |
| mehr Überzahltore als Überzahlspiele | 0,08 % | **kein Fehler:** 2+2-Strafe ist ein Überzahlspiel, das nach dem ersten Tor weiterläuft |

### 1.3 Grenzfälle (Mannschaft A gegen ihr Spiegelbild, Liga 1, Spieltag 39, je 300 Spiele, Zeitgrenze 5 s je Spiel)

Kein einziges Spiel hängt. Siegchance von A (Basis ≈ 50 %):

| Fall | Siegchance A | Tore | Auffällig |
|---|---|---|---|
| alle Feldspielerwerte 1 / 200 | 0 % / 100 % | 10,9 / 14,7 | – |
| alle Torhüterwerte 1 / 200 | 6 % / 72 % | 13,7 / 7,1 | – |
| alle Werte ×3 gegen ×0,33 | 100 % | 59,1 | Eiszeit außerhalb 3–6 × Spieldauer in 13 % (absurd, erwartbar) |
| beide alle Werte 1 / beide 200 | 52 % / 48 % | 7,9 / 9,9 | hält |
| Fitness 0 / 100 | 15 % / 57 % | 8,6 / 8,0 | Tank fällt unter 0 (B9) |
| Moral 0 / 100 | 37 % / 61 % | | |
| Form 0 / 100 | 29 % / 74 % | | |
| Chemie 0 / 100 | 38 % / 57 % | | |
| Eingespieltheit 0 / 100 | 43 % / 48 % | | Wirkung bei 300 Spielen nicht nachweisbar (Phase 6) |
| Zustand alles 0 / alles 100 | 0,7 % / 89 % | | |
| Heimvorteil +1 / −1 (25-fach) | 50 % (Heim gewinnt alles) | 12,6 / 11,9 | Eingabe ohne Grenze; im Spiel nur aus der Zuschauerformel (≤ 0,05) |
| nur ein Torhüter, erste Reihe doppelt, Eiszeit 100 % erste Reihe, alle Anteile 0, ohne Special Teams, ohne Penaltyschützen | 46–59 % | 7,7–8,4 | hält (Engine ergänzt selbst) |
| kein Torhüter / aufgestellter Spieler fehlt im Kader | Abbruch mit Meldung | | Schutz greift |
| nur zwei Sturmreihen / leere 3. und 4. Reihe | **Absturz** (TypeError) | | Datenformat verlangt 4 × 3; Eingabeweg in Phase 5 (B8) |

Erste Größenordnungen für Phase 6–8 (nur Grenzfälle, 300 Spiele, nicht bestätigt): Fitness 0 kostet 35 Punkte Siegchance, Form 0 gegen 100 spannt 45 Punkte, alles Zustand 100 gegen normal +39 Punkte.

### 1.4 Würfeltabelle (O-45)

- **Passt zum Stand.** Neu geeicht (`pnpm simlab eichen`) ergibt bis aufs letzte Feld dieselbe Tabelle; der Stempel war nur durch den Schalter-Abbau veraltet (`0d11ef4035` → `08dcca1530`).
- **Stempel unvollständig (B10):** `engineStand` umfasst `config/k08.ts`, `config/playerState.ts`, `config/condition.ts` nicht. Eine Parameteränderung an der Engine meldet daher keine veraltete Tabelle.
- **Gewürfelte Saison gegen Engine-Saison** (je 8 Welten × 3 Saisons, ungepaart, Intervall über Welten; Tabelle `phase-1/welt-engine-gegen-wuerfel.md`):

| | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| +1 Stärkepunkt % (Engine / gewürfelt) | 67,8 / 68,9 | 67,2 / 65,0 | 67,9 / 67,8 |
| Top 4 gegen Bottom 4 % | 88,3 / 86,6 | 83,8 / 79,3 | 86,4 / 84,6 |
| Punkte/Spiel Erster − Letzter | 1,85 / 1,79 | 1,56 / 1,35 | 2,12 / 1,97 |
| Tore | 6,24 / 6,57 | 6,29 / 6,04 | 6,12 / 6,11 |
| Jahresüberschuss % | 3,7 / 4,0 | 1,7 / 1,7 | 3,4 / 3,7 |

Liga 3 deckt sich; Liga 2 würfelt etwas ausgeglichener (−2 bis −4,5 Punkte), die Intervalle überlappen – mit 8 Welten **nicht nachweisbar**. Die frühere Beobachtung „≈ 3 Punkte schwächer“ ist damit nicht bestätigt, aber auch nicht ausgeschlossen.

### 1.5 Rauschgrenze (Basis gegen Basis, 5 Startwert-Sätze, Spieltag 39, Zustand gestreut; je 10.000 Spiele)

Streuung **zwischen unabhängigen Läufen** (2 × Standardabweichung; ab dieser Größe ist ein ungepaarter Unterschied echt):

| Kennzahl | Liga-Szenario (L1 / L2 / L3) | Spiegel (L1 / L2 / L3) |
|---|---|---|
| Siegchance A | – | 1,8 / 0,8 / 0,5 Punkte |
| Heimsiege | 0,6 / 0,7 / 0,8 Punkte | 0,6 / 1,0 / 1,0 |
| Tore | 0,06 / 0,04 / 0,08 | 0,01 / 0,09 / 0,02 |
| Verlängerung | 0,9 / 0,3 / 0,6 Punkte | 0,8 / 1,0 / 0,6 |
| Ein-Tor-Spiele / 3+ Tore | 0,8 / 0,9 Punkte (L1) | 0,7 / 0,9 (L1) |
| 10+ Tore | 0,9 / 0,8 / 0,7 Punkte | 0,4 / 1,1 / 0,6 |
| Fangquote | 0,07 / 0,06 / 0,11 Punkte | ≤ 0,1 |
| Überzahlquote | 0,2 / 0,2 / 0,3 Punkte | 0,5 / 0,5 / 0,2 |
| Strafminuten, Checks, Tank | ≤ 0,2 | ≤ 0,2 |

**Regel für alle Phasen:** Vergleiche laufen gepaart (gleiche Startwerte); als echt gilt eine Wirkung, deren 95-%-Intervall die Null nicht enthält **und** die mindestens die Rauschgrenze oben erreicht (Siegchance: 2 Punkte ≈ 0,1 Stärkepunkte). Jede auffällige Größe wird mit neuen Startwerten bestätigt.

### 1.6 Währung: Stärkekurve

Siegchance von A mit Δ Stärkepunkten Vorsprung (Spiegel: dieselbe Mannschaft, alle Spielwerte gleichmäßig angehoben; je 10.000 Spiele, 95-%-Intervall in Klammern):

| Liga | Zeitpunkt | Δ 0,5 | Δ 1 | Δ 1,5 | Δ 2 | Δ 3 | Δ 4 | Steigung je Punkt (Logit) |
|---|---|---|---|---|---|---|---|---|
| 1 | Saisonstart | 59,5 | 69,2 (68–70) | 76,8 | 84,1 | 93,1 | 97,6 | 0,88 |
| 1 | Spieltag 39 | 59,4 | 66,5 (66–67) | 75,4 | 82,1 | 91,6 | 96,6 | 0,81 |
| 2 | Saisonstart | 59,8 | 69,7 (69–71) | 77,9 | 85,1 | 94,0 | 98,3 | 0,93 |
| 2 | Spieltag 39 | 59,0 | 68,7 (68–70) | 77,9 | 84,6 | 93,5 | 97,3 | 0,90 |
| 3 | Saisonstart | 60,5 | 70,7 (70–72) | 78,2 | 86,1 | 95,0 | 98,5 | 0,96 |
| 3 | Spieltag 39 | 62,2 | 72,7 (72–74) | 81,6 | 88,5 | 96,7 | 99,3 | 1,08 |

Liga-Szenario (alle Paarungen; Logit aus Tagesstärke-Unterschied und Heimvorteil, wie Zielwert `p1`): +1 Punkt **68,3 / 65,4 / 65,9 %** (Spieltag 39) bzw. 69,1 / 66,9 / 66,8 % (Saisonstart); Heimsieg bei gleicher Stärke 55–57 %.

**Umrechnung für alle Phasen:** Stärkepunkte = (logit(Siegchance) − logit(Basis)) / Steigung; im Grundszenario Steigung 0,81 / 0,90 / 1,08 (Liga 1 / 2 / 3). Nahe 50 %: 1 Prozentpunkt ≈ 0,05 Punkte.

Grundszenario gegen Ziel (Liga-Szenario, Spieltag 39, Zustand gestreut; bekannt aus O-42/O-51): Liga 1 Tore 6,62 (Ziel 5,6–6,0), 10+ 14,6 % (≤ 7), Verlängerung 15,9 % (20–25), Ein-Tor 34,9 % (41–47), 3+ 43,9 % (33–39); Liga 2 im Ziel außer 10+ (9,7 %) und Verlängerung (18,2 %); Liga 3 Ein-Tor 38,4 % und 10+ 11,0 % außerhalb.

### 1.7 Vollständigkeitslisten

Ermittelt mit einem Lesezähler an jedem Wert von `CONFIG` und jedem Eingabefeld (`scripts/t12/inventur.ts`): KI-Spiele aller Ligen, dazu jede Wahl, die nur ein Manager trifft (alle Taktik-Optionen, Formationen, Matchups, Taktik je Reihe, jede Coaching-Aktion und -Bedingung, Trainerzüge, Playoff-Verlängerung). Die Engine liest **599 Einzelwerte**.

**Stellschrauben** (`phase-1/stellschrauben.csv`, Ebene `Wurzel.Schlüssel` wie `docs/stellschrauben-inventur.md`):

| | Anzahl |
|---|---|
| Inventur gesamt | 1.435 |
| davon berühren das Spielergebnis | 443 (im Spiel gelesen 270, über Zustand/Eingabe vor dem Spiel 148, im Spielbereich nie gelesen 23, nur Weltgenerator 2) |
| davon berühren es nicht (Wirtschaft, Markt, Nachwuchs, Texte …) | 992 |
| **zusätzlich außerhalb der Inventur** (Taktik- und Mechaniktabellen `K08_*` mit klein geschriebenen Schlüsseln, Schalter) | 96 (B11) |

Zuordnung (Summe 539): Phase 2 **213** · Phase 3 **7** · Phase 4 **50** · Phase 6 **159** · Phase 7 **70** · ausgeschlossen **40** (Kommentar, Anzeige-Symbole, Weltgenerator). P-12-Abhängigkeit: Phase 7 deutlich, Phase 6 gering, sonst keine. Die Zuordnung folgt festen Regeln in `scripts/t12/listen.ts` (Taktik-Tabellen nach Phase 4, Spielmoral/Momentum/Züge/Chemie nach Phase 7, Tagesform/Spielstand/Eingespieltheit/Tank nach Phase 6, übrige Mechanik nach Phase 2).

**Eingangsgrößen** (`phase-1/eingangsgroessen.csv`, vom Einstieg `simulateMatch` rückwärts): 32 Zeilen – Spielwerte (19 Feldspieler, 10 Torhüter), Position, Fitness, Form, Moral, Charakterzüge, Chemie, Eingespieltheit, 9 Taktikfelder, Taktik je Reihe, Formationen, Reihen/Paare/Torhüter/Einheiten/Penaltyschützen, Eiszeitanteile, Matchups, Coaching-Regeln, Kapitän, Trainer (Regelplätze, Reaktion, Züge, Matchup-Stärke, Disziplin), Teamklima, angezeigte Stärke, Heimvorteil, Spielart, Ligaformat, Startwert, Aufzeichnung. **Nie gelesen:** Trainer-Matchup-Stärke, Trainer-Disziplin, Teamklima (B2, B3), Ligaformat (B7). Alter, Vertrag, Name werden nur beim Kopieren berührt (ausgeschlossen).

### Was hält (gezielt angegriffen, nicht gebrochen)

- Wiederholbarkeit über alle Wege und beide Plattformen; Aufzeichnung ändert nichts; keine Rückstände zwischen Spielen.
- Keine Hänger und kein NaN, auch bei Werten 1 bzw. 200, Fitness/Moral/Form 0, Heimvorteil ±1, ×3 gegen ×0,33.
- Immer ein Sieger, nie Penaltyschießen im Playoff; Torschützen, Strafen, Bullys, Tor-Ereignisse stimmen mit der Mannschaftsstatistik.
- Fehlende Special Teams, Penaltyschützen oder ein fehlender Ersatztorhüter werden von der Engine aufgefangen.
- 2+2-Strafen: Überzahl läuft nach dem ersten Tor weiter (richtig).
- Würfeltabelle inhaltlich aktuell.

### Nicht geprüft

- Live-Spiel und Zeitlupe in der Oberfläche: nicht im Browser nachgespielt; geprüft ist, dass beide dieselbe Rechnung mit gleicher Eingabe nutzen (Abschnitt 1.1).
- Verletzungen und Fitnessverlust entstehen erst nach dem Spiel im Saisonablauf; im Spiel-Labor gemessen als Tank und Verletzungs-Exposition (Eiszeit). Saisonwirkung in Phase 6.
- Testspiele: Die Engine kennt nur Hauptrunde und Playoff; Testspiele rechnen als Hauptrunde (Phase 3/5).
- Paarweise Liga-2-Abweichung der Würfeltabelle mit mehr Welten (nur sinnvoll, wenn O-45 weiter wichtig ist).

### Fragen an Matthias

1. ~~Zuordnung der Listen~~ → entschieden: Taktik-Tabellen (`K08_TACTIC`, `K08_BO`, `K08_BO_FC`, `K08_DZ_*`, `K08_PK_SC`, `K08_PP_TAC`, `K08_FOX_COUNTER`) werden in Phase 4 geprüft, nicht in Phase 2 (Matthias 13.12.2026).
2. ~~Zielkonflikt Top 4 gegen Bottom 4~~ → entschieden: Ziel bleibt 74–80 % (echte DEL), der Wert (84–88 %) wird als Beobachtung zu O-51 geführt; rote Ampel bewusst (Matthias 13.12.2026).
3. ~~Befunde ins Backlog~~ → erledigt: eigene Aktionsliste `docs/engine-vollpruefung-aktionen.md`, Umsetzung nach P-12 (Matthias 13.12.2026).
4. ~~P-12~~ → erledigt mit B2: Hinweis in `docs/p12-bauanleitung.md` (Matthias 13.12.2026).

---

## Phase 2 – Stellschrauben der Spielmechanik

**Rechenumfang Block 1:** Laptop 13.12.2026 17:45–20:42, 1.924 Varianten (143 Stellschrauben: je fein ±10 %, grob ±25 %, Extremleiter ×2/5/10/100, ÷2/5/10/100, 0, −Wert; Schalter; Heimvorteil-Kurve; Auto-Aufstellung), 4,1 Mio. Spiele. Szenario: Liga 1, Spieltag 39, Zustand gestreut, alle Paarungen aus 4 Welten, gepaart gegen eine Basis mit 20.000 Spielen (Favorit +1: 68,4 %, +2: 82,4 %, Heimsieg bei gleicher Stärke 56,0 %, Tore 6,61). Daten: `phase-2/block1.jsonl.gz`, Einstufung `phase-2/block1-einstufung.json`. Block 2 (Tabelleneinträge) und Block 3 (Wechselwirkungen, Bestätigung, Gegenprobe) folgen; alles hier ist vorläufig bis zur Bestätigung in Block 3.

**Zwischenergebnis:**

1. **Die Stärkewirkung ist robust.** Keine einzelne Stellschraube verschiebt die Siegchance des Favoriten (+1 Punkt) im Einstellbereich ±25 % um mehr als etwa 3 Punkte; die größte Spannweite hat `K08.K_G` (Torhüter gegen Schütze): −2,0 / +1,3 Punkte. Die Duellschärfe `K08.K` liegt bei −1,2 / +0,1. 90 % Siegchance für den Favoriten (+1) erreicht keine Stellschraube, auch nicht bei ×100.
2. **Das Torniveau hängt an wenigen Werten.** Spannweite der Tore bei ±25 %: `K08.THR` +2,2 / −1,5, `K08.TSCALE` +2,3 / −1,4, `K08.T_CLEAR` +1,8 / −1,0, `K08.MISS` ±1,0, `K08.SHOT_BASE` ±0,9, `K08.BIG_MULT` ±0,6, `K08.SHOT_DANGER` ±0,6, `K08.T_BREAKOUT` ±0,6, `K08.T_BIG` +0,6 / −0,4 (ohne `K08.CLOCK`, die Spieldauer). Bei `THR`, `TSCALE` und `T_CLEAR` ist die Wirkung schief: −25 % hebt den Anteil der Spiele mit 10+ Toren um 20–25 Punkte. **Das sind die Werte, an denen das Torniveau hängt** (heikel).
3. **Heimvorteil:** linear, je 0,01 Heimvorteil etwa +1 Punkt Heimsiege (0,01 → 52,0 %, 0,04 → 56,4 %, 0,1 → 63,5 %). Die Zuschauerformel begrenzt den Heimvorteil auf höchstens etwa 0,05, also 52–57 % Heimsiege. Größter innerer Hebel: `K08.PEN_AWAY` (−2,3 / +1,5 Punkte).
4. **Schalter:** `SCENE_CLOCK` aus verdoppelt fast die Tore (11,1) – Grundbaustein, kein Regler; `SHIFTS` aus (keine Schichtwechsel) ändert Siegchance und Tore nicht nachweisbar – wird in Block 3 bestätigt.
5. **Auto-Aufstellung** `LINEUP.OFF_POSITION_MARGIN`: ab 20 (heute) bis 2.000 identisch, 0–15 nicht nachweisbar anders – schwach.
6. **Einstufung (vorläufig):** 18 Hebel, 54 normal, 47 schwach, 25 ohne messbare Wirkung im Grundszenario, 2 bricht. Die 25 ohne Wirkung sind überwiegend (a) Verlängerung und Penaltyschießen (`OT_*`, `SO_BASE`, `T_OT`) – mit Siegchance und Torniveau über alle Spiele nicht sichtbar, Block 3 misst sie gezielt in Spielen mit Verlängerung (O-42); (b) nur Statistik (`AST1`, `AST2`, `COUNT_XG`, `PATZER_XG`); (c) nur bei Manager-Wahl (`MU_HOME`, Auszeit `TO_*`); (d) `C.HOME`, das nur greift, wenn kein Heimvorteil übergeben wird.
7. **Bricht (klein, nur außerhalb jedes sinnvollen Werts):** `K08.QUIET` = 0 teilt durch null (erwartete Gegentore in der Statistik NaN, Ergebnis richtig); `K08.TSCALE` ≤ 0 lässt die Uhr stehen (Spiel endet nie). Sonst in 4,1 Mio. Spielen kein Absturz, kein Hänger, kein Spiel ohne Sieger.
8. **Deckel:** 35 Stellschrauben laufen in der Leiter in ein Plateau; überwiegend natürliche Sättigung (Wahrscheinlichkeit bei 0 oder 100 %). Die Zuordnung zu festen Grenzen im Code (O-50) folgt im Abschlussbericht.

**Block 2 – Tabelleneinträge** (Laptop 13.12.2026 20:42–23:41, 2.104 Varianten, 153 Einträge der Tabellen `K08_W`, `K08_SCENES`, `K08_SHOT_W`, `K08_ROLE_W`, `K08_PEN_KINDS`, `K08.T_SCENE`, `K08.SO_GOALIE_W`; 4,2 Mio. Spiele; Daten `phase-2/block2.jsonl.gz`, Einstufung `phase-2/block2-einstufung.json`):

1. **Keiner bricht.** Kein Absturz, kein Hänger, kein NaN, kein Spiel ohne Sieger – auch nicht bei ×100, 0 oder −Wert.
2. **Hebel sind die Szenen, nicht die Gewichte.** Die Punkte je Szene (`K08_SCENES.*.3`) und die Szenendauer (`K08.T_SCENE.*`) bewegen das Torniveau (bis +15 Tore bei ×100) und die Siegchance (bis −11 Punkte); heikel bei ±10 %: `K08.T_SCENE.ecke`, `K08.T_SCENE.slotpass`, `K08_SCENES.slotpass.3`. Im Einstellbereich ±25 % bleibt jeder Eintrag unter 2,3 Punkten Siegchance.
3. **Die Gewichte der Spielwerte im Duell wirken einzeln kaum** (`K08_W` 17 schwach / 15 ohne Wirkung von 37, `K08_SCENES`-Gewichte 26 schwach / 9 ohne Wirkung, `K08_SHOT_W`, `K08_ROLE_W` überwiegend schwach). Grund: Ein Gewicht ändert beide Mannschaften gleich, und die Spielwerte eines Spielers hängen eng zusammen. Was das für Spielertypen bedeutet (lohnt ein Spezialist?), misst Phase 3 – die Siegchance zwischen ganzen Mannschaften kann es nicht zeigen.
4. **Ohne Wirkung wie erwartet:** Arten der Strafen (`K08_PEN_KINDS`, 31 von 43) – nur Statistik und Kommentar; die Gewichte für Verlängerung und Penaltyschießen (`K08_W.OT`, `OT_D`, `SO`, `SO_GOALIE_W`) – im Mittel aller Spiele unsichtbar, Block 3 misst sie in den Spielen mit Verlängerung.
5. **Einstufung (vorläufig):** 7 Hebel, 3 heikel, 12 normal, 71 schwach, 63 ohne messbare Wirkung, 18 mit Plateau, 0 bricht.

**Block 3 – Bestätigung, Verlängerung, Wechselwirkungen** (Laptop 13.12.2026 23:46 – 14.12.2026 02:15, 149 min, 637 Varianten, ≈ 4 Mio. Spiele; Daten `phase-2/block3.jsonl.gz`, Basen `phase-2/basis-*-zusammenfassung.json`; kein Absturz, kein Hänger):

1. **Bestätigung (A, neue Startwerte, doppelte Spielzahl): 52 von 54 Stufen gleich.** Die Torwirkungen stimmen fast auf die Kommastelle (Beispiel `K08.THR` −25 %: +2,24 statt +2,22 Tore; `K08.TSCALE` −25 %: +2,23 statt +2,27). Die zwei Abweichungen (`SHIFT_F`, `SHIFT_D` ×2) waren in Block 1 Zufall bei nur 1.000 Spielen. **Folge:** Die Siegchancen-Ausschläge von 1–2 Punkten aus Block 1 bei Tor-Stellschrauben (z. B. `LOSE_PTS`, `T_BREAKOUT`, `GPUCK`, `MISM_RATE`) sind Rauschen; sie verschwinden mit neuen Startwerten. Die Stärkekurve bewegt im Einstellbereich nur `K08.K_G` verlässlich (−2,0 / +1,3, in allen drei Szenarien gleich).
2. **Schichtwechsel bestätigt (B12):** `SHIFTS` aus, `SHIFT_F`/`SHIFT_D`/`SHIFT_PP` ×0,5 und ×2 – Tore, 10+-Spiele und Siegchance unverändert (alle innerhalb ±0,03 Tore). Nur die Müdigkeit steigt bei doppelt langen Schichten messbar (Tank +0,05 bzw. +0,13) – ohne Folge im Ergebnis. Das nimmt Phase 6 auf.
3. **Verlängerung und Penaltyschießen (B), gemessen nur in den Spielen, die in der Basis in die Verlängerung gehen** (15,7 %; bis 60:00 bitgleich, also sauber gepaart): Die Hälfte geht ins Penaltyschießen (49–50 %). **Die 3-gegen-3-Verlängerung ist fast ein Münzwurf:** Favorit +0,5–1,5 gewinnt regulär 66 %, im Penaltyschießen 60 %, in der Verlängerung nur ≈ 52 %; Favorit +1,5–2,5: 81 % / 71–76 % / ≈ 55 %. Heimvorteil in Verlängerung und Penaltyschießen: keiner (49 %). Keine Stellschraube hebt den Favoriten in der Verlängerung über 3 Punkte; `K08.T_OT`, `K08.OT_BIG`, `K08.OT_WIN`, `K08.OT_SHOT_FROM` steuern nur, wie viele Spiele ins Penaltyschießen gehen (`T_OT` 0: −48 Punkte, ×2: +20). Ohne Wirkung auch in den Verlängerungsspielen: `K08.OT_CLUTCH`, `K08.OT_PICK_NOISE`, `K08.SO_GOALIE_W.*`, `K08_W.OT/OT_D/SO.*`. Ohne `K08.SO_BASE` (0) wird das Penaltyschießen zum Münzwurf (Favorit −10,5).
4. **Werkzeug nachgeholt (C):** `K08_COVER` (wer deckt wen) – alle 20 gültigen Zuordnungen ohne messbare Wirkung auf Mannschaftsebene (Siegchance ±1,7, Tore ±0,1); was die Zuordnung im Einzelduell bewirkt, gehört zu Phase 4 (Manndeckung). Heimvorteil 0: Heimsiege 50,8 % – es gibt keinen versteckten zweiten Heimvorteil.
5. **Doppelter Weg (D):** `K08.HOME_K` ×2 mit halbem Heimvorteil und ×0,5 mit doppeltem ergeben **5.000 von 5.000 bitgleiche Spiele** – `HOME_K` ist nur ein Faktor auf den Heimvorteil (`game.ts` Z. 324), also zwei Stellen für eine Wirkung (B17).
6. **Gegenprobe (E):** Liga 3 und Saisonstart (Liga 1, Spieltag 0) zeigen dieselbe Rangfolge und fast dieselben Torwirkungen wie Liga 1 am Spieltag 39; `K08.MISS` wirkt in Liga 3 stärker (−25 %: +1,6 statt +1,1 Tore). Die Befunde gelten also für alle Ligen und die ganze Saison.
7. **Wechselwirkungen (F, 105 Paare × 4):** Die Torwirkungen addieren sich (gemeinsame Wirkung im Median 0,99 × Summe der Einzelwirkungen). Größte Verstärkung: `THR` und `TSCALE` beide −25 % → +5,3 Tore statt +4,5 und 55 % Spiele mit 10+ Toren. Bei der Siegchance keine Wechselwirkung über dem Rauschen (Streuung 0,9 Punkte). **Folge:** Stellschrauben lassen sich einzeln kalibrieren; nur mehrere Torhebel gleichzeitig nach unten verstärken sich.
8. **Deckel in der Logik (O-50 zugeordnet):** Die Plateaus der Extremleitern stammen aus festen Zahlen in `engine/k08/play.ts`: höchstens 0,6 Torwahrscheinlichkeit je Schuss (Z. 144, 212, 219), Untergrenze 0,3 für Schusskraft, Nervenstärke, Beweglichkeit und Blocken (Z. 142, 162, 206, 207), Fang-/Stockhand 0,2–0,8 (Z. 182), Bezugswert 140 der Spielwerte – Zahlen mitten in der Logik, nicht in `config/` (B18). Die übrigen Plateaus sind natürliche Sättigung (Wahrscheinlichkeit nahe 0 oder 1).

**Phase 2 – Ergebnis (Abschluss 14.12.2026, Auswertung `phase-2/auswertung.md`):**

- **Gut:** Keine der 296 Stellschrauben und Tabelleneinträge bricht das Spiel im sinnvollen Bereich. Die Stärkekurve ist robust: Im Bereich ±25 % bewegt sie verlässlich nur `K08.K_G` (≈ ±2 Punkte); alle Wirkungen bestätigen sich mit neuen Startwerten, in Liga 3 und zum Saisonstart; Wechselwirkungen gibt es nur zwischen Torhebeln und dort fast nur additiv. Heimvorteil linear und an genau einer Eingangsgröße (+ Faktor, B17).
- **Beobachten:** Das Torniveau hängt an wenigen schiefen Hebeln (`THR`, `TSCALE`, `T_CLEAR`; nach unten doppelt so stark, zusammen verstärkend) – das ist der Weg für die Kalibrierung Liga 1 (O-51), aber nur in kleinen Schritten (B15). 88 Einträge ohne messbare Wirkung, die meisten zu Recht (Statistik, Manager-Entscheidungen, Gewichte, die beide Seiten gleich treffen).
- **Schlecht für die Mechanik:** Die Verlängerung nimmt die Stärke fast heraus (B16). Kleinere Aufräumpunkte: toter Schalter (B12), fehlender Schutz gegen unsinnige Werte (B13), doppelter Weg (B17), Zahlen in der Logik (B18).
- **Einstufung:** 25 Hebel, 17 heikel, 66 normal, 118 schwach, 88 ohne Wirkung, 53 mit Plateau, 2 brechen bei unsinnigen Werten (Mehrfachnennung).

**Werkzeugfehler (keine Befunde, Nachholen in Block 3):** `K08_COVER` wurde als Zahl statt als Zuordnung geprüft (ungültige Platznummern); Heimvorteil 0 wurde als „nicht gesetzt“ gelesen.

---

## Phase 3 – Spieler- und Mannschaftswerte

Laptop 14.12.2026 06:48–09:01, 316 Varianten, ≈ 3,3 Mio. Spiele, keine Fehler und Hänger. Je Spiel wird eine Seite verändert, gepaart gegen dieselben Spiele ohne Änderung; Messgenauigkeit ≈ ±1 Punkt Siegchance. Verglichen wird mit dem, was die angezeigte Stärke für dieselbe Änderung verspricht (19,3 Punkte Siegchance je Anzeigepunkt). Auswertung mit allen Tabellen: `engine-vollpruefung-daten/phase-3/auswertung.md`.

1. **Die Summe passt, die Verteilung nicht.** Alle Feldspielerwerte +10 %: Engine +15,3, Anzeige +17,7 Punkte. Je Spielwert weichen beide weit ab (B19): **unterbewertet** `shotAccuracy` (Verhältnis 1,9), `workRate` (2,5), `shotBlocking` (1,6), `composure` (1,5); **unsichtbar** (Anzeige 0, wirkt aber) `agility`, `discipline`, beim Torhüter `puckPlaying`, `reboundControl`, `agility`; **überbewertet** `passing`, `defPositioning`, `positioning` (Torhüter) (je 0,2), `puckHandling`, `shotPower`, `anticipation`, `strength`, `reflexes` (je 0,3), `hockeyIQ` (0,5); Torhüter-`glove`, `blocker`, `concentration` fast wirkungslos. Beispiel: `defPositioning` ×2 bringt +1,7 Punkte, `shotAccuracy` ×2 +16,4.
2. **Torhüter:** wichtigster Einzelplatz (×1,25: +9,3, ×0,75: −10,6), aber nur gut 60 % dessen, was die Anzeige verspricht; Ersatztorhüter statt Stammtorhüter −2,0 statt −8,5 (B20).
3. **Spezialisten** (gleiche Summe der Werte): im Sturm lohnen Schütze (+4,4) und Läufer (+2,8), Defensiv- (−4,0) und Kraftstürmer (−2,0) kosten; in der Abwehr ist das Profil egal (±0,8). Abwehrwerte wirken insgesamt kaum (B21).
4. **Plätze:** Ein Star in Sturmreihe 1 bringt +5,9 (Anzeige 3,1), ein Schwachpunkt kostet −3,1; Reihe 4 und Paar 3 ±1. Verteidiger 1: +3,5 / −1,5.
5. **Aufstellung:** Eiszeit steiler oder flacher ±1,6–1,8; Reihen umgedreht −4,6; Beste verteilt statt zusammen −1,7; Überzahl aus Reihe 3/4 −2,8; fremde Position in Reihe 1 −1,6 bis −2,3 (passt zur Anzeige). Auto-Aufstellung setzt 2,8 % der Plätze fremd, nur bei Mangel – B14 erklärt, kein Handlungsbedarf.
6. **Positions-Faktoren** `C.POS_FIT_*`: über 1 belohnt die fremde Position (`POS_FIT_SIDE` ×1,25 = 1,21: +8,1, ×2: +37) – keine Obergrenze (zu B13).
7. **Trainer im Einzelspiel:** Regelplätze, Reaktion, Züge im Rauschen; `taktikfuchs` +1,6; `disziplinfanatiker` −0,8 Strafminuten ohne messbaren Sieg; `DISZ_COACH` wirkt wie beschrieben.
8. **Playoff** ändert für die Stärke nichts. **Grenzen:** kein Absturz, Überlegenheit wächst ohne Sprung (Feldspieler 200: 99 %, Torhüter 200: 74 %, Torhüter 1: 15 %).

**Urteil Phase 3:** *Gut:* Die Engine rechnet Stärke stetig und ohne Brüche; Plätze, Eiszeit und Aufstellung wirken in vernünftiger Größe. *Schlecht für die Mechanik:* Was der Manager sieht (Stärke, Spielerbewertung), und was im Spiel zählt, passt je Spielwert nicht zusammen – wer das weiß, kauft billig Schützen, Arbeiter und Torhüter mit Rebound- und Puckspiel und verkauft teure Abwehrspieler (Exploit, Phase 5). Abwehr ist im Spiel kaum etwas wert.

## Phase 4 – Taktik, Stein-Schere-Papier, B21

Laptop 14.12.2026 11:28–14:10 (911 Varianten, ≈ 4,4 Mio. Spiele) und Nachlauf 14:55–15:17 (27 Varianten, 0,54 Mio.); keine Fehler, keine Hänger. Geprüfte Seite eingespielt (90) und ohne taktikwechselnde Regeln; gepaart über die Rohdaten. Auswertung mit allen Matrizen: `engine-vollpruefung-daten/phase-4/auswertung.md`.

1. **Einzelne Optionen gegen das Feld** bewegen die Siegchance um höchstens ±4 Punkte (Tempo slow +3,3, netFront +3,0, leftWingLock +2,7; passive −4,1, slot −3,1). Eingespieltheit 0 kostet 4,2 Punkte.
2. **Stein-Schere-Papier greift innerhalb einer Einstellung nicht:** Tempo slow, Intensität aggressive, Angriffszone netFront und Forecheck leftWingLock/1-3-1 schlagen jede andere Option. **Echte Konter gibt es über Kreuz:** Angriffszone gegen Abwehrzone (slot schlägt Mann 55 %, verliert gegen Zone 47 %; cycle verliert gegen Mann 46 %), Spielaufbau gegen Forecheck (stretch gegen 2-1-2 57 %, gegen 1-3-1 46 %), Zoneneintritt controlled gegen 1-3-1 43 %.
3. **Die beste Kombination aller Einstellungen bringt +15,2 Punkte** (Gegentore −1,0 je Spiel), die schlechteste −14,9 – so viel wie fast ein ganzer Stärkepunkt; beide Seiten mit der besten: 50 : 50 (B22).
4. **Ohne Wirkung:** Abwehrzone, Gap und Härte für sich, Über- und Unterzahlformation (alle ±1,5), Kapitän, Coaching-Regeln im Einzelspiel; 119 von 162 Taktik-Tabellenwerten (B23). Hebel sind nur die Schussschwellen je Angriffszone (`THR_point`, `THR_slot`, `THR_netFront`, `K08_TACTIC.cycle.0`).
5. **B21 – Ursache gefunden:** Die Abwehr senkt nur die Zahl der Gegnerschüsse (Profil ×1,25: −16 %), nie deren Trefferquote; der Angriff wirkt auf beides. Die Duellregeln (`LOSE_PTS`, `MAX_DEF_WINS`, `T_LOSE`) ändern das nicht (Wert des Profils bleibt +5–6), sie senken nur das Torniveau. **Abnahmetest** (gleiche Gesamtstärke, Profile über Kreuz): heute **40 : 60** gegen das Abwehr-Team. Nur über Regler (`SHOT_DANGER` ↑, `K_G` ↓) höchstens 46 % – bei 11 Toren je Spiel und flacherer Stärkekurve. Es braucht den Bedrängnis-Effekt in der Torchance (Engine-Änderung).
6. **Checking-Reihe** gegen die Top-Reihe kostet 3,1 Punkte (passt zu B21).
7. **Nebenbefunde:** Eingespieltheit 100 schlechter als 90 (−1,0 ± 0,8, B24); `K08.TEMPO.*` = 0 lässt die Uhr stehen (B13); Verlängerungsstil nicht wählbar (I-52).

**Urteil Phase 4:** *Gut:* Taktik wirkt spürbar, aber im Einzelnen maßvoll; Konter über Kreuz sind echt und sauber (gespiegelt 100). *Schlecht für die Mechanik:* Es gibt eine Taktik, die immer am besten ist (+15 Punkte) – ein Exploit, den die KI nicht nutzt; die Hälfte der Wahlmöglichkeiten bewirkt nichts; die Abwehr kann ein Spiel nicht gewinnen, solange sie nicht auf die Schussqualität wirkt.

**B21-Prototyp „Bedrängnis“ (separater Chat, Zweig `b21-bedraengnis` 0ab1e3c, nicht gemergt; Bericht `docs/b21-prototyp.md`, Rückmeldung `claude/b21-rueckmeldung.md`, 14.12.2026):** Der Verteidiger, der den Schützen deckt (`K08_COVER`), senkt dessen Torchance: Faktor `exp(−PRESS_K × (Verteidiger − Schütze) / 20)` mit Verteidiger = `defPositioning` 0,4 / `stickChecking` 0,3 / `anticipation` 0,3, Schütze = `puckHandling` 0,5 / `agility` 0,5; hinter Schalter, aus = bitgleich (Fingerabdruck gleich, zweimal).

| Einstellung | Abwehr-Team gewinnt (Abnahmetest) | Favorit +1 | Tore | 10+-Spiele | Wert Abwehr-Profil | Wert Torschuss |
|---|---|---|---|---|---|---|
| heute | 40,4 % | 68,4 % | 6,61 | 14,8 % | +6,4 | +6,9 |
| `PRESS_K` 0,14 | 49,2 % | 71,7 % | 6,38 | 12,9 % | +11,5 | +5,9 |
| **`PRESS_K` 0,14 + `THR` 0,68** | **50,0 %** | **71,5 %** | **6,59** | **14,8 %** | – | – |

- **Der Ansatz trägt:** Abnahmetest ausgeglichen bei gleichem Torniveau; das Gewicht verschiebt sich wie gewollt (Abwehr-Profil +6 → +12, Torschuss +6,9 → +5,9).
- **Preis:** Stärkekurve steiler (Favorit +1 68,4 → 71,5 %, `THR` holt das nicht zurück; möglicher Hebel `K_G`, nicht gemessen). `THR` ist heikel (B15). Nicht geprüft: Liga 2/3, Saisonstart, KI-Kader und Markt.
- **Folge für die Prüfung:** Mit Bedrängnis wirken `defPositioning`, `stickChecking`, `anticipation` deutlich stärker – die Preise je Spielwert aus Phase 3 (B19) gelten nur für den Stand ohne B21; B19/B20 im selben Paket neu messen. Ebenso verschieben sich voraussichtlich die Abwehr-Ergebnisse von Phase 4 (Abwehrtaktiken, Checking-Reihe).

## Befundtabelle (alle Phasen)

| Nr. | Phase | Schwere | Betrifft | Befund mit konkretem Beispiel | Beleg | Vorschlag mit Trade-off | Sicherheit | P-12 |
|---|---|---|---|---|---|---|---|---|
| B1 | 1 | wichtig | Torhüter raus, Schuss (`engine/k08/play.ts`) | Liegt eine Mannschaft hinten und nimmt den Torhüter raus, rechnet ein Schuss des Gegners aufs Tor trotzdem gegen die Werte des Torhüters auf der Bank: 57–58 % dieser Schüsse werden „gehalten“. Beispiel: 2.030 Spiele, 856 gehaltene Schüsse aufs leere Tor, 586 Tore. „Torhüter raus“ ist dadurch viel billiger als es sein darf; die Parade zählt niemandem (Statistik B6). | `diagnose.ts` Welt 2026/2027/2028 je 2.030 Spiele: Anteil gehalten 0,57 / 0,57 / 0,58; Code `play.ts` Z. 199–218 (`chance(gv …)` auch bei `pulled`, `saves` nur ohne `pulled`) | (a) Schuss aufs Tor bei gezogenem Torhüter ist ein Tor; Abschluss kann weiter vorbeigehen oder geblockt werden. Trade-off: ohne weitere Anpassung rund +0,4 Tore je Spiel im Schnitt aller Spiele (856 gehaltene Schüsse in 2.030 Spielen), Tore ins leere Tor steigen deutlich; `PULL1/PULL2/EN_*` danach in Phase 2 neu messen. (b) Eigener Abschluss „aufs leere Tor“ mit Treffer nach Schussgenauigkeit statt Torhüterwerten – realistischer, aber ein zusätzlicher Weg im Code. Empfehlung (a), folgt Ursache und Wirkung. | gemessen und bestätigt | nein |
| B2 | 1 | wichtig | Teamklima (`flow/matchday.ts` → `climate`) | Das Teamklima wird vor jedem Spiel berechnet (`teamClimate`) und übergeben, die K-08-Engine liest es nie. In der alten Engine verschob es die Tagesform; die P-12-Bauanleitung (b1 „Kabinenstimmung“) geht davon aus, dass es genutzt wird. | Lesezähler: Feld `climate` in 3.000+ Spielen mit allen Wahlmöglichkeiten nie gelesen; Code: kein Zugriff in `engine/k08/`; Doku `docs/p12-bauanleitung.md` Z. 44, `changelog-archiv.md` Z. 506 | (a) Engine liest das Klima mit klarer Wirkung (z. B. auf die Spielmoral) – P-12 baut b1 darauf. (b) Übergabe streichen, P-12 b1 entscheidet neu, wo die Kabinenstimmung wirkt. Trade-off: (a) eine Größe mehr im Spiel, (b) Kabinenstimmung wirkt nur über Moral. | gemessen (Lesezähler), am Code hergeleitet | **ja** |
| B3 | 1 | wichtig | Trainer (`flow/matchday.ts` → `coach`) | Zwei Trainerwerte werden berechnet und übergeben, aber nie gelesen: `penaltyFactor` (Disziplin des Cheftrainers, Zug „Disziplinfanatiker“ beim übrigen Stab) und `matchupSkill`. Ein Manager, der einen disziplinierten Trainer holt, bekommt dafür keine Strafe weniger. Der Zug „Disziplinfanatiker“ des Cheftrainers wirkt dagegen über `coach.traits` (`K08.DISZ_COACH`). | Lesezähler (Variante „trainer“ mit `penaltyFactor` 0,5, `matchupSkill` 1); Code `matchday.ts` Z. 140–143, `rules.ts` Z. 28/73 nur Standardwert | Je Wert: in der Engine wirken lassen (Disziplin → Strafen, Matchup-Stärke → Matchups) oder Berechnung streichen. Trade-off: Wirken = mehr Gewicht für Personalentscheidungen; Streichen = Anzeige im Spiel muss angepasst werden. | gemessen (Lesezähler), am Code hergeleitet | nein |
| B4 | 1 | klein | Stellschrauben ohne Wirkung | `K08.AST_FILL` nie erreicht (`AST_VIS` = true); `K08.CHECK_BONUS` nie erreicht (Schalter `shutdown` wird nie eingeschaltet); `K08.OT_STYLE` vorsichtig/offensiv unerreichbar, weil das Taktikfeld `ot` im Datenformat fehlt; `K08.OT_STYLE_OPP` damit wirkungslos. | Lesezähler; Code `game.ts` Z. 245, 361, 607, 651 | Streichen oder den Weg schaffen (z. B. Verlängerungsstil als Taktikfeld). Einstufung „tot“ in Phase 2. | gemessen (Lesezähler), am Code hergeleitet | nein |
| B5 | 1 | klein | Spieluhr (`game.ts` `tick`, `play`) | Die letzte Szene eines Drittels läuft über 20:00 hinaus und zählt als Spielzeit; die reguläre Spielzeit endet im Median bei 60:03 (90 % der Spiele über 60:00, höchstens 60:33). Eiszeit, Tank und Momentum zählen diese Sekunden mit. | `diagnose.ts`: Median +3 s, 90-%-Wert +8 s, Max +33 s (zwei Welten); Buchhaltung: Torhüter-Eiszeit > Spieldauer in 51 % | Szenenzeit am Drittelende kappen. Trade-off: Tank und Eiszeit sinken minimal (< 1 %), keine Neueichung nötig. | gemessen und bestätigt | nein |
| B6 | 1 | klein | Statistik Schüsse/Paraden | Torhüter-Paraden + Gegentore weichen in 14 % der Seiten um ±1–2 von den gegnerischen Schüssen aufs Tor ab (Folge von B1); Tore ins leere Tor aus Aufbau und Konter zählen keinen Schuss (≈ 1 % aller Tore: Torschütze ohne Schuss). Folge: angezeigte Fangquote und Schussstatistik leicht falsch; die Torhüter-Form (P-22) rechnet mit Gegentoren und ist nicht betroffen. | `diagnose.ts` 557/4.060 Seiten; 112–125 von 12.100–12.600 Toren | Mit B1 beheben; Tore ins leere Tor als Schuss aufs Tor zählen. Trade-off: keiner. | gemessen und bestätigt | nein |
| B7 | 1 | klein | Ligaformat (`input.format`) | Die Engine liest das Format der Liga nicht; Verlängerung (5 min, 3 gegen 3, Penaltyschießen) und Playoff-Verlängerung (20 min) stehen fest in `K08.OT_MIN` bzw. im Code – ein zweiter Ort für dieselbe Regel. Heute ohne Folge, weil alle Ligen dasselbe Format haben. | Lesezähler: `format.*` nie gelesen; `data/leagueSystem.ts` Z. 18–19 | Engine liest Dauer, Spielerzahl und Penaltyschießen aus dem Format; `K08.OT_MIN` entfällt. Trade-off: keiner im Spiel; nötig vor weiteren Ländern (Leitplanke). | gemessen (Lesezähler), am Code hergeleitet | nein |
| B8 | 1 | klein | Schutz gegen ungültige Aufstellung | Pläne mit nur zwei Sturmreihen oder leeren Reihen führen zum Absturz (`TypeError`), statt mit Meldung abzubrechen wie bei fehlendem Torhüter. Das Datenformat verbietet sie; ob der Eingabeweg sie durchlässt, prüft Phase 5. | Grenzfälle `zwei-reihen`, `reihen-leer`: 300/300 Abbrüche | Prüfung am Eingang der Engine wie bei fehlenden Spielern. Trade-off: keiner. | gemessen | nein |
| B9 | 1 | klein | Tank bei Fitness 0 | Mit Fitness 0 fällt der Tank im Spiel unter 0. Ob Fitness 0 im Spiel erreichbar ist, klärt Phase 6. | Grenzfall `fitness-0`: 300/300 | Tank bei 0 begrenzen (Regel, keine Hilfsgröße). | gemessen | nein |
| B10 | 1 | klein | Würfeltabelle (O-45) | Der Stempel `engineStand` umfasst `config/k08.ts`, `config/playerState.ts`, `config/condition.ts` nicht; nach einer Parameteränderung an der Engine meldet `check:full` keine veraltete Tabelle. Inhalt aktuell (neu geeicht = gleich). | `scripts/simlab-lib.ts` Z. 29; Eichung 13.12.2026 identisch | Dateien in den Stempel aufnehmen. Trade-off: öfter neu eichen (2–5 min). | am Code hergeleitet, gemessen | nein |
| B11 | 1 | klein | Inventur der Stellschrauben | `scripts/stellschrauben-inventur.ts` zählt nur Schlüssel in Großbuchstaben; die Taktik- und Mechaniktabellen `K08_*` (z. B. `K08_TACTIC`, `K08_BO_FC`) und Schalter fehlen – 96 spielrelevante Stellschrauben. | Abgleich `scripts/t12/listen.ts` | Tabellen mit klein geschriebenen Schlüsseln als eine Stellschraube zählen. Trade-off: keiner. | am Code hergeleitet | nein |
| B12 | 2 | klein | Schichtwechsel (`K08.SHIFTS`, `engine/k08/game.ts` Z. 231/238) | Schalter aus (Reihe je Spielzug neu statt Schicht von 45/50 s) ändert Siegchance und Tore nicht nachweisbar. Beispiel: Reihe 1 mit 35 % Eiszeit steht in beiden Fällen 35 % der Zeit auf dem Eis; Müdigkeit (`tankTime`) und Erholung rechnen in Sekunden, die Stückelung ist egal. Der Aus-Pfad ist laut Kommentar der alte Prototyp. | Block 1, Variante `SHIFTS` aus, gepaart gegen Basis 20.000 Spiele | Schalter und Prototyp-Pfad streichen. Trade-off: keiner im Spiel; Bestätigung in Block 3 nötig. | gemessen, **in Block 3 bestätigt** | nein |
| B13 | 2 | klein | Schutz gegen unsinnige Stellschrauben | `K08.QUIET` = 0 teilt in `play.ts` Z. 191 durch null (erwartete Gegentore NaN, Ergebnis richtig); `K08.TSCALE` ≤ 0 lässt die Spieluhr stehen, das Spiel endet nie. | Block 1, Extremleiter (Wert 0, −Wert) | Test „größer 0“ für Teiler und Zeitwerte. Trade-off: keiner. | gemessen | nein |
| B14 | 2 | klein | Auto-Aufstellung `LINEUP.OFF_POSITION_MARGIN` (`lineup/lineup.ts` Z. 90) | Von 20 bis 2.000 identische Ergebnisse, 0–15 nicht nachweisbar anders: der Vorsprung der Stammposition entscheidet fast nie. | Block 1, Leiter `LINEUP` mit Neuaufbau der Mannschaften | In Phase 3 klären, ob nötig; sonst streichen. | gemessen, vorläufig | nein |
| B15 | 2 | wichtig | Torniveau (`K08.THR`, `K08.TSCALE`, `K08.T_CLEAR`) | Die Wirkung ist schief: −25 % hebt die Tore um 1,8–2,3 und die Spiele mit 10+ Toren um 20–25 Punkte, +25 % senkt die Tore nur um 1,0–1,5. Kleine Änderungen nach unten kippen das Spiel in Torfestivals. | Block 1, fein/grob/Leiter je Wert | Als „heikel“ kennzeichnen (Doku, Kommentar), Kalibrierung Liga 1 über diese Werte. Trade-off: keiner. | gemessen, **in Block 3 bestätigt** (auch Liga 3, Saisonstart; THR+TSCALE verstärken sich) | nein |
| B16 | 2 | wichtig | Verlängerung 3 gegen 3 (`engine/k08`, Verlängerung) | Stärke wirkt in der Verlängerung kaum: Favorit +0,5–1,5 gewinnt regulär 66 %, im Penaltyschießen 60 %, in der Verlängerung ≈ 52 % (+1,5–2,5: 81 / 71–76 / ≈ 55 %). Kein Heimvorteil. Keine Stellschraube hebt den Favoriten dort über 3 Punkte; `OT_CLUTCH`, `OT_PICK_NOISE`, `SO_GOALIE_W`, `K08_W.OT/OT_D/SO` ohne messbare Wirkung. | Block 3 B: 1.543 Verlängerungsspiele je Variante, bis 60:00 bitgleich gepaart; Basen 20.000 und 40.000 Spiele | Fachlich entscheiden: Glück in der Verlängerung gewollt? Wenn nein, in I-52 (Verlängerungsstil) bzw. K-03 Stärke in der Verlängerung wirken lassen und Werte ohne Wirkung aufräumen. Trade-off: mehr Glück = mehr Spannung, weniger Lohn für den besseren Kader. | gemessen | ja (bei Umbau) |
| B17 | 2 | klein | Heimvorteil an zwei Stellen (`K08.HOME_K` × Heimvorteil, `game.ts` Z. 324; Rückfall `C.HOME`) | `HOME_K` ×2 mit halbem Heimvorteil ergibt bitgleiche Spiele (5.000 von 5.000) – zwei Regler für eine Wirkung; dazu der Rückfallwert `C.HOME`, wenn kein Heimvorteil übergeben wird. | Block 3 D | Den Faktor in die Heimvorteil-Formel ziehen (ein Ort), Rückfall prüfen. Trade-off: keiner. | gemessen | nein (reiner Umbau) |
| B18 | 2 | klein | Feste Zahlen in der Spiellogik (`engine/k08/play.ts` Z. 142–219) | Torwahrscheinlichkeit je Schuss höchstens 0,6; Untergrenze 0,3 für die Faktoren Schusskraft, Nervenstärke, Beweglichkeit, Blocken; Fang-/Stockhand 0,2–0,8; Bezugswert 140. Sie erzeugen die Plateaus der Extremleitern; im Einstellbereich greifen sie selten. | Block 1–3 Extremleitern, Code | Benannt nach `config/k08.ts` (aufräumen); mit O-50 klären, ob ein Deckel eine Hilfsgröße ist. Trade-off: keiner beim Umzug; Wegfall eines Deckels ändert das Spiel. | Code + gemessen | nein (Umzug) |
| B19 | 3 | wichtig | Angezeigte Stärke gegen Engine (`base/ratings.ts` `overall`, Gewichte je Position; Engine-Gewichte `K08_*`) | Je Spielwert stark verschieden bewertet: `shotAccuracy`, `workRate` 2–2,5× mehr wert als angezeigt; `agility`, `discipline`, Torhüter-`puckPlaying`/`reboundControl` wirken, zählen in der Anzeige aber nicht; `passing`, `defPositioning`, Torhüter-`positioning` zählen 5× mehr, als sie wirken. Folge: Kader-, Markt- und KI-Entscheidungen nach der Anzeige liegen daneben; Exploit über billige Spieler mit „unsichtbaren“ Werten. | Phase 3 A, 29 Werte × 8 Stufen, je 10.000 Spiele, gepaart; Anzeige-Änderung je Mannschaft gerechnet | Für jeden Wert entscheiden, wer recht hat: Anzeige an die Engine angleichen (`overall`), oder Engine so ändern, dass der Wert wirkt wie gedacht (siehe B21). Trade-off: Anzeige angleichen ist billig, ändert aber Marktwerte und KI; Engine ändern kostet Kalibrierung. | gemessen (gilt nur ohne B21-Bedrängnis) | ja |
| B20 | 3 | wichtig | Torhüter in der Mannschaftsstärke (`lineup/lineup.ts` `lineupStrength`, Feldspieler : Torhüter = 3 : 1) | Der Torhüter zählt in der Anzeige deutlich mehr, als er im Spiel wirkt: Torhüter ×1,25 +9,3 statt +14,8, Ersatztorhüter −2,0 statt −8,5; zusammen mit B19 (falsche Torhüter-Gewichte). | Phase 3 B/C | Gewicht 3 : 1 und Torhüter-Gewichte zusammen mit B19 neu messen und setzen. Trade-off: wie B19. | gemessen | ja |
| B21 | 3 | wichtig | Abwehrwerte im Spiel (`defPositioning`, `anticipation`, Abwehr-Spezialisten) | Abwehr wirkt kaum: `defPositioning` ×2 +1,7, `anticipation` ×2 +1,4 (zum Vergleich `shotAccuracy` ×2 +16,4); Abwehr-Profil in der Abwehr ±0,8, Defensivstürmer −4,0. Angriff entscheidet das Spiel fast allein. | Phase 3 A/B | Ursache in Phase 4 (Taktik offensiv/defensiv) mitprüfen, dann Konzept: Abwehrwerte im Duell stärker wirken lassen. Trade-off: mehr Wirkung der Abwehr senkt das Torniveau (Kalibrierung über B15). | gemessen; **Prototyp gemessen** (Bedrängnis `PRESS_K` 0,14 + `THR` 0,68: Abnahmetest 50,0 %, Tore 6,59, Favorit +1 71,5 %; `docs/b21-prototyp.md`) | ja |
| B22 | 4 | wichtig | Taktik ohne Konter (`config/k08.ts` Taktik-Tabellen, `engine/k08`) | Vier Einstellungen haben eine dominante Option (Tempo slow, Intensität aggressive, Angriffszone netFront, Forecheck leftWingLock/1-3-1); zusammen mit den besten übrigen bringt die Kombination +15,2 Punkte Siegchance gegen das Feld, die schlechteste −14,9. KI-Teams spielen sie nicht – der Manager gewinnt allein durch die Wahl fast einen Stärkepunkt. | Phase 4 A/B, Nachlauf T (je 20.000 Spiele) | Jeder Option einen Nachteil und einen Konter geben (Stein-Schere-Papier je Einstellung), Kalibrierung über Matrizen; KI wählt nach Gegner. Trade-off: mehr Tiefe, aber neue Kalibrierung der Taktik-Tabellen. | gemessen | ja |
| B23 | 4 | mittel | Wahlen ohne Wirkung (Abwehrzone, Gap, Härte, Über-/Unterzahlformation, Kapitän; 119 von 162 Taktik-Tabellenwerten) | Die Wahl ändert die Siegchance um weniger als die Messgenauigkeit; der Manager trifft Entscheidungen ohne Folge. | Phase 4 A/B/D/E | Je Wahl entscheiden: wirksam machen (mit B22) oder streichen; tote Tabellenwerte aufräumen. Trade-off: Streichen vereinfacht, nimmt aber Spieltiefe. | gemessen | ja (bei Umbau) |
| B24 | 4 | klein | Eingespieltheit über 90 (`FAM_DZ_MAX` 1,2, `play.ts` Z. 80) | Eingespieltheit 100 schneidet schlechter ab als 90 (−1,0 ± 0,8); oberhalb 88 ist der Abwehr-Faktor gedeckelt, die Risiken der Abwehrzone steigen weiter. | Phase 4 A | In Phase 5 bestätigen; wenn bestätigt, Wirkung oberhalb des Deckels prüfen. | gemessen, unsicher | – |
