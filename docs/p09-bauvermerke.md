# P-09 Bauvermerke

Entscheidungen und Abweichungen vom Konzept K-14 (Projekt `k14-konzept.md`), die im Bau getroffen wurden. Zweig `p09-ki-vereinsfuehrung`, Schalter je Baustein in `core/config/p09.ts`.

## Baustein 0 (B0)

- Schalter-Mechanik: zentrale Datei `config/p09.ts`, je Baustein ein Schalter, gilt für KI und Manager; technische Prüfung `P09_ALT=1 pnpm check:full --umbau` (Matthias 08.12.2026, Option A).
- B-10 an der Wurzel behoben: `signYouth` behält den Ausbildungsverein (KI und Befehl des Managers).
- E38: Restwert der Abstiegsklausel bei sicheren Vereinen 0,15 × 0,04 (Abstiegsrisiko im Modell) – gewollt; Rang aus der bestmöglichen Aufstellung (E42) erst in Baustein 2.
- E36: nur der Zuschuss der Nachverhandlung entfällt; der Zuschuss im Paket „Angriff“ bleibt bis Baustein 4 (E8).

## Baustein 1 (B1)

- B-07 (Dauerkarten als Versicherung) wandert in Baustein 2 – es gibt nur die Bewertung im Stresstest, keine Mechanik (Matthias, Option A).
- Ticketpreise (E26, E39; Variante A): Schritt 5 %, Erhöhen ab 95 % Auslastung, Senken unter 70 %, Grenzen 75 % bis 100/110/118 % des üblichen Preises je Preishaltung. KI-Vereine starten neue Welten beim Zielpreis ihrer Preishaltung (bisher erreichten sie ihn monatlich).
- Sperre für den Manager ab dem Dauerkartenverkauf (12.08.) statt ab dem 07.08. – Preise und Dauerkarten passen so zusammen.
- Playoff- und Topspiel-Aufschlag bleiben als Teil der Preisstruktur der Saison und sind mit den Preisen gesperrt (Matthias, Option A; Konzept nahm „kein Playoff-Preis“ an).
- Stilllegen (E21, Variante A): Räume, VIP, Kioske, Komfort, Akademie (Eisflächen, Leistungszentrum, Internat); Erhalt 25 %, Gebühr 10 % der Bausumme, 3 Monate. Felder optional statt Schema-Bruch (alte Spielstände bleiben gültig). KI bis Baustein 2 nur: Räume nach Abstieg still, nach Aufstieg wieder offen; Akademie erst Baustein 6.
- Betriebsstufen (E47, E19, Variante B): Art je Bereich als Daten; dreistufige Bereiche vorläufig degressiv (siehe `docs/betrieb.md`). E19 für Räume, Komfort, VIP, Akademie als „Ertrag je Euro halbiert sich je Stufe“ gelesen – dort schon erfüllt, deshalb unverändert.

## Vorgaben für den Durchbau (Matthias 09.12.2026, 00:10)

- Bausteine 2–6 nacheinander ohne Rückfragen bauen; neue Fragen entscheidet Claude im Sinne des Konzepts und vermerkt sie hier (Abschnitt „Entscheidungen im Durchbau“). Danach Abschlusstest (8 Welten × 15 Saisons), bei größeren Abweichungen Ursache suchen, Parameter selbst nachjustieren, erneut testen; Erweiterungen des Konzepts nur im Rahmen der Grundprinzipien.
- **Geduld (E46):** Amortisation höchstens 2 / 4 / 6 / 8 Jahre (ungeduldig / mittel / geduldig / sehr geduldig), Eigenart je Verein ±1 Jahr.
- **Risikofreude (E46, E32):** schlechter Fall endet höchstens bei 0 € / halbe Kreditlinie / ganze Kreditlinie (vorsichtig / mittel / risikofreudig), Eigenart ±1/4 der Kreditlinie.
- **Aufträge (E6, E34, E44):** sportlich (Playoffs erreichen, Klassenerhalt sichern, eine Stufe über dem Saisonziel, zwei Eigengewächse mit festem Platz) plus lagebezogen (Ausbau finanzieren bei dauerhaft voller Halle, Fanbasis steigern); Schwelle Vertrauen unter 45, erfüllt +12, verfehlt −6; erfüllt nur höchstens eine Stufe unter dem Saisonziel, Abstieg nie.
- **Leitlinien-Entwurf (Abschnitt 11) und E40 a–j:** so bauen.
- **Baustein 7:** nur bauen, wenn der Abschlusstest nahe an den Zielwerten liegt; sonst als offen vermerken.
- **Nachjustieren bei:** Insolvenzen und Sanierungsfällen (O-02) sowie Polster und Ergebnis je Liga. Was „größer“ heißt, entscheidet Claude von Fall zu Fall.

