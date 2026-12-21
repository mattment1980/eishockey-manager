# Ruhe im Verein – alle Eingänge (T-14 S3 Punkt 5, Schritt 1, 21.12.2026)

Code-Stand `t14-runde` 0dd1910. Ruhe = (Kabine + Führungslage) × Umfeld (`team/calm.ts`). Führungslage = gewichtetes Mittel
(Vorstand 0,3 · Fans 0,3 · Finanzen 0,2 · Mäzen 0,2, ohne Mäzen anteilig), je Teil (Wert − Mitte) × 2,5, gedeckelt ±100.
Ein Teil wirkt neutral, wenn er im Mittel auf seiner Mitte liegt. Spalte „Richtung“: + nur nach oben, − nur nach unten, ± beides.

## Umfeld (fester Faktor je Verein)
| Eingang | Ort | Richtung | Bemerkung |
|---|---|---|---|
| Vereinstyp 0,8–1,25 ± 0,15 Zufall | `config/calm.ts` ENV | fest | verstärkt beide Richtungen gleich |

## Kabine (Mittel der Beziehungen im Kader, Mitte 0)
| Eingang | Ort | Richtung | je |
|---|---|---|---|
| Basiswert Charakter, Landsleute, Alter, Ausbildungsverein | `team/relations.ts` baseRelation | ± (Landsleute/Alter nur +) | fest |
| Reihenpartner zusammen | updateRelations SHARED | **+ 0,6** | Spiel |
| Sieg | WIN | + 0,5 | Spiel, Paar im Bogen |
| Niederlage × Reizbarkeit × Serie × Erwartung | LOSS | − 0,4 × … | Spiel, Paar im Bogen |
| Mentor, Seele der Mannschaft | MENTOR, SOUL | + | Spiel |
| Intrigant | INTRIG | − | Spiel |
| Konkurrenz aufgestellt/draußen | RIVAL | − 0,15 | Spiel |
| Unklare Rollen | ROLE (p4) | − | Spiel |
| Verblassen zum Basiswert | DECAY 0,025 | zur Mitte | Spiel |
| Sommer: normale Erlebnisse auf SUMMER_KEEP, Feindschaften und enge Freundschaften bleiben | summerRelations | zur Mitte (teilweise) | Sommer |
| Ereignisse (Beziehungen) | `effects/events.ts` | ± | Anlass |
| Spielerwechsel (neue Paare ohne Erlebnisse) | Kader | zur Basis | Transfer |

## Vorstand (Mitte 60)
| Eingang | Ort | Richtung | je |
|---|---|---|---|
| Platz gegen Zielplatz ±0,5 je Platz, ≤ ±3 | `flow/economy.ts` | ± | Monat |
| Gehalt überzogen | economy TRUST_OVERSPEND | − | Monat |
| Konto im Minus / unter Kreditlinie | economy DEBT | − | Monat |
| Pleitenserie (ab 3., wächst) | `board/streak.ts` | − | Spiel |
| Saisonbilanz (Sport, Finanzen, Kader, Junge, Zuschauer, Aufträge) | `board/board.ts` | ± (±25 + Auftrag) | Saison |
| Neubewertung Sommer (½ zur Mitte 60) | boardNewSeason (Schalter) | zur Mitte | Sommer |
| Trainerwechsel in der Krise / im Chaos | `flow/personnel.ts` | + 3 / − 3 | Anlass |
| Eskalationsstufe 2 erreicht | `club/leadEscalation.ts` | − | Anlass |
| Konzerngeld angefragt | `lead/backers.ts` | − | Anlass |
| Ereignisse (49 Einträge: 21 +, 28 −, Summe −32) | `effects/events.ts`, Inhalte | ± | Anlass |
| Indiskretion (Lage-Ereignis) | `flow/lageEvents.ts` | − | Anlass |
| Ultimatum-Gespräch, Entlassung (nur Mensch) | `board/boardMeeting.ts` | − / auf 25 | Anlass |
| Neuer Vorstand (KI, 12 Monate < 30) | `lead/trust.ts` | auf 50 | Anlass |
| Zwangsabstieg | `data/transition.ts` | ≤ Grenze | Saison |

