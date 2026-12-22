# T-14 Schicht 3 – Gegenprüfung vor der Freigabe („Was fehlt?“)

Stand 22.12.2026, Prüf-Chat (hat nicht mitkalibriert). Geprüft: `main` 2111568 (Doku), `t14-runde` 4b1f826 (Code), Lauf 4 (`S3c-ruhe-l4/`). Nur gelesen: kein Code, keine Läufe, keine neuen Zielwerte.

**Ergebnis: nach Projektanweisung D noch nicht freigabereif.** Die Abdeckungsliste ist nicht vollständig, und mehrere rote Zeilen haben weder Annahme noch Ziel-Schicht. Ein neuer Welt-Lauf scheint dafür nicht nötig: neun Punkte (V1–V9), die meisten sind Entscheidungen oder eine neue Auswertung. Nur V4 braucht eventuell das Spiel-Labor.

**Lesehilfe:** „online“ = Basis von Lauf P7 (alter Stand, dieselben 8 Startwerte, 4 Saisons). „Jetzt“ = Lauf 4 mit KI-Eingriffen (8 Saisons). Wegen der verschiedenen Laufzeit sind Vorher-Nachher-Zahlen Größenordnungen, keine Messung einzelner Ursachen. „Überschlag“ = von mir aus den Formeln gerechnet, nicht gemessen.

## 1 Vor der Freigabe klären