## Entscheidungen im Durchbau

1. **Charakter schon in Baustein 2** (09.12., Claude): Der Stresstest braucht die Risikofreude, deshalb liegt der Charakter (E46) mit Eigenart als reine Rechnung (`lead/character.ts`, kein Zustand) schon in Baustein 2. Die Verschiebung durch das Vertrauen (E5) wirkt erst mit Schalter B4.
2. **Schlechter Fall der Saison** (Claude): Zuschauer −12 % auf Spieltagserlöse ohne Dauerkarten (B-07/E48 über den Dauerkartenanteil der Vorsaison), keine Playoffs, Prämien +2 % der Spielergehälter, freie Sponsorenflächen zur Hälfte; Mäzen mindert ihn um den halben erbittbaren Betrag (E3/E40g). Feste Härte, die Risikofreude steuert nur den Boden (deine Antwort).
3. **Strukturrisiken** (Claude): Abstieg = halber Einnahmenrückgang zur nächsttieferen Liga (nur Saisonziel Klassenerhalt), auslaufende Sponsoren mit 60 % Ersatz, Mäzen-Ausstieg unter Stimmung 40. Baukredite stehen schon in den laufenden Kosten.
4. **Rahmen** (Claude): Etat = sichere Einnahmen (ohne Playoffs; ab Ziel Viertelfinale zwei Playoff-Heimspiele ohne Dauerkartenplätze) − Tilgung; unter der Untergrenze Aufbau 34 % der Lücke je Saison; über der Obergrenze Einmalgeld = ⅓ des Überschusses je Saison. Kein Zielüberschuss und kein Puffer bei dünner Kasse mehr (W-07/W-10 ersetzt).
5. **Eskalation** (Claude): monatlich aus der Hochrechnung; Stufe 2 vergleicht den schlechten Fall des Saisonrests (anteilig) mit dem Boden; Abstand 2 % des Umsatzes. Nervöse Vorstände (Geduld ≤ 4) legen in Stufe 2 Räume über der Lizenzauflage und eine Stufe des Leistungszentrums still. Notausgang KI: höchstens 2 Auflösungen je Monat, schlechtestes Preis-Leistungs-Verhältnis zuerst. Abfindung 50 % (verhandelt) bzw. 80 % (erzwungen), Glaubwürdigkeit −0,03 bzw. −0,12, Erholung +0,004 je Monat.
6. **Rang aus bestmöglicher Aufstellung (E42)** gilt für die ganze Stärkerangliste (`strengthRanking`), also auch für den Sportwert im Angebotsnutzen – sonst wären Ziel und Klauselwert uneinheitlich.
7. **Vorplanung der KI** (Claude, nach zwei Rauchtests B3): Die Kaderplanung bindet für die nächste Saison immer höchstens den erwarteten Rahmen der nächsten Saison (mit Tilgung), weil Abgeben nach E10 entfällt. Ohne diese Grenze lagen im Rauchtest einzelne Vereine bis 50 % über dem Rahmen, mit 1,75 Sanierungsfällen je Sommer und 4 Insolvenzen je Welt und 10 Saisons (ohne B3: 0).
8. **Anträge** (Claude): „sportliche Chance“ = Platz höchstens 2 hinter dem Zielplatz der nächsten Stufe und Kandidat mindestens 1,5 besser als der Schwächste der Position; „Ersatz“ = Stammspieler (Top 9 F / 4 D / 1 G) fällt mindestens 30 Tage aus.
9. **Leitlinien-Werte** (Claude): Zahlungsbereitschaft 0 / +10 % / +20 % über Markt, 1/2/3 Nachbesserungen; Einzelvertrag höchstens 15/12/10 % des Rahmens (fest/normal/flexibel); Kaderbreite Mindestbesetzung / Soll / Soll+1; Eiszeit für Junge (bis 22) Vorsprung 0/4/10 Auswahlpunkte.
10. **Aufträge, Anspruch** (Claude): Anspruch = Rang nach Grundniveau der Fanbasis über alle Vereine (Standort + Historie); Planungsnote ab 3 Plätzen Lücke, −2/−4/−6 Vertrauen je Jahr in Folge; Zurücksetzer nach 12 Monaten unter 30 auf 50.
11. **Pflicht-Oberfläche (E49)** schon mit Baustein 4: Block „Vorstand“ in der Saisonkalkulation (Polster-Ziel, Tilgungspfad, Lage, Saisonziel vorläufig/endgültig, Auftrag, Charakter), Karte „Notausgang“ in der Notlage, Charakter und Ausrichtung im Vereinsprofil, Meldungen (Saisonziel endgültig, Stufen, Auflösungen; Zeitung: Aufträge anderer Vereine, Notlage ab Stufe 3). Die Preissperre kam mit Baustein 1.
12. **Wissen (Baustein 5)** (Claude): Grundgenauigkeit Spieler 8 %, Einnahmen 6 %, Jugend 25 %, eigene Stärke 3 % (Streuung), bestes Personal verkleinert sie um bis zu 70 % (Jugend 60 %). Spieler: Scouts und Sportdirektor, der Bessere zählt. Geschätzt werden Spieltagserlöse und freie Sponsorenflächen (Planung), die eigene Stärke (Saisonziel), Potenzial fremder Spieler und der eigenen Talente, Erträge der Investitionen.
13. **Bewertung über den Zeithorizont** (Claude): Gewichte Jetzt/Zukunft 1/0, 0,65/0,35, 0,35/0,65; Zukunft = Stärke in zwei Jahren (bis 25: Anteil der Lücke zum gesehenen Potenzial, ab 31: −4 %). Abstiegsklausel nach Alter ×1,5 (bis 24) / ×1 / ×0,5 (ab 30).
14. **Talente** (Claude): Die KI übernimmt nach geschätztem Potenzial; Zeithorizont „Zukunft“ einen Talent mehr.
15. **Investitionswahl (Baustein 6)** (Claude): Ertrag einer Stufe = Wirkung × Bezugsgröße (Vertrieb: Ticketerlöse nach Dauerkartenanteil; Marketing: Image × Sponsoren + Fanshop + Fanbasis-Punkte × Erlös je Punkt × halbe Geduld; Fanbetreuung: Stimmung auf Ticketerlöse; Medienteam, Läden: direkte Rechnung). Versicherung: vorsichtig stark, abwägend normal, risikofreudig sparsam. Sport: mit Einmalgeld eine Stufe höher, nie unter normal. Halle: Ausbau-Lust = Geduld ÷ 8, Amortisation gegen die Geduld, Eigenmittel nur über der Untergrenze. Akademie: geduldig (≥ 6 Jahre) baut aus, abwartend nur mit Einmalgeld, ungeduldig nicht; Abbau des Betriebs nur bei nervösen Vorständen ab Stufe 2. Preishaltung: geduldig und vorsichtig fanfreundlich, ungeduldig oder risikofreudig gewinnorientiert, sonst ausgewogen.
16. **Tests der alten Regeln** laufen mit Schalter „alt“ (W-07, W-10, Notbremse, Startpreise, Zuschuss „Angriff“, Ausbau-Lust nach Vereinstyp). Plausibilitätsgrenze der Exit-Gespräche 15 → 12 (die KI bietet mit der neuen Bewertung anders).

