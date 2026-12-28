# T-14 Messgrößen – Mechaniken und Größen zum Überwachen (A-138)

Stand 28.12.2026: alle sechs Blöcke mit Matthias entschieden, 77 Größen mit Ampel, dazu 2 für Taktik im Labor. Zielwerte folgen in A-140, die Umsetzung in `data/lab/analyse.ts` danach.

## Regeln

- Je Mechanik zwei bis drei Größen mit Ampel.
- Alle übrigen Kennzahlen bleiben als **Info** ohne Ziel und Ampel erhalten (Matthias 28.12.2026, gilt für alle Blöcke).
- Reine Regelprüfungen („0 Verstöße“) getrennt führen, sie melden sich nur bei einem Verstoß (Vorschlag Claude).

## Mechaniken

| Block | Mechaniken | Stand |
|---|---|---|
| 1 Spiel | Tore und Ergebnisse · Schüsse und Torhüter · Strafen und Überzahl · Scorer · Stärke und Siegchance · Taktik · Aufstellung und Spielzeiten (ergänzt von Matthias) | **entschieden** (15 Größen, dazu 2 für Taktik im Labor) |
| 2 Zustand | Ruhe im Verein · Moral und Form · Kabine · Fitness · Verletzungen | **entschieden** (13 Größen) |
| 3 Saison | Ausgeglichenheit · Playoffs und Meister · Auf-/Abstieg mit Auflagen · Saisonziel und Vorstand · Startwelt | **entschieden** (11 Größen) |
| 4 Kader und Markt | Kaderplanung · Preise · Gebote und Abschlüsse · Trainer und Personal · Nachwuchs und U23 | **entschieden** (14 Größen) |
| 5 Geld | Ergebnis und Konto · Sparstufen und Insolvenz · Schere arm/reich · Zuschauer · Sponsoren und Mäzen · Bauen | **entschieden** (17 Größen) |
| 6 Langzeit | Stärke-Drift · Spielerbestand · Dynastien | **entschieden** (7 Größen) |

## Block 1 – Spiel (Matthias 28.12.2026)

| Mechanik | Überwachen (Ampel) | Info |
|---|---|---|
| Tore und Ergebnisse | Tore je Spiel · Spiele mit 3+ Toren Unterschied · Spiele mit 10+ Toren (von Matthias ergänzt) | Ein-Tor-Spiele, Verlängerung, Penaltyschießen, 6+ Gegentore, Torhüterwechsel, Zu-null-Spiele |
| Schüsse und Torhüter | Schüsse aufs Tor · Fangquote | Schussversuche, Anteil aufs Tor, Blocks, Schussquote, Bullys |
| Strafen und Überzahl | Überzahl-Gelegenheiten · Überzahlquote | kleine Strafen, Anteil Überzahltore |
| Scorer | Ø Punkte der Top 10 · Anteil der Tore von Verteidigern | Topscorer, 50+/40+ Punkte, Torjäger, 20+ Tore, bester Verteidiger, Vorlagen je Tor |
| Stärke und Siegchance | Siegchance bei +1 · bei +3 Stärkepunkten · Heimsiege | – |
| Taktik (nur Spiel-Labor, nach Engine-Änderungen) | größter Vorteil einer Taktik gegen eine andere · Taktiken ohne Konter (E2.17) | – |
| Aufstellung und Spielzeiten | Eiszeit Stürmer Ø Top 3 · Eiszeit Verteidiger Ø Top 3 · Spiele mit Platzhaltern wegen Personalmangels (bisher ohne Ziel, `schicht3.md` A34) | Eiszeit-Mediane (ohne Ziel, E2.39), Tore je Reihe |

**Gegenprobe** (8 Läufe S4-L2, S5-L1 bis L3, S5-L5 bis L8, noch ohne „10+ Tore“ und Eiszeit): Die Zeilen, die Info werden, waren 48-mal rot; jedes Mal war in derselben Liga mindestens eine behaltene Größe derselben Mechanik gelb oder rot. Doppelte Messung, Zusammenhang über die Läufe und Ligen: Schussquote/Fangquote −1,0, kleine Strafen/Überzahl-Gelegenheiten 1,0, Top 10/50+ Punkte 0,98, Tore/10+ Tore 0,99.