| # | Fund | Fundstelle | Warum es zählt | Vorschlag |
|---|---|---|---|---|
| **V1** | **Der Stand, der freigegeben wird, hat keine vollständige Ampeltabelle.** `schicht3.md` bewertet nur die „Basis“, und das ist in Lauf 4 der Stand **ohne** KI-Eingriffe. Für den Stand mit KI gibt es nur eine Auswahl. Es fehlen: Feindschaften, Lager, Kabinen-Median und -Extreme, Anlässe mit Handlung, Fanlieblinge, Unruhestifter (Anzahl), Wechselwünsche (höchster Verein ohne KI: 25), Moral und Form zum Saisonstart mit Drift, Platzhalter, gut gebaute Kipper, Kurzlager. Gegenmittel (A17) steht auf „–“. | `analyse.ts` `stateReport` (Ampeln nur `stands[0]`, Varianten nur `keyRows`); Kopf von `S3c-ruhe-l4/bericht.md` | Gerade S3-24 bis S3-29 ändern Kabine, Trainer und Kapitän – und nur dort, wo die Ampeln fehlen. „Grün“ gilt bisher für ein Spiel, das niemand spielt. | Denselben Bericht aus den Rohdaten von Lauf 4 mit dem KI-Stand als Basis neu erzeugen (kein Lauf, falls die Rohdaten noch auf dem Laptop liegen – nicht geprüft). |
| **V2** | **Gut gebaute Vereine unter den Kippern: 44 / 39 / 37 %, Ziel höchstens 10 %.** Rot in allen Ligen, in keiner Entscheidung angenommen (weder E3.56, E3.58 noch E3.60). Mit KI gar nicht berichtet. | `schicht3.md` A12 (K3.8); Ziel R21, E3.10 | Aussage von R21 war „gute Struktur schützt“. Gemessen sind gut gebaute Vereine 53 / 50 / 45 % aller Vereine – sie kippen nur etwas seltener als andere. | Wert mit KI aus V1 nehmen, dann entscheiden: annehmen, Ziel ändern oder durch „Wirtschaften“ (E3.57) ersetzen. |
| **V3** | **Der Vorstand ist viel milder geworden, die Schwellen sind geblieben.** Vereinswochen mit Vertrauen unter 35: 30 / 39 / 46 % → 6 / 10 / 10 %. Vereine mit Auftrag des Vorstands: 37 / 53 / 61 % → 16 / 28 / 31 %. Wechsel an der Vereinsspitze: 1,1 / 2,2 / 3,0 → 0 je Liga und Saison. | S3-16 bis S3-19, S3-24 gegen `BOARD.ULTIMATUM_BELOW` 35, `LEAD.TASK_BELOW` 45, `LEAD.RESET_BELOW` 30 | Für den Manager ist das die **Jobgefahr**: Unter 35 nach der Saisonbilanz kommt das Ultimatum, ohne Ultimatum keine Entlassung durch den Vorstand. Ultimaten misst kein Bericht. Der Wechsel an der Vereinsspitze ist praktisch ein toter Mechanismus. | Entscheiden, ob das so gewollt ist. Kennzahl „Vereine unter 35 nach der Saisonbilanz“ (Stellvertreter für das Ultimatum) aufnehmen; Schwellen ggf. in Schicht 4 (dort liegt B13). |
| **V4** | **Die endgültige Stärke des Zustands wurde nie im Spiel-Labor gemessen.** Letzte Messung M3a: 20.12., vor E3.36–E3.40. Danach kamen S3-10 bis S3-13 und S3-02 (Endwert). E3.40 nennt „alles top ≈ +1,9“ – gerechnet, nicht gemessen. Auch offen: Würfeltabelle gepaart gegen Engine (A26; neu geeicht ist sie) und Wert der Steuerung (A23, zuletzt ≈ 0 vor S3-08). | `S3b-p6/m3a-bericht.md`; `abdeckung-schicht3.md` E3.40, A1–A3, A23, A26 | Das ist die Kernfrage der Schicht („wirkt der Zustand wie geplant?“). Das Testkonzept verlangt M3a neu, sobald sich die Größe ändert. | Ein M3a-Durchgang (laut Budget ≈ 25 min Laptop) mit A26 und A23, **oder** ausdrücklich „nicht geprüft, kommt im finalen Endlauf“. Entscheidung Matthias. |
| **V5** | **Zielzeilen und Liste sind nicht nachgezogen.** Das neue Erholungsziel (E3.56: 70 % kippen im Folgejahr nicht erneut) hat keine Berichtszeile, die alte Zeile bleibt rot. A7 nennt „Ziel 2–4“ statt −1 bis +2 (E3.14). `ZUSTAND_ZIELE` verlangt „alles top“ 1,1–1,4 statt ≈ 1,9 (E3.40). In der Abdeckungsliste fehlen Zeilen für die neuen Mechanismen (Abschnitt 3). | `analyse.ts` (`ZUSTAND_ZIELE`, `ZUSTAND_KETTEN`); `abdeckung-schicht3.md` A/B | Der finale Endlauf würde gegen alte Ziele prüfen: falsches Rot und fehlende Zeilen. | Vor der Freigabe nachtragen (nur Messung und Doku, keine Spielwirkung). |
| **V6** | **Kondition im März über dem Ziel in allen Ligen:** 77,0 / 74,0 / 71,9 (Ziel 72–76 / 68–72 / 65–69). E3.29 hat die Entscheidung auf „nach dem gemeinsamen Lauf“ verschoben, falls die Fitness dann im Ziel ist. Sie ist im Ziel (72,7 / 68,2 / 66,0). | E3.29, E3.31; `p25.md` | Offene Wiedervorlage, die in E3.60 nicht vorkommt. | Annehmen oder `Punkte je Spiel 2 → 1,5` nachstellen (E3.29). Achtung: Die Fitness liegt am unteren Rand und würde mitsinken. |
| **V7** | **Vielspieler zu frisch:** 86,9 / 83,7 / 83,1 % (ohne KI, mittleres Personal), Ziel 80–82. Liga 1 rot, Liga 2 und 3 gelb. Nicht in E3.60. | `schicht3.md` A22 (F12), E3.31 | Stars mit 25 Minuten durchspielen zu lassen, kostet in Liga 1 weniger als geplant. | Annehmen oder zusammen mit V6 entscheiden (gleiche Ursache laut `S3a/auswertung.md`). |
| **V8** | **Bessere Mannschaften gewinnen etwas zu selten.** +1 Stärkepunkt: 63,2 / 62,5 / 65,1 % (Ziel 64–66). +3: 83,5 / 82,3 / 86,7 % (Ziel 85–88). Online lagen Liga 1 und 2 bei 64,4 / 64,3 und 85,5 / 85,4. Abstand Welt minus Eichung (A7) −1,2 / −1,9 / 0,0 bei Ziel −1 bis +2; ausgerechnet hat ihn für Lauf 4 niemand. | `bericht.md`; E3.14; E3.59 | Die Abweichung ist klein und liegt im Zufallsbereich, geht aber bei +1 und +3 in dieselbe Richtung. Mögliche Ursache: Zusammenspiel Z1 (nicht belegt). | Annehmen mit Vermerk für Schicht 4 oder mit V4 im Labor nachsehen. |
| **V9** | **Weitere rote und gelbe Zeilen ohne Annahme oder Ziel-Schicht** (Abschnitt 2). In dieser Schicht neu rot: Zu-null-Spiele L1, 40+ Punkte L3, 20+ Tore L3, Gehaltsrahmen L2. | `bericht.md` | Regel: „Grün“ heißt, jede Zeile ist grün oder bewusst angenommen. | Eine Sammelentscheidung nach der Tabelle in Abschnitt 2. |