## Fans (Mitte 50)
| Eingang | Ort | Richtung | je |
|---|---|---|---|
| Ergebnis gegen Erwartung (E3.42) bzw. feste Beträge (alt) | `flow/eventWeek.ts` updateMoods | ± (je Spiel ausgeglichen) | Spiel |
| Rückpendeln 5 % zur Mitte; Mitte = 50 + Fanbetreuung (−4/0/+2) + Lieblinge (≤ +6, E3.42) | updateMoods, `business` fanMoodShift | zur Mitte **> 50** | Spiel |
| Lieblinge je Spiel (alt, ohne E3.42) | updateMoods | + | Spiel |
| Halle voll (> 97 %) | `arena/stadium/settle.ts` | **+ 0,2** | Heimspiel |
| Catering-Preise günstig / teuer, Ticketpreis über üblich | settle, `prices.ts` | ± / − | Heimspiel, Preisänderung |
| Testspiele | `flow/testGames.ts` | + 1 / − 0,5 | Sommer |
| Trainerwechsel in der Krise | personnel ACT_FANS | + 2 | Anlass |
| Spendenaufruf | backers DONATION_MOOD | − 3 | Anlass |
| Ereignisse (85 Einträge: 52 +, 33 −, Summe +57,5) | events, Inhalte | ± (eher +) | Anlass |
| Indiskretion | lageEvents | − | Anlass |
| Spiel der Saison (Moral-Delle danach) | updateMoods | – | Anlass |
| Sommer: × 0,6 zur Mitte 50 | `data/transition.ts` | zur Mitte | Sommer |

## Finanzen (keine Mitte, fester Wert je Eskalationsstufe)
| Stufe | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| Wert | **+20** | −20 | −50 | −80 | −100 |
Stufe 0 (Konto im Plan) ist der Normalfall: **jeder gesunde Verein bekommt dauerhaft +20 × Gewicht** (≈ +5 Ruhe).

## Mäzen (Mitte 60, nur Vereine mit Mäzen)
| Eingang | Ort | Richtung | je |
|---|---|---|---|
| Ziel = Vorstand gegen **50** × 10, Rückkehr 20 % zu 60 | `lead/backers.ts` | ± | Monat |
| Ereignisse (16 Einträge, Summe −1) | events | ± | Anlass |

## Auffälligkeiten aus dem Code (ohne Lauf)
1. **Fans:** Mitte liegt über 50 (Fanbetreuung, Lieblinge), dazu nur-positive Zuflüsse (volle Halle +0,2 je Heimspiel, Ereignisse netto +, Trainerwechsel, Testspiele netto +). Die Ruhe misst aber an 50.
2. **Finanzen:** Stufe 0 = +20, also ein fester Aufschlag für alle gesunden Vereine.
3. **Vorstand:** viele nur-negative Abzüge (Serie, Überziehung, Minus, Eskalation, Konzerngeld, Ereignisse netto −), positiv nur Platzregel, Bilanz, Trainerwechsel und Sommer.
4. **Mäzen:** Zielformel misst den Vorstand an 50, die Ruhe misst Vorstand und Mäzen an 60.
5. **Kabine:** Reihenpartner + 0,6 je Spiel ist ein fester Zufluss; Gegengewicht sind Verblassen und Niederlagen.

## Schritt 1b: Gegenmittel der KI bei Kippern (aus dem Code, 21.12.2026)
Ziel (Matthias 21.12.): Die Engine lässt Probleme entstehen, die Vereinsführung löst sie – 70 % der Kipper sind zum nächsten
Saisonstart wieder ausgeglichen (Ruhe > −10). Definition bleibt.

| Ursache | Gegenmittel der KI | Auslöser | Wirkt auf | Befund |
|---|---|---|---|---|
| Ergebnisse, Vorstand | Trainerentlassung (`club/coachChange.ts`) | Vertrauen < Geduld (20–40), Serie ≥ 3, Ruhe < −30 oder ≥ 3 Plätze hinter Ziel, Nachfolger bezahlbar | Vorstand +3, Fans +2, neuer Trainer | greift in der Saison (1,5/2,5/2,7 je Liga); **gesperrt ab Eskalationsstufe 2**; **kein Wechsel im Sommer**; mit E3.44 seltener (Serie nur regulär); ändert die Kabine nicht |
| Unruhestifter, Feindschaften | Auflösung (`club/troubleRelease.ts`) | Kabine < −40 und Ruhe < −30, Unruhestifter (≥ 3 Feinde, Bindung < 40), **nur Stufe 0**, Geld im Korridor | Kabine | **greift nie** (Lauf P7: 0,00 je Liga und Saison) |
| Unruhestifter | keine Verlängerung (`club/marketAi.ts`) | Vertragsende | Kabine | greift nur bei auslaufendem Vertrag |
| Feindschaften über den Sommer | – | – | – | **gibt es nicht**: Feindschaften bleiben im Sommer, die KI gibt keine Spieler aus zerstrittenen Paaren ab |
| Kabine allgemein | Sommerlager „Teambuilding“ (E3.25, `CAMP.AI_ON`) | Ø Moral < 52 oder Ruhe < 0 | Moral +3, Chemie +0,3 | wirkt **nicht auf Beziehungen**, also nicht auf die Kabine |
| Schulden | Eskalationsstufen mit Sparpfad (`lead/`, `club/leadEscalation.ts`) | Konto gegen Plan | Finanzen | wirkt über Jahre; Stufe bleibt über den Sommer (Finanzen −20 … −100) |
| Vorstand, Fans | Pressekonferenz (KI) | Vertrauen oder Fans < 35, alle 6 Wochen | Fragen mit Folgen | greift (1,1/1,9/2,2 je Verein und Saison) |
| Vorstand | Neubewertung im Sommer (E3.43) | jede Saison | Vorstand ½ zur Mitte | greift |