**Für A-140 vormerken:** Bei 4 Welten schwanken die Überzahl-Gelegenheiten stärker als das halbe Band (Liga 1 ± 0,39 bei Band 2,8–3,5): Band oder Umfang anpassen. Der Ersatztorhüter der KI spielt fest jedes vierte Hauptrundenspiel (`LOAD.BACKUP_EVERY`), braucht also keine eigene Größe.

**Lücke:** Ob die KI ihre Besten aufstellt, misst keine Kennzahl. Als Test prüfen statt mit einer Ampel (zu A-141/A-97).

## Block 2 – Zustand (Matthias 28.12.2026)

| Mechanik | Überwachen (Ampel) | Info |
|---|---|---|
| Ruhe im Verein | Kippende Vereine je Liga und Saison · nach einer Krise keine neue oder höchstens halb so schwere (alle Ligen) · Euphorie-Phasen ab **60 Spielwochen, höchstens 10 %** (Matthias; vorher ab 40 höchstens 10 %, ab 60 höchstens 5 %) | Krisenrisiko gut gebauter Vereine, Krisen ab 40/60 Wochen, Zahl der Euphorie-Phasen, Euphorie ab 40 Wochen |
| Moral und Form | Vereine mit Moral-Hochphase (≥ 75 über 8 Spiele) · Team-Spieltage mit Top-Zustand (≥ +0,6) · Drift der Moral · Drift der Form zum Saisonstart (beide von Matthias ergänzt) | Moral und Form zum Saisonstart (Höhe) |
| Kabine | Feindschaften je Verein · Vereins-Saisons mit zwei Lagern | beste Freunde, extreme Stimmung, Median der Stimmung, Anlässe, Fanlieblinge, Unruhestifter |
| Fitness | Fitness am Spieltag · Aufgestellte mit Frische im roten Bereich | Frische, Zuspitzen, Kondition im März, Geld für Diagnostik/Kurzlager/Klinik, Vielspieler und deren Frische |
| Verletzungen | Verletzungen je Team und Saison · Spieltage mit vier und mehr Verletzten | Verletzte gleichzeitig |

**Zur Euphorie:** 60 Spielwochen von Matthias bestätigt. S5-L6 bis L8 (L1/L2/L3): 10,5/7,0/8,0 · 17,0/7,3/7,4 · 10,1/9,6/10,7 %. Je Liga und Lauf nur etwa 160 bis 330 Phasen: In A-140 prüfen, ob alle Ligen zusammen gezählt werden.

**Gegenprobe zum ersten Vorschlag mit Euphorie ab 40 Wochen** (7 Läufe S4-L2, S5-L2, S5-L3, S5-L5 bis L8; heutige Zielzeilen aus `schicht3.md`): Die Zeilen, die Info würden, waren 24-mal rot (Euphorie ab 60 Wochen 18, Zuspitzen 6); jedes Mal war eine behaltene Größe derselben Mechanik in derselben Liga gelb oder rot.

## Block 3 – Saison (Matthias 28.12.2026)

| Mechanik | Überwachen (Ampel) | Info |
|---|---|---|
| Ausgeglichenheit | Top 4 gegen Bottom 4 · Saisons mit Schlusslicht ab 0,7 Punkten je Spiel · Saisons mit Ausreißer-Serie | Punkte je Spiel Erster minus Letzter, längste Niederlagenserie (Ø), Anteil Verlängerung Top 4 gegen Bottom 4 |
| Playoffs und Meister | Serien, die der schlechter Platzierte gewinnt · Hauptrunden-Erster wird Meister | Pre-Playoffs; verschiedene Meister → Block 6 Dynastien |
| Auf-/Abstieg mit Auflagen | Aufsteiger hält die Klasse · Neulinge aus der Regionalliga: Punkte je Spiel | Meister ohne Lizenz, Strafen Halle, Strafen Akademie |
| Saisonziel und Vorstand | Vereine, die ihr Ziel erreichen · Vereine in Jobgefahr | Saisonziel unter dem Planziel, Vertrauensabzug (Ø), Vereine mit 6+ Punkten Abzug (aus „Kader und Markt“) |
| Startwelt (nur bewerten, wenn sich die Startwelt ändert) | schwächster Verein, schlechteste Welt · Gehaltsrahmen reichster zu ärmstem Verein | schwächster Verein (Ø), derselbe Verein wird Letzter |