## 2 Rote und gelbe Zeilen aus Lauf 4 (Frage 4)

**Weder angenommen noch zugeordnet** – Werte jetzt (mit KI), wenn nicht anders vermerkt:

| Zeile | Wert | Ziel | Online | Vorschlag |
|---|---|---|---|---|
| Gut gebaute unter den Kippern (ohne KI) | 44 / 39 / 37 % 🔴 | ≤ 10 | – | V2 |
| Kondition im März | 77,0 / 74,0 / 71,9 🟡 | 72–76 / 68–72 / 65–69 | 77,3 / 74,1 / 71,7 | V6 |
| Frische der Vielspieler (ohne KI) | 86,9 🔴 / 83,7 🟡 / 83,1 🟡 | 80–82 | – | V7 |
| Siegchance +1 und +3, L1 und L2 | 63,2 / 62,5 · 83,5 / 82,3 🟡 | 64–66 · 85–88 | grün | V8 |
| Zu-null-Spiele L1 | 6,5 % 🔴 | 5–6 | 5,95 🟢 | annehmen |
| Spieler mit 40+ Punkten L3 / L2 | 22,5 🔴 / 27,0 🟡 | 28–33 | 26,5 🟡 / 31,0 🟢 | Schicht 4/5; O-83 nennt nur Liga 1 |
| Spieler mit 20+ Toren L3 | 16,0 🔴 | 18–22 | 19,5 🟢 | wie oben |
| Ø Punkte der Top 10 L3 | 55,9 🟡 | 57–64 | 57,9 🟢 | wie oben |
| Spiele mit 3+ Toren Unterschied L1 / L2 | 33,0 / 31,9 % 🟡 | 33–39 | 34,9 / 34,0 🟢 | mit V8 |
| Eiszeit Stürmer Top 3 L1 | 22,8 min 🟡 | 20–22 | 22,8 🟡 | annehmen |
| Gehaltsrahmen ausgeschöpft | 78 / 85 / 80 % 🔴 | 90–100 | 86 🟡 / 90 🟢 / 83 🔴 | Schicht 5, mit Bezug auf S3-18 (S1) |
| Personalkosten-Anteil L2 / L3 | 52 🟡 / 47 % 🔴 | 55–65 | 54 🟡 / 49 🔴 | Schicht 5/6 |
| Kontostand L2 · Vereine mit Verlust L3 | 21 % · 50,1 % 🟡 | 5–20 · ≤ 50 | 17 🟢 · 50,7 🟡 | Schicht 6 |
| Auslastung L2 / L3 | 84,0 / 77,7 % 🟡 | 74–82 / 68–76 | 85,7 / 78,5 🟡 | Schicht 6 |
| Stärke-Drift L2 / L3, Welt | 0,68 / 0,76 🟡, 0,57 🔴 | ±0,5, Welt ±0,2 | L3 0,45 🟢, Welt 0,36 🟡 | Schicht 7 (Zielzeile dort vorhanden) |

**Gedeckt:** Kipper, Ruhe, Euphorie 40/60 (E3.58) · Erholung (E3.56) · Moral-Phasen, Zuspitzen, rote Frische (E3.60) · Fangquote, Schüsse und Blocks L2/L3, Vorlagen, Top 4 L1 (E2.45) · kleine Strafen (I-61) · Scorer-Spitze L1 (E2.42, O-83) · Punkteabstand L3 (Zielzeile in Schicht 4) · Wirtschaft L1 (Schicht 6).
**Nur ohne KI gelb, mit KI grün:** Überzahl-Gelegenheiten, Verteidigertore L2, bester Verteidiger L3, Anteil aufs Tor L3, Jahresüberschuss L2 (L3 ohne KI rot), Krisen ab 60 Wochen L3.

## 3 Neue Mechanismen ohne Zeile in der Abdeckungsliste (Frage 1)

Abschnitt A endet bei A39 (Stand 19.12.). Gemessen wird vieles davon trotzdem, es steht aber nicht in der Liste.

