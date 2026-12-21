# Gesamtvorlage 1 – Ruhe im Verein (T-14 S3 Punkt 5, Schritt 3, 21.12.2026)

Ziel: Jeder Teil der Ruhe schwankt im Mittel um seine Mitte (Beitrag ≈ 0); Abweichungen entstehen nur aus echten Ursachen;
die KI-Vereinsführung löst Krisen (Kipper 1–2 je Liga und Saison, 70 % zum nächsten Start Ruhe > −10, Euphorie ≥ 20 Wochen ≤ 20 %).
Grundlage: `ruhe-eingaenge.md` (Eingänge, Gegenmittel, Diagnoselauf P8). Höchstens zwei Vorlagen; danach Konzeptfrage statt dritter Runde.

## Befund (P8, Beitrag zur Ruhe L1 / L2 / L3)
Fans +14 / +13 / +11 · Kabine +7…+12 / +5 / +1…+8 · Finanzen +5 / +5 / +4 · Mäzen +2 / +2 / 0 · Vorstand −4 / −9 / −12 → Ruhe +25 / +15 / +6.

## Punkte
| # | Schieflage | Ursache | Vorschlag | Art | Neuer Zustand / zweiter Weg? | Erwartung |
|---|---|---|---|---|---|---|
| 1 | Finanzen +5 für jeden gesunden Verein | `CALM.FINANCE[0] = +20` | Stufe 0 = 0 (Konto im Plan ist normal, kein Grund zur Freude) | Stellschraube | nein / nein | Ruhe −4…−5 überall |
| 2 | Fans +11…+15; Kabine-Ereignisse +4…+6 | zufällige Anlässe verteilen im Saldo Freude (zufall +52/−31, kabine +26/−20 Fans) | **Grundsatz „Zufall ist im Mittel neutral“**: in den zufälligen Anlässen (zufall, kabine, presse, baustelle) gleichen sich die Wirkungen auf Fans, Vorstand und Beziehungen je Anlass über die Ausgänge aus | Inhalt (Daten) | nein / nein | Fans −3…−8 Rohwert, Kabine −1…−3 |
| 3 | – | Spieltagsaktionen, Termine, Fanbetreuung, Lieblinge, volle Halle | **bleiben**: Arbeit des Vereins ist eine echte Ursache | – | – | Rest-Überhang der Fans bleibt sichtbar und wird nach Schritt 4 bewertet |
| 4 | Mäzen misst Vorstand an 50, Ruhe an 60 | Zahl in `lead/backers.ts` | an `CALM.MID.board` (60) ausrichten | Fehler | nein / nein | Mäzen −1…−2 |
| 5 | Vorstand −4…−13, Kipper Gehalt überzogen −10 | KI überzieht den Gehaltsrahmen; Ursache im Code offen (Kandidaten: Rahmen der neuen Saison unter vorab geschlossenen Verträgen, Kürzung in der Saison, Staff) | **Ursache messen** im Diagnoselauf (Zeile: Vereine über 100 %, Monat, Grund); Entscheidung in Vorlage 2 | Messung | – | – |
| 6 | Pleitenserie −5 je Saison, kein Gegenstück | einseitiger Abzug | bleibt wie entschieden (E3.44); **keine Siegesserie** (würde Euphorie verstärken) | – | – | Vorstand bleibt leicht unter 60 |
| 7a | Kein Trainerwechsel im Sommer | KI prüft nur in der Saison | nach der Saisonbilanz: Vertrauen unter der Geduld des Vereinstyps → Trainerwechsel mit der vorhandenen Regel (Nachfolger derselben Klasse, bezahlbar) | Regel, vorhandene Funktion | nein / nein | mehr Kipper zurück |
| 7b | Trainerwechsel gesperrt ab Stufe 2 | `COACH_FIRE.MAX_STAGE = 1` | 1 → 2 (Bezahlbarkeit prüft die Regel ohnehin) | Stellschraube | nein / nein | mehr Wechsel bei Krisenvereinen |
| 7c | Auflösung Unruhestifter nie | Kabine < −40 **und** Ruhe < −30, nur Stufe 0 | Kabine < −40 **oder** Ruhe < −40; bis Stufe 1 | Regel + Stellschraube | nein / nein | Auflösungen ≥ 0,3 je Liga |
| 8 | Feindschaften überdauern den Sommer | keine Abgabe zerstrittener Spieler | **nichts bauen**; nach Schritt 4 prüfen, ob Kabine zum Start noch ein Grund ist (P8: Kabine der Kipper zum Start ≈ 0) | – | – | – |
| 9 | Kabine L1 +7…+12 | stärkere Kader, mehr Integrationsfiguren (Annahme) | nichts bauen; nach 1–2 prüfen | – | – | – |

## Wirkungstabelle (wer liest, was geändert wird)
| Geändert | Wo es wirkt | Folge | Kennzahl |
|---|---|---|---|
| Finanzen Stufe 0, Fans, Mäzen, Vorstand → Führungslage | Ruhe; Druck von außen auf die Moral-Mitte (`OUTSIDE_W`); Trainerentlassung (Ruhe < −30); Auflösung; KI-Pressekonferenz; Lage-Anlässe (Raten aus der Lage) | Ruhe, Moral, Anlässe | Ruhe je Teil, Moral-Mitte, Moral-Phasen, Anlässe je Monat |
| Fans | Zuschauer, Dauerkarten, Sponsoren, Catering, Medientag, Auktion, Anlass-Bedingungen | Einnahmen | Vollvergleich: Auslastung, Jahresüberschuss, Vereine mit Verlust |
| Beziehungen (Ereignisse) | Kabine, Lager, Unruhestifter, bester Freund, Moral | Kabine | Kabine je Teil, Lager, Unruhestifter |
| Trainerwechsel (7a, 7b) | Vorstand +3, Fans +2, neuer Trainer (Beziehungen Spieler ↔ Trainer, Moral) | Kipper, Trainerwechsel | Trainerwechsel je Liga, Gegenmittel bei Kippern, zurück |
| Auflösung (7c) | Kader, Kabine, Geld (Abfindung) | Kipper | Auflösungen, Kabine der Kipper |

## Nicht geprüft
Anzeige für den menschlichen Manager (Saisonbilanz, Sommer-Neustart). Ultimaten (nur Mensch). Gehaltsplanung der KI (Punkt 5) erst nach Messung.

## Schritt 4 (nach Entscheidung)
Bauen, dann derselbe Diagnoselauf (p7 + Entscheidungen, Welten 11/12 × 4 Saisons, Laptop ≈ 20 min). Weiter, wenn: jeder Teil |Beitrag| ≤ 5 im Mittel
(Kabine L1 ausgenommen, Punkt 9), Euphorie ≥ 20 Wochen sinkt Richtung 20 %, zurück steigt, Kipper bleiben 1–2.