## Abschlussprüfung (09.12.2026, nachts)

Sichtung `sicht-1` (3 Welten × 6 Saisons, alle Schalter neu gegen alle alt): Jahresüberschuss Liga 1/2/3 5,5 / 1,5 / 2,4 % (alt 3,1 / 0,5 / 1,3 %), Polster Liga 1 20 % (alt 15 %), aber 1,1 Sanierungsfälle je Sommer (alt 0,06) und 1,7 Insolvenzen je Welt und 10 Saisons (alt 0). Ursachen (Vereinsverläufe in den Rohdaten):

17. **Sanierungsfall passte nicht zu E41** (Claude): Die Sommerprüfung verlangte weiter „mit den bestehenden Verträgen in einer Saison zurück über 0“. Nach E41 ist nach einem Minusjahr aber der Tilgungspfad das Ziel (34 % je Saison). Jeder Verein mit mehr Schulden als eine Tilgungsrate wurde so automatisch Sanierungsfall, obwohl er auf dem Pfad lag. Neu (Schalter B2): Sanierungsfall, wenn der Ausblick die Tilgungsrate nicht schafft (`data/offseason.ts`).
18. **Vorplanung band mehr als den nächsten Rahmen** (Claude): `expectedFrameNext` rechnete noch nach der alten Regel (alle erwarteten Playoffs, Zielüberschuss, kein Aufbau). Für Vereine mit Playoff-Ziel oder dünnem Polster lag die Grenze der Vorplanung damit über dem Rahmen, den die Sommerplanung später setzte; Folge Gehälter bis 30 % über dem Rahmen. Neu: gleiche Rechnung wie die Sommerplanung (sichere Playoff-Heimspiele, Aufbau unter der Untergrenze, Einmalgeld über der Obergrenze; Korridor der laufenden Saison als Schätzung).
19. **Abstiegsklausel nach Absicherung** (Claude): Abgestiegene Vereine trugen den ganzen Kader eine Liga tiefer (Gehälter 50–60 % über dem neuen Rahmen), weil „normal“ die Klausel nur beim Aufsteiger nutzte und das Abgeben zu Saisonbeginn nach E10 entfällt. Da die Klausel seit B0 fair bepreist ist (Versicherung mit Prämie), gilt jetzt: flexibel = jeder Verein ohne Playoff-Ziel, normal = Abstiegskampf und Aufsteiger, fest = nie (`wantsRelegationClause`).