| Mechanismus | Kennungen | Kennzahl in Lauf 4 | Lücke |
|---|---|---|---|
| Note gegen die Erwartung | S3-01 | nur Form | Ø Note und Streuung je Liga nicht im Bericht (Eichung einmalig 20.12., 1 Welt) |
| Eigenes Sommerlager der KI | S3-06 | keine | A32 verlangt „jeder Verein ein Sommerlager“, gezählt werden nur Kurzlager. Art, Kosten, Wirkung unbekannt |
| Anspruch und Tempo | S3-11 | Tempo je Saison | Kriterium ±0,3 (E3.39) verletzt, siehe S3 in Abschnitt 4 |
| Heimkabine zuerst | S3-14 | Stufe der Heimkabine | Gegenstück Medizin/Kraftraum sollte beobachtet werden (E3.41), in der Auswertung nicht erwähnt; Ausbauquoten stehen in `t10.md` |
| Fans: Erwartung, Saisonziel, Lieblinge | S3-15, 21, 23, 28 | Fanstimmung Ø, Streuung | keine Zeile, kein Ziel, kein „ohne Ziel“ |
| Vorstand: Sommer, Serien | S3-16, 17, 19 | Vertrauen Ø, unter 35/45, ab 70 | wie oben; dazu V3 |
| Dämpfer | S3-20 | nur Dauer der Phasen | wie oft er greift, ist in Lauf 4 nicht berichtet |
| Gehaltsrahmen der KI | S3-18 | Rahmen ausgeschöpft | keine Zeile; Folge siehe S1 |
| Schwere Ereignisse | S3-22 | keine | Rate nur in Lauf 2 ohne KI gemessen (0,28 je Verein und Saison) |
| Trainerwechsel, Vorschuss, Markt | S3-24, 25 | Zähler je Weg | keine Zeile; Abfindungen im Sommer fehlen (S4) |
| Kapitän | S3-27 | Wirkung, Wechsel | keine Zeile, kein „ohne Ziel“ |
| Mäzen ehren, Aktionen in der Krise | S3-29 | Zähler | wie oben |

**Vorschlag:** Zeilen A40 ff. ergänzen, je Zeile Ziel oder „ohne Ziel“ durch Matthias. Mit E3.51, E3.52 und E3.58 gibt es Ziele für die Ruhe insgesamt, nicht für die einzelnen Mechanismen.

## 4 Kann in eine spätere Schicht

| # | Fund | Fundstelle | Warum es zählt | Vorschlag |
|---|---|---|---|---|
| **S1** | KI nutzt weniger vom Gehaltsrahmen: 86 / 90 / 83 → 78 / 85 / 80 %. Zeitlich passt das zu S3-18 (Puffer 5–15 %), belegt ist es nicht. | `SQUAD.PRE_SHARE`, `SLOT_RESERVE` | Ungenutztes Geld landet auf dem Konto (L1 19 → 28 %, L2 17 → 21 % vom Umsatz; Teil davon durch längeren Lauf). | **Schicht 5**, mit O-58 und O-89; S3-18 als Verdächtigen vermerken |
| **S2** | Die Zahl der freien Cheftrainer wächst: 22 → 34 in sieben Saisons, genau +2 je Saison in allen acht Welten, mit und ohne KI-Eingriffe. An den Entlassungen liegt es also nicht; Ursache nicht untersucht. | `kennzahlen.txt`; `generator.ts` `ensureStaff` | Nach 20 Saisons wären es bei gleichem Tempo rund 60. Die Frage „Anstieg?“ stand in der Wirkungstabelle, die Auswertung beantwortet sie nicht. | **Schicht 5/7** (mit O-91, I-66) |
| **S3** | Tempo Liga 3 steigt von 8,2 auf 9,2 in sieben Saisons (ohne KI), Kriterium ±0,3. Damit steigt der Fitness-Anspruch dort um rund 1,5 Punkte. | `schicht3.md` A9 (E3.38); O-85 | O-85 kennt nur vier Saisons und nicht den Bezug zu S3-11. | **Schicht 7**; O-85 ergänzen |
| **S4** | Fast die Hälfte der Trainerwechsel (289 von 592) läuft im Sommer, deren Abfindungen misst niemand. | `schicht3.md`, KI-Maßnahmen | Geldabfluss mit unbekannter Größe, vor allem in Liga 2 und 3. Der Vermerk „nicht gemessen“ hat keine Ziel-Schicht. | **Schicht 6** |
| **S5** | „Topform“ und „Formtief“ erscheinen viel öfter: Form über 70 bei 2,0 → 5,3 %, unter 30 bei 0,2 → 7,6 % der Aufgestellten (L1, ohne KI). Die Anzeigeschwellen 68/32 sind unverändert. | `STATE.FLAG_FORM_*`, `formLabel` | Mehr als jeder achte Aufgestellte liegt außerhalb von 30–70, online etwa jeder 45.. | **Schicht 8** (mit A-70) |
| **S6** | Zwei Zählweisen für „Niederlagen in Folge“: Ereignisse zählen seit S3-17 nur reguläre, der Feed zählt auch n. V. | `base/leagues.ts` `losingStreak` gegen `media/feed.ts` `streaks` | Am selben Tag kann ein Ereignis „3. Pleite“ und der Feed „5. Pleite“ melden. Verstößt gegen „jedes Thema ein Ort“. | **Schicht 9/11** |
| **S7** | Neubewertung im Sommer ohne Erklärung: Das Vertrauen springt (90 → 75, 30 → 45), ich fand dazu weder Meldung noch Text. Der Staff-Markt nennt Kredit „in der Krise“, der Code gibt ihn immer unter 60. | `boardNewSeason`; `StaffView.tsx` | Der Manager sieht nach der Saisonbilanz einen Wert und zum Saisonstart einen anderen. | **Schicht 9** |