**Gegenprobe** (8 Läufe S4-L2 bis S5-L8): Die Zeilen, die Info würden, waren 4-mal rot. Pre-Playoffs (1) durch die Playoff-Serien abgedeckt. **Nicht abgedeckt:** „derselbe Verein wird Letzter“ in Liga 3 (3-mal, 75 % = 3 von 4 Welten; Schritte von 25 Punkten, mit 4 Welten nicht auflösbar). Das Schlusslicht in Liga 1 war 5-mal rot, ohne dass eine andere Größe der Mechanik rot war (2-mal waren alle grün); deshalb bleibt es.

## Block 4 – Kader und Markt (Matthias 28.12.2026)

| Mechanik | Überwachen (Ampel) | Info |
|---|---|---|
| Kaderplanung | Vereine über 105 % des Spielerbudgets am 1. September · belegte Plätze am 1. September · Saisons mit abgehängtem Verein | Budgetnutzung am 31. Juli und der vier Reichsten (1. September → Block 5, Matthias), 105 % des Gehaltsrahmens, Ziel gesenkt, Kaderstärke gegen Plan, Kadergröße, Gerüst, Tabellenplatz gegen Budgetrang, Austausche, Auf-/Absteiger-Kader, Geld ohne Verwendung, zugeteilte Spieler |
| Preise | Preis Stärke 9 gegen Spielerbudget · Preisabstand der Spielergruppen (Stärke 11) · Punkte für 15 % mehr Spielerbudget | übrige Preiszeilen je Stärke und Position, Abschluss ÷ Basispreis, Abschlüsse unter 80 %, Torhüter je € |
| Gebote und Abschlüsse | Zusagen über dem doppelten Marktpreis · Neuzugänge ab Stärke 12 mit mindestens zwei Bietern · Spieler ab Stärke 9, die nach einer Saison ohne Verein zurückkommen | Neuzugänge je Verein, Zusagen 25 % über Marktpreis, Verträge über 20 % des Budgets, verfallene Gebote, Stichtage ohne Zusage, Abschlüsse je Gebot |
| Trainer und Personal | Trainerwechsel je Liga und Saison (bisher ohne Ziel) · höchstes Trainergehalt (neu als Zielzeile, heute nur in den Extremwerten) | Gründe der Wechsel, Abfindungen |
| Nachwuchs und U23 | Eigengewächse unter den 18 Feldspielern (bisher Info) · Pflichtplätze leer oder mit Platzhalter (bisher Info) · Vereine mit Ausbau und Kürzung im Nachwuchs binnen zwei Jahren | übrige Zeilen „K-18 Jugend“ |

In andere Blöcke: Sponsoren, Mäzen, Sparstufen, Anträge, Kontountergrenze → 5; Dynastien, Meister, Spielerbestand, Wechsel in tiefere Ligen → 6. Zeilen „0 Verstöße“ → Regelprüfungen.

**Gegenprobe** (7 Läufe S5-L1 bis L3, S5-L5 bis L8; S4-L2 kennt die Zeilen noch nicht): Die Zeilen, die Info würden, waren 13-mal rot, davon 3-mal nicht abgedeckt: Gerüst Liga 1 in S5-L2 (78 %, nach dem heutigen Ziel ab 70 grün), Tabellenplatz gegen Budgetrang Liga 1 in S5-L3, Torhüter je € in S5-L1 (nur 1 Welt × 5 Saisons).

## Block 5 – Geld (Matthias 28.12.2026; Budgetnutzung und Top 4 gegen Bottom 4 von ihm ergänzt)