Abschlusstest `abschluss-1` (8 Welten × 15 Saisons, neu gegen alt, mit 17–19): Jahresüberschuss Liga 1/2/3 4,7 / 2,1 / 1,6 % (alt 3,6 / 1,3 / 1,7), Sanierungsfälle 1,7 je Sommer (alt 0,7), Insolvenzen 1,6 je Welt und 10 Saisons (alt 0,25), Rahmen Liga 1 nur zu 77 % genutzt (alt 91 %). Verläufe der Insolvenzfälle: (a) Absteiger aus Liga 2 mit Gehältern 60–100 % über dem Rahmen der Liga 3; (b) Dauer-Tabellenende der Liga 3 mit Jahr für Jahr −100 bis −200 T€, der Rahmen sinkt mit der Tilgung, die Verträge nicht.

20. **Notausgang im Sommer** (Claude): Abgeben zum Saisonbeginn bleibt nach E10 abgeschafft, aber in der Notlage (Konto im Minus und Stufe 3 bzw. Sanierungsfall) löst die KI zum Saisonbeginn bis auf den Rahmen auf (Abfindung wie bisher). Ergebnis `abschluss-2`: Insolvenzen 1,4, Sanierungsfälle 1,6 – zu wenig Wirkung, weil der Sanierungsfall vorher entschieden wird.
21. **Sanierungsfall mit Notausgang, Abstieg als Notlage** (Claude, Erweiterung von E40j im Sinne der Richtlinie „Notausgang nur in echter Notlage“): Reichen im Sanierungsfall die kostenlosen Auflösungen nicht für das Ziel, löst die KI mit Abfindung auf (Mindestbesetzung 13/8/2 bleibt). Ein Absteiger, der mit den bestehenden Verträgen in der neuen Liga die Kreditlinie reißt, gilt zum Saisonbeginn als Notlage, auch wenn das Konto noch knapp im Plus ist – sonst wäre der Notausgang erst offen, wenn das Geld schon verbraucht ist.
22. **Beobachtung Planabweichung** (offen, für Matthias): Gegen die Hochrechnung der Planung liegen Vereine mit Saisonziel Klassenerhalt im Ist um etwa 4–6 % des Umsatzes darunter (Liga 3 im Schnitt −2 %), Playoff-Vereine darüber. Ohne Zielüberschuss (E7) wandern die schwächsten Vereine so dauerhaft unter die Untergrenze. Nicht nachgeregelt, weil ein pauschaler Abschlag eine Hilfsgröße wäre; Kandidaten für eine echte Ursache: Sponsorenboni pauschal 15 % für alle (`CALC.SPONSOR_EXTRA`), Kosten der Playdowns nicht in der Planung.
23. **Beobachtung S15 Liga 1** (offen, Messregel E19): Spitzenvereine der Liga 1 nutzen den Rahmen nur zu 70–80 %; das Einmalgeld findet bei vollem Kader keine Verwendung (Tausch entfällt nach E10), das Konto wächst weiter (Mittel Liga 1 von 2,7 auf 14,5 Mio.). Der Jahresüberschuss Liga 1 fällt über die Saisons von 8 auf rund 3 %.