## 5 Zahlen, die der Spieler sieht (Frage 3)

In Abschnitt B der Liste fehlen: **Note** (Bedeutung geändert: gegen die Erwartung; steht im Spielbericht, Kader, Profil, bei Exit-Gesprächen und im Magazin) · **Fanstimmung** mit Hinweis zum Saisonziel · **Gehaltsetat** mit bewilligtem Betrag · **Staff-Markt** mit Können gegen den Ligaschnitt · **Unruhestifter** (ab zwei Feinden) · **Schwere Ereignisse** mit Bild und Feed. Bei B1 (Form) die Wortstufen nachtragen (S5), bei B13 (Vertrauen) den Sommersprung (S7).

## 6 Manager gegen KI (Frage 5)

In allen Läufen spielt nur die KI. Diese Änderungen wirken auch oder anders beim Manager:

| # | Änderung | Was der Manager kann, die KI aber nicht zeigt | Vorschlag |
|---|---|---|---|
| **M1** | S3-23 Fans gegen das Saisonziel | **Paket „Konsolidierung“ senkt das Ziel um eine Stufe, kostet 8 % Gehaltsrahmen und hebt die Fan-Mitte je nach Ausgangsziel um 4 bis 16 Punkte.** Beispiel: Pre-Playoffs (Platz 10) statt Viertelfinale (Platz 6) sind bei gleichem Tabellenplatz 4 Plätze × 4 = 16 Punkte mehr (Deckel bei ±15 um die Mitte). 12 Punkte Fans sind ohne Mäzen rund 11 Punkte Ruhe (Überschlag). Die KI verschiebt ihr Ziel nie. | Vor der Freigabe kurz entscheiden: gewollter Tausch oder Schlupfloch. Messung → Schicht 4 |
| **M2** | S3-16 + S3-24 Vertrauen | Spitzentrainer im Sommer: Vertrauen 20 → 40 (Neubewertung) → 50 (voller Vorschuss). Die KI bekam im Schnitt nur 22 % des Wegs. Geht über O-91 hinaus, dort geht es um Preis und Bereitschaft. | O-91 ergänzen, Schicht 5 |
| **M3** | S3-10 + S3-13 Fitness | Gut gesteuerte Fitness wirkt steiler (Z2); keine KI hat in Lauf 4 einen Athletiktrainer ab 15 oder Diagnostik. | mit V4 (A23) |
| **M4** | S3-19, S3-16 Vorstand | Ultimatum und Entlassung gibt es nur beim Manager. | V3 |
| **M5** | S3-04, S3-05, S3-27 Kabine | Der Manager stellt selbst auf und wählt den Kapitän. Mit Absicht schlecht oder gut geführt ist nicht gemessen. | Schicht 10 (Spielgefühl) |
| **M6** | S3-22 schwere Ereignisse | Die KI würfelt Antworten nach dem Charakter des Trainers, der Manager kann immer die beste wählen. | Schicht 10 |

## 7 Zusammenspiel (Frage 6)