| Mechanik | Überwachen (Ampel) | Info |
|---|---|---|
| Ergebnis und Konto (vier Größen) | Spielerbudget genutzt am 1. September · Konto der vier Reichsten vom Umsatz · dessen Änderung über fünf Saisons · Vereine mit Verlust | Jahresüberschuss, Konto (Median), Konto gegen Finanzplan, Geld der ganzen Liga, reich und erfolglos, Personalkosten-Anteil, Gehaltsrahmen, alle Zeilen „geplant ÷ gebucht“ |
| Sparstufen und Insolvenz | Vereinsmonate in Sparstufe 2+ · Vereine mit Konto im Minus am Saisonende · Absteiger in Sparstufe 2+ im ersten Jahr (O-131) | Sparstufe 1+, Kontountergrenze, Sanierung, Transfersperre, Vereine ohne neue Talente; Insolvenzen und Zwangsabstiege → Regelprüfungen (melden sich über 1 je Welt und 10 Saisons) |
| Schere arm/reich (vier Größen) | Etat reichster zu ärmstem Verein · Spielergehälter reichster zu ärmstem Verein · Einnahmen Top 4 gegen Bottom 4 (`kmScissors`, bisher nur Liga 1, künftig alle Ligen, Liga 3 je Staffel) · Spreizung der Etats über die Jahre | Spreizung der Gehälter, Einnahmen des reichsten Vereins |
| Zuschauer | Auslastung · Heimspiele mit abgewiesenen Fans (neu, Feld `abgewiesen` in den Rohdaten) | – |
| Sponsoren und Mäzen | Sponsorenboni geplant ÷ gebucht · Mäzen steigt aus | Sponsorenfaktor, Mäzenvereine in Sparstufe 2 |
| Bauen | Bauausgaben vom Umsatz (neu) · höchster Unterhalt des Geländes gegen den Gehaltsrahmen (neu, `lab/grounds.ts`; Konzept K-19: höchstens 10 %) | Prestige, Rückstand, Vertrauensabzug, Statuen, Legenden |

## Block 6 – Langzeit (Matthias 28.12.2026)

| Mechanik | Überwachen (Ampel) | Info |
|---|---|---|
| Stärke-Drift | Drift je Liga · Drift der ganzen Welt | – |
| Spielerbestand | Spieler der Stärke 11–12 · Spieler ab Stärke 13 (letzte Saison ÷ Saison 3) · Ø Alter der Vertragsspieler (bisher nur in `check:full`, Band 25,5–28,5) | Stärke 7–8 und 9–10, Positionen, Nationen, Altersgruppen, Wechsel in tiefere Ligen |
| Dynastien | verschiedene Meister in 10 Saisons · Dynastien zugleich | – |

**Gegenprobe Block 5 und 6** (S4-L2 bis S5-L8, soweit die Zeile vorhanden war): Von den heutigen Zielzeilen, die Info würden, wäre nur „unter der Kontountergrenze: Saisons in Folge“ (S5-L3, 2,56 bei höchstens 2) im selben Bereich ganz ohne Hinweis geblieben; dazu Zeilen mit altem Ziel oder alter Definition (S4-L2 vor K-22, S5-L1 bis L5). Einschränkung: „Vereine mit Verlust“ ist seit S5-L1 in allen Ligen durchgehend gelb und deckt damit rechnerisch alles in seiner Mechanik ab. Deshalb bleibt die Änderung des Kontos der vier Reichsten als eigene Ampel (Liga 2 rot in S5-L3 und S5-L8, während die Höhe grün war).

**Top 4 gegen Bottom 4:** an den Einnahmen (ohne Zuschüsse) gemessen, nicht am Etat, weil sie die strukturelle Stärke eines Vereins zeigen und die Zeile dafür schon besteht. Liga 1 zuletzt 2,58, Ziel höchstens 2,3 (gelb in allen Läufen S5-L1 bis L8).

## Offen für A-140 (Ziele)

- Neue Ziele nötig: Platzhalter-Spiele, Trainerwechsel, höchstes Trainergehalt, Eigengewächse, Pflichtplätze, abgewiesene Fans, Bauausgaben, Unterhalt, Ø Alter, Einnahmen Top 4 gegen Bottom 4 in Liga 2 und 3.
- Dauerhaft gelb oder rot, Ziel oder Spiel ändern: Vereine mit Verlust, Einnahmen Top 4 gegen Bottom 4 Liga 1, Auslastung Liga 2 und 3, Scorer Liga 1.
- Zu grob für 4 Welten: Überzahl-Gelegenheiten, Euphorie ab 60 Wochen je Liga, Schlusslicht, Hauptrunden-Erster wird Meister, Aufsteiger hält die Klasse.
- Extremwerte mit eigenem Ziel vorschlagen (z. B. längste Krise, höchstes Trainergehalt).

# Ziele (A-140, Matthias 28.12.2026)

Grundlage je Größe: echte DEL-/DEL2-Werte (`t14-daten/statistik-del.md`, `saison-del.md`, Abgleich 2.247 Spiele) und die Läufe S4-L2 bis S5-L8. Liga 3 ohne eigene Oberliga-Daten: Ziel wie Liga 2. „Extrem“ = zusätzliches Ziel für einen Extremwert.