Abschlusstest `abschluss-3` (mit 17–21, 8 Welten × 15 Saisons, neu → alt): Jahresüberschuss Liga 1/2/3 4,3 / 2,0 / 1,4 % (alt 3,6 / 1,3 / 1,7; K-13-Baseline 3,5 / 1,7 / 2,4), Polster Liga 1/2 23 / 21 % (alt 17 / 15), Sanierungsfälle 1,3 je Sommer (alt 0,7; Ziel höchstens 3), Insolvenzen 1,2 je Welt und 10 Saisons (alt 0,25; Ziel höchstens 1; Unterschied mit 8 Welten nicht sicher unterscheidbar), Aufsteiger hält Liga 2 71 % (alt 68), Vereine ohne neue Talente Liga 3 10 % (alt 23), Stärke-Drift je Liga +0,2 bis +0,35 höher. Verlauf je Lauf: Insolvenzen 1,6 → 1,4 → 1,2.

24. **Abbruch der Nachjustierung nach drei Läufen** (Claude): Ein weiterer Lauf dauert gut 70 Minuten; die verbleibenden Abweichungen (Insolvenzen knapp über dem Ziel, Liga 1 über dem Zielband) hängen an den Beobachtungen 22 und 23, die eine Entscheidung brauchen (keine Hilfsgröße ohne Rücksprache). **Baustein 7 bleibt offen**, weil Insolvenzen und Ergebnis Liga 1 noch nicht im Ziel liegen.

## Entscheidungen Matthias nach dem Abschlusstest (09.12.2026, morgens)

25. **Notausgang für Absteiger (zu 21): Variante C.** Erzwungene Auflösung beim Abstieg nur zum vollen Preis (80 % Abfindung, Glaubwürdigkeit −0,12), damit Abstiegsklausel und Ligaklausel klar besser bleiben (gratis, ohne Rufschaden). Dazu bekommen in der Startwelt die schwächsten 6–7 Vereine **jeder Liga** (auch Liga 3, vorsorglich für eine spätere Liga 4) für ihre 10 teuersten Spieler eine Ausstiegsklausel für den Abstiegsfall. Umsetzung und Messlauf erst nach Matthias' Durchsicht der übrigen Punkte.

26. **O-29: Ursache beheben statt Abschlag (Matthias).** Diagnose 2 Welten × 6 Saisons, Plan (Saisonkalkulation) gegen Ist je Posten, Vereine mit Ziel Klassenerhalt gesamt −4,2 / −5,2 / −4,8 % des Umsatzes (Liga 1/2/3), Playoff-Vereine +2,9 / +3,5 / −1,8 %:
    - Sponsoren (pauschal 15 % Boni für alle) bestätigt: Klassenerhalt −2,5 / −0,7 / −1,3 %, Playoff-Vereine +2,8 / +4,2 / +2,3 %.
    - Tickets: Klassenerhalt −1,3 / −2,3 / −1,3 % (Lernfaktor aus der Vorsaison hinkt bei schlechter Saison nach).
    - Gehälter in der Saison: Klassenerhalt −0,6 / −0,6 / −1,3 %.
    - Playdown-Kosten nicht bestätigt (kein eigener Posten auffällig; Reisen Liga 3 −0,5 % bei allen Gruppen).
    - Spieltagskosten (Spieltag, Betrieb, Ordner) bei allen Gruppen −1,5 bis −2,5 %, aber durch Catering-Erlöse ausgeglichen – keine Schlagseite nach Ziel.
    Einbau erst auf ausdrückliches Wort von Matthias.
27. **O-30 (Matthias): Verlängerungen eigener Spieler über Markt mit Einmalgeld erlaubt.** Dazu Vorschlag Matthias: Meister- und Finalprämien in den Verträgen (zu den vorhandenen Punkt- und Playoff-Prämien `contract.bonus`), teuer für den Verein, attraktiv für Spieler, die zu Spitzenvereinen wechseln – nimmt Einmalgeld an der Quelle (Playoff-Erlöse über den sicheren Heimspielen) aus dem Spiel. Umfang in P-09 offen (Rückfrage). Einbau erst nach „Butterblume“.