**Lücken:** (1) Kabine: kein Gegenmittel, das bei Kippern greift (Auflösung nie, Lager ohne Wirkung auf Beziehungen, Sommer ohne Abgabe zerstrittener Spieler).
(2) Trainer: kein Wechsel im Sommer nach gescheiterter Saison; in der Saison gesperrt ab Stufe 2 – also gerade bei den schlecht geführten Vereinen.
(3) Gegenmittel und Stufe der Kipper werden in keinem Bericht gezählt → Zeilen in die Zerlegung (Schritt 2).

## Schritt 2: Diagnoselauf P8 (Laptop 21.12. 19:37–19:56, Code 0c99175, p7, Welten 11 und 12 × 4 Saisons, Saison 1 nicht gezählt; `S3b-p8/`)

Teile der Ruhe gegen ihre Mitte (Ø Vereinswochen, Beitrag zur Ruhe; L1 / L2 / L3, beide Welten):
| Teil | Beitrag | Rohwert | Quellen je Vereins-Saison |
|---|---|---|---|
| Kabine | +7…+12 / +4…+6 / +1…+8 | – | Sieg +6…+8, Niederlage −8…−11, n. V. −2…−3, Ereignisse +4…+6, Sommer −2…0 |
| Vorstand | −3…−5 / −9 / −12…−13 | 54–56 / 49 / 46–47 (Mitte 60) | Serie −5…−6, Gehalt überzogen −1,5…−5, Platz +1…+2; Sommer +6…+7 |
| Fans | +14…+15 / +13…+14 / +11 | 64–66 / 64 / 61 (Mitte 50) | Gleichgewicht: Ereignisse +15…+25, Mitte +9…+12, Heimspiel +4 gegen Rückpendeln −30…−45; Ergebnis ≈ +1 |
| Finanzen | +5 / +5 / +3…+4 | Stufe 0 = +20 | fest |
| Mäzen | +2…+3 / +2…+3 / 0…+1 | – | – |
| **Ruhe** | **+24…+27 / +13…+16 / +4…+9** | | |

Kipper (25 Phasen in 18 Liga-Saisons ≈ 1,4 je Liga und Saison, Ziel 1–2): in der Phase Vorstand −29…−35, Kabine −18…−20, Fans 0.
Quellen Vorstand bei Kippern: Serie −9…−14, Gehalt überzogen −10…−11, Platz −5. Kabine: Niederlage −12…−15.
Zum nächsten Saisonstart: Vorstand roh 31–35 (Beitrag −23…−26), Kabine ≈ 0, Fans ≈ 0…+5 → Ruhe −19…−22; zurück 4 von 13 (31 %, Ziel 70 %).
Gegenmittel: Trainerwechsel in der Saison 7 von 23 Kipp-Saisons, im Sommer 0 von 12, Auflösung Unruhestifter 0, Pressekonferenzen 3,2–3,7 je Kipp-Saison.
Eskalationsstufe zum Saisonende 0/1/2: 8/5/10, zum nächsten Start 6/5/1.
Euphorie: 108 Phasen (6 je Liga und Saison), davon ≥ 20 Wochen 37 (34 %, Ziel ≤ 20 %); in langer Euphorie Fans +25, Vorstand +11…+14, Kabine +21…+22.
Saisonbilanz: Sprünge über 15: 28 bzw. 18 von 120/126. Sommer: unter 30 → Ø 10 → 35, ab 75 → Ø 88 → 75.