## Ziele Block 1 – Spiel

| Größe | Ziel (alle Ligen) | bisher | S5-L8 (L1/L2/L3) |
|---|---|---|---|
| Tore je Spiel | 5,7–6,3 | 5,7–6,4 | 6,16 / 6,07 / 5,93 |
| Spiele mit 3+ Toren Unterschied | 32–39 % | 33–39 | 33,4 / 32,4 / 32,2 |
| Spiele mit 10+ Toren | höchstens 10 % | gleich | 10,0 / 9,0 / 8,2 |
| Schüsse aufs Tor je Team | 27–31 | 28–30 / 30–32 | 27,8 / 27,5 / 28,5 |
| Fangquote | 89–91 % | 90,2–91 (L3 ab 90) | 89,3 / 89,4 / 90,0 |
| Überzahl-Gelegenheiten je Team | 2,8–3,6 | 2,8–3,5 / 3,1–3,5 | 3,38 / 3,48 / 3,57 |
| Überzahlquote | 18–22 % | L2 19–22 | 19,1 / 18,8 / 18,3 |
| Ø Punkte der Top 10 | 52–64 | 47–57 / 57–64 | 62,2 / 60,6 / 54,9 |
| Toranteil der Verteidiger | 14–19 % | 15–19 / 14–17,5 | 16,1 / 15,1 / 16,8 |
| Siegchance bei +1 | 63–67 % | 64–66 | 64,5 / 64,5 / 63,5 |
| Siegchance bei +3 | 84–88 % | 85–88 | 85,7 / 85,8 / 84,0 |
| Heimsiege | 54–60 % | L1 55–60 | 56,4 / 56,4 / 55,9 |
| Eiszeit Stürmer Top 3 | 21–24 min | 20–22 / 22–24 | 22,8 / 23,3 / 23,2 |
| Eiszeit Verteidiger Top 3 | 24–27 min | 24–26 / 24–28 | 25,9 / 26,0 / 25,9 |
| Spiele mit Platzhaltern je Team (52 Spiele) | höchstens 2 | ohne | 1,14 / 1,47 / 1,91 |
| Taktik (Labor): größter Vorteil gegen eine andere | höchstens 60 % Siegchance | 58 | 59 (`L2b/kreuz5.md`) |
| Taktik (Labor): Taktiken ohne Konter (überall ab 50 %) | keine | gleich | – |
| **Extrem:** Punkte des besten Scorers | 60–80 | 55–75 / 65–80 | 78,1 / 74,0 / 69,0 |

## Ziele Block 2 – Zustand

| Größe | Ziel | bisher | S5-L8 (L1/L2/L3) |
|---|---|---|---|
| Kippende Vereine je Saison (14 Vereine) | 0,5–2,5 | 1–2 | 0,73 / 1,59 / 2,18 |
| Nach einer Krise keine oder höchstens halb so schwere (alle Ligen) | mindestens 70 % (rot, bis Schicht 6 es löst) | gleich | 58,1 |
| Euphorie ab 60 Spielwochen, **alle Ligen zusammen** | höchstens 12 % | 5 % je Liga | 10,2 (je Liga 10,1 / 9,6 / 10,7) |
| **Extrem:** Krisen ab 60 Spielwochen (längste Krise zusätzlich anzeigen) | höchstens 5 % | gleich | 0 / 1,4 / 3,5 |
| Vereine mit Moral-Hochphase | 1,5–3,5 | 2–3 | 3,18 / 1,84 / 0,65 (L3 rot) |
| Spieltage mit Top-Zustand (≥ +0,6) | 2–10 % | höchstens 10 | 6,3 / 3,7 / 2,4 |
| Drift der Moral zum Saisonstart | ±3 Punkte | gleich | +1,3 / +1,2 / +1,9 |
| Drift der Form zum Saisonstart | ±1 Punkt | ±3 | +0,35 / −0,02 / +0,04 |
| Feindschaften je Verein | 1–2 | gleich | 1,2 / 1,4 / 1,65 |
| Vereins-Saisons mit zwei Lagern | 5–20 % | 7–21 | 8,6 / 10,1 / 8,7 |
| Fitness am Spieltag | 70–75 / 66–71 / 63–68 | 72–76 / 67,5–72 / 65–69 | 72,3 / 67,7 / 65,0 |
| Frische im roten Bereich | höchstens 8 % | 5 / 5 / 8 | 2,0 / 5,8 / 7,8 |
| Verletzungen je Team und Saison | 18–30 | 12–30 | 20,1 / 24,3 / 24,7 |
| Spieltage mit 4+ Verletzten | höchstens 13 % | 12 / 12 / 13 | 4,1 / 9,9 / 11,8 |