| # | Paar | Wie es sich verstärkt | Gemessen? |
|---|---|---|---|
| **Z1** | **S3-09 (höhere Moral) × S3-13 (Zustand × 1,5) über die Spielmoral „Jetzt erst recht“** | Wer zurückliegt oder klar schwächer ist, bekommt einen Schub, der mit der Moral wächst. Die Schwellen (`MOOD` 57/37, Stärke 19) stammen aus P-22 und wurden nicht angepasst. Überschlag für eine durchschnittliche Liga-1-Mannschaft bei vollem Gegenwind: Schub rund +0,3 → +0,45 Stärkepunkte. | Nein. A6 verweist auf Schicht 2, dort mit neutraler Moral. Passt zur Richtung von V8 und zu weniger 3+-Tore-Spielen, ist aber **nicht belegt**. |
| **Z2** | **S3-10 (top bei 78) × S3-13 (× 1,5)** | Jeder Fitnesspunkt über normal zählt nach der Formel 2,5-mal so viel wie vorher (1,67 × 1,5). Oben gibt es keinen Deckel. | Nein, nur die Summe in der KI-Welt. |
| **Z3** | S3-16 × S3-17 × S3-19 × S3-24 | Vier Änderungen heben oder stützen das Vertrauen gleichzeitig. | Gemeinsam ja, Folge für die Schwellen nein (V3). |
| **Z4** | S3-15 × S3-20 × S3-23 | Ergebnis, Dämpfer und Tabellenplatz treffen dieselbe Fanstimmung: Der enttäuschende Favorit verliert mehrfach. | Gemeinsam ja, einzeln nein. |

**Vorschlag:** Z1 und Z2 mit V4 prüfen, Z1 als ein zusätzlicher Labor-Fall (Moral 67 gegen 60, Rückstand).

## 8 Nicht geprüft

- Rohdaten auf dem Laptop (`ergebnis.json`): nicht angesehen. Die Lücken aus V1 sind deshalb nicht gefüllt.
- Bedienung und Aussehen im Browser; Texte nur im Code gelesen.
- Ob einzelne Änderungen die genannten Verschiebungen verursachen. Es gibt keinen Lauf „online gegen Endstand“ mit gleicher Laufzeit, und Lauf 4 mit KI hat keinen gültigen Vorgänger (Lauf 3 mit KI nur bis 2029 verwendbar).
- Die bekannten Punkte aus dem Prüfauftrag (O-90, O-61, K-21, I-66, Rücknahmen, Handy) sind nicht erneut bewertet.

## 9 Kurzfassung für Matthias

1. Die Schicht ist inhaltlich weit, aber nach deinen eigenen Regeln noch nicht freigabereif.
2. Das Wichtigste: Die Ampeltabelle zeigt das Spiel **ohne** KI-Eingriffe, also zum Beispiel keine Ampel für Feindschaften, seit die KI Unruhestifter abgibt; das lässt sich vermutlich ohne neuen Lauf nachholen.
3. Der Vorstand ist viel milder: Vertrauen unter 35 kommt in Liga 1 in 6 statt 30 % der Wochen vor, damit droht dir als Manager deutlich seltener ein Ultimatum.
4. Von den Vereinen in der Krise waren 37 bis 44 % eigentlich gut gebaut (gemessen ohne KI-Eingriffe), dein Ziel war höchstens 10 %; dazu gibt es keine Entscheidung.
5. Wie stark Topform am Ende wirklich wirkt, ist nur gerechnet; die letzte Labormessung war vor der Verstärkung um das 1,5-Fache.
6. Offen geblieben sind auch die Kondition im März (77 statt höchstens 76 in Liga 1) und zu frische Vielspieler (87 statt 82 %).
7. Ein mögliches Schlupfloch: Wählst du im Sommer „Konsolidierung“, sinkt das Saisonziel, und die Fans sind bei gleichem Tabellenplatz deutlich zufriedener.
8. Zwei Änderungen schaukeln sich womöglich auf: Höhere Moral und stärkere Zustandswirkung helfen Mannschaften im Rückstand, das könnte erklären, warum Favoriten etwas seltener gewinnen.
9. Meine Empfehlung: erst die Tabelle mit KI erzeugen, dann V2 bis V9 in einer Runde entscheiden und freigeben.
10. Alles Übrige (Gehaltsrahmen, freie Trainer, Abfindungen, Form-Symbole) kann mit Vermerk in spätere Schichten.