Verletzungen echt: VBG-Sportreport 2025, Eishockey (zwei höchste Ligen), Median je Team 40 (2021/22, Spanne 23–98) und 43 (2022/23, 18–86). Offen zu prüfen: ob unsere Zählung wie angenommen nur Verletzungen mit Ausfall enthält.

## Ziele Block 3 – Saison

| Größe | Ziel | bisher | S5-L8 (L1/L2/L3) |
|---|---|---|---|
| Top 4 gewinnen gegen Bottom 4 | 67–82 % | 70–80 / 66–80 | 80,3 / 77,3 / 72,5 |
| Saisons mit Schlusslicht ab 0,7 Punkten je Spiel | mindestens 70 % | gleich | 65,9 / 81,8 / 80,7 |
| **Extrem:** Saisons mit Rekord-Niederlagenserie (über 17 / 22 / 22) | höchstens 10 % | gleich | 4,5 / 0 / 1,1 |
| Playoff-Serien, die der schlechter Platzierte gewinnt | 22–38 % | 20–35 | 37,3 / 34,7 / 39,2 |
| Hauptrunden-Erster wird Meister | 20–55 % | 30–60 / 10–40 / 30–60 | 31,8 / 36,4 / 36,4 |
| Aufsteiger hält die Klasse | 50–80 % (L1), 65–95 % (L2) | L2 70–95 | 65,9 / 79,5 / – |
| Neulinge in Liga 3: Punkte je Spiel | 0,8–1,5 | mindestens 0,7 | 1,17 |
| Vereine erreichen ihr Saisonziel | 45–65 % | 40–60 | 59,3 / 59,1 / 55,9 |
| Vereine in Jobgefahr | 10–27 % | 10–25 | 14,6 / 20,9 / 24,3 |
| Startwelt: schwächster Verein, schlechteste Welt (unter dem Schnitt) | höchstens 1,5 Punkte | 2 | 1,26 / 1,22 / 1,14 |
| Startwelt: Gehaltsrahmen reichster zu ärmstem Verein | höchstens 3 : 1 | 3,5 | 2,7 / 2,6 / 2,8 |

## Ziele Block 4 – Kader und Markt

| Größe | Ziel | bisher | S5-L8 (L1/L2/L3) |
|---|---|---|---|
| Vereine über 105 % des Spielerbudgets | höchstens 5 % | gleich | 1,1 / 3,2 / 4,5 |
| Belegte Kaderplätze am 1. September | mindestens 94 % | 97 | 98,5 / 97,6 / 94,8 |
| Saisons mit abgehängtem Verein | höchstens 25 % | gleich | 29,5 / 25,0 / 11,4 |
| Preis Stärke 9 gegen Spielerbudget | 0,85–1,2 | 0,8–1,25 | 1,01 / 0,99 / 1,10 |
| Preisabstand der Spielergruppen | höchstens 1,5 | gleich | 1,29 (Welt) |
| Punkte für 15 % mehr Spielerbudget | 3–8 | mindestens 3 | 5,4 / 5,1 / 3,2 |
| Zusagen über dem doppelten Marktpreis | höchstens 1,5 % | 1 | 1,18 / 0,46 / 0,36 |
| Neuzugänge ab Stärke 12 mit zwei Bietern | mindestens 50 % | gleich | 49,1 / 53,9 / – |
| Spieler ab Stärke 9 nach einem Jahr ohne Verein zurück (Welt) | höchstens 25 | 20 | 23,8 |
| Trainerwechsel je Liga und Saison (Krise + Ziel + Sommer) | 1,5–5 | ohne | 2,1 / 2,9 / 3,0 |
| **Extrem:** höchstes Trainergehalt | höchstens 600 T€ | ohne | 351 |
| Eigengewächse unter den 18 Feldspielern | 1–3 | ohne | 1,5 / 2,0 / 1,2 |
| U23-Pflichtplätze leer oder mit Platzhalter (L1, L2) | höchstens 2 % | ohne | 0,05 / 0,65 |