## 10 Stand der Bearbeitung (Runde-Chat)

- **V1 erledigt (22.12.2026):** volle Ampeltabelle für den Stand mit KI aus den Rohdaten von Lauf 4, kein neuer Lauf: `S3c-ruhe-l4/mit-ki/`. Kabine komplett grün (Feindschaften 1,1 / 1,3 / 1,6; Lager 14 / 13 / 12 %; Unruhestifter 1,2 / 1,1 / 0,9; Median +9 / +7 / +6; Anlässe 1,7 / 1,9 / 2,0), Moral und Form zum Saisonstart samt Drift grün, Krisen ab 40 und 60 Wochen 0 %. Rot oder gelb nur Zeilen, die in Abschnitt 1 und 2 stehen, dazu Erholung nach E3.56 in Liga 3 (64 % statt 70; L1/L2 77 %).
- **V5 erledigt (22.12.2026):** Zielzeilen berichtigt, Zeilen A40–A52 und B19–B24 in `abdeckung-schicht3.md`. Drei Messfühler fehlen noch (A-75: Note, Sommerlager und Dämpfer, Abfindung im Sommer), nötig bis zum finalen Endlauf.
- **V2:** Zahl mit KI 51 / 37 / 28 %. Gut gebaute Vereine kippen in 5,3 % der Saisons, andere in 10,2 % (L1 4,6/6,2 · L2 5,1/8,1 · L3 6,0/12,9). **Entschieden (E3.61, Matthias 22.12.2026, 18:04): B** – neues Ziel „höchstens etwa halb so oft“, alle Ligen zusammen; Lauf 4 0,52. Das Ziel wurde nach Kenntnis der Zahl gesetzt; Nachweis im finalen Endlauf.
- **V3 entschieden (E3.62, Matthias 22.12.2026, 18:14): A** – so lassen. Überschlag aus Lauf 4 mit KI (Vertrauen der ersten Woche der Folgesaison unter 47,5 = vor dem halben Weg zu 60 unter 35, dazu alle Vereine mit Sommerwechsel des Trainers): Ultimatum in ≈ 10 / 23 / 27 % der Vereins-Saisons, danach Zielplatz verfehlt ≈ 5 / 12 / 11 % (eher zu hoch, ohne Playoffs). Wechsel an der Vereinsspitze ist überflüssig → Ausbau in Schicht 11 (A-76). Ultimaten im Endlauf zählen (A-75).
- **V6 entschieden (E3.63, Matthias 22.12.2026, 18:30): A** – Kondition bleibt, Ziel im März neu 75–79 / 72–76 / 70–74 (um die Werte aus Lauf 4).
- **V4 gemessen (22.12.2026, 18:59):** alles top +1,73 (Ziel 1,33–2,47), alle Größen im Ziel bis auf zwei knappe gelbe (Chemie 0,34, Fitness ÷ Moral 0,28). Kein Anstieg bei aufgeholten Rückständen. Einzelheiten `S3d-v4/auswertung.md`. A23 → Endlauf.
- **V7 entschieden (E3.64, Matthias 22.12.2026, 18:43): A** – Frische der Vielspieler bleibt, Ziel neu 85–88 / 82–85 / 81–84 %.
- **V9 entschieden (E3.65, Matthias 22.12.2026, 19:10):** Zu-null L1 und Eiszeit der Topstürmer L1 angenommen; Topscorer/Torjäger L3 (und L2) → Schicht 4/5 (O-83); Gehaltsrahmen → 5; Personalkosten L2/L3 → 5/6; Auslastung, Konto L2, Verlust L3 → 6; Stärke-Drift → 7. Neue Mechanismen A40, A41, A46–A49 ohne Ziel. S1–S7 mit Schicht im Backlog (O-92 bis O-96, B-35, A-77).
- **M1 entschieden und gebaut (E3.66, S3-37, Matthias 22.12.2026):** Fans messen am Ziel nach Kaderstärke, der Vorstand am vereinbarten. Kein neuer Lauf: KI-Vereine verschieben das Ziel nie, Fingerabdruck gleich, 728 Tests grün.
- **V8 entschieden (E3.67, Matthias 22.12.2026, 19:44): A** – angenommen, Vermerk für Schicht 4 (O-97); dazu die Zeile 3+ Tore Unterschied L1/L2 (33,0 / 31,9 %). **Damit sind alle Punkte der Gegenprüfung entschieden.**

