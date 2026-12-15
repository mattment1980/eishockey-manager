# P-23 Vereinsprestige und Vereinsgelände – Konzept K-19

Stand: 15.12.2026, 22:00 · Backlog P-23 (K-19, O-35) · Entscheidungen Schritt für Schritt mit Matthias im Konzept-Chat. Nichts gebaut, nichts simuliert; alle Zahlen sind Startwerte für `config/` und werden in T-14 eingestellt. Ersetzt den Ideenstand `p23-strahlkraft.md` (Claude-Projekt, 11.12.2026). Entwürfe der Oberfläche: Claude-Projekt, Zeichenfläche „Stadion & Gelände – Entwürfe K-19“.

## Fahrplan

1. Zielbild und Erwartung ✔
2. Preise, Unterhalt, Vertrauen ✔
3. Katalog und Stufen ✔
4. Oberfläche ✔ (Richtung; Bilder offen)
5. KI ✔
6. Verfall und Renovierung ✔
7. Startwelt ✔
8. Offene Punkte klären, Nachprüfung am Code ✔ (N1–N10)
9. Bauanleitung `docs/p23-bauanleitung.md`, Prompt-Liste `docs/p23-bilder-prompt.md`

## Kurzfassung

Wer in Liga 1 über Jahre Erfolg hat, von dem erwartet die Vereinsführung ein Vereinsgelände, das zum Erfolg passt („Wir sind fünfmal Meister geworden und sitzen immer noch in dieser Hütte“). Der Manager baut dafür Prestigebauten auf dem Vereinsgelände: Geschäftsstelle, Ruhmeshalle, Statuen, Lounges. Die Bauten haben **keine Wirkung auf die Spielmechanik**. Bleibt das Gelände deutlich hinter der Erwartung zurück, sinkt das Vertrauen der Vereinsführung leicht. Gilt für Manager und KI gleich.

## Entscheidungen

| Nr. | Thema | Entscheidung (Matthias, 15.12.2026) |
|---|---|---|
| V1 | Grundsatz | Geldsenken haben **keinen Einfluss auf die Spielmechanik** (ersetzt „Senken sollen sportlich etwas bringen“ vom 11./12.12.). Es entfallen: Vorteil bei Angeboten an Spieler und Staff, Anschaffungen mit sportlicher Wirkung (Skatemill, Schusslabor, Kältekammer). Kein Topf, den die Führung selbst ausgibt. |
| V2 | Treiber der Erwartung | **Nur sportlicher Erfolg**, rollierend über die Jahre: Siegquote der Hauptrunde und Abschneiden in den Playoffs. Nicht Liga, nicht Umsatz, nicht Überschuss. Geld zählt nur als Schutz: Die Erwartung ruht im Sanierungsfall. |
| V3 | Liegengebliebenes Geld | Reiche Vereine ohne Erfolg sollen in den Sport investieren (Zielfunktion der KI). Das löst nicht K-19, sondern die Kaderseite: **O-58, in T-14** (Schicht Kader und Markt). |
| V4 | Saisonwert | 0–100 = Siegquote der Hauptrunde × 50 + Playoffs (Pre-Playoffs 5, Viertelfinale 15, Halbfinale 25, Finale 35, Meister 50). Beispiel: Meister mit 70 % Siegen = 85; Mittelfeld ohne Playoffs = 25. |
| V5 | Fortschreibung | **Gleitend**, kein festes Fenster: Die Erwartung rückt je Saison um 20 % Richtung Saisonwert (wie der Anspruch, ein gespeicherter Wert je Verein). Ein einzelner Titel aus dem Mittelfeld hebt sie um 12 Punkte und schmilzt wieder ab; hohe Werte entstehen nur durch Serienerfolg. |
| V6 | Ligaebene | Faktor auf den Saisonwert: Liga 1 **1,0** · Liga 2 **0,1** · Liga 3 **0**. In Liga 2 und 3 entsteht so gut wie kein Anspruch – die Vereine wollen erst nach oben. Absteiger nehmen die Erwartung mit, sie schmilzt ab; Aufsteiger starten niedrig. |
| V7 | Prestige | Jedes Bauwerk bringt Prestige-Punkte. Erfüllt ist die Erwartung, wenn Prestige ≥ Erwartung. Die **Grundausstattung** nach Lizenzauflage Liga 1 zählt **25 Punkte** (Niveau eines Mittelfeldvereins). |
| V8 | Preise | **Feste Preise für alle Vereine**, nicht nach Umsatz. Gerechnet wird mit Anschaffungskosten und danach Unterhalt, nicht mit Kosten je Saison. |
| V9 | Preisstaffel | Preis je Punkt nach **Stufe des Bauwerks**: 100 / 150 / 250 / 350 / 450 / 550 T€ (Stufe 1–6). Am Anfang günstig, hinten raus teurer: Wer zwei-, dreimal im Viertelfinale war, soll sich nicht verschulden und sportlich weiter nach oben wollen. Statuen: 300 T€, jede weitere +200 T€. Ganzer Katalog ≈ 24,5 Mio. €. |
| V10 | Bauzeit | Einige Monate: 2 / 2 / 3 / 4 / 5 / 6 Monate (Stufe 1–6). |
| V11 | Unterhalt | **Wartung = der vorhandene Unterhalt**, kein zweiter Kostenposten. Für Prestigebauten **12 %** der Bausumme je Saison (übrige Anlagen weiter 6 %), je Baufläche schaltbar. |
| V12 | Vertrauen | Wie die Planungsnote: bis **10 Punkte** Rückstand frei; darüber **2 Vertrauen je Jahr in Folge**, höchstens 3 Jahre gezählt (bis 6 je Saison). Ruht beim Aufsteiger und im Sanierungsfall. Kader geht vor Prestige – der Abzug soll nicht hart sein. |
| V13 | Ort | Alles steht auf dem **Vereinsgelände**, unabhängig vom Hallenbesitz (auch bei Betreiberhalle). |
| V14 | Katalog | 40 Bauschritte, 75 Punkte (Tabelle unten). Viele Stufen, damit die Kosten fein gestuft sind und es jedes Jahr etwas Neues gibt. Nicht im Katalog: Medienzentrum (gibt es schon), Bannerwand als Kaufobjekt (soll nichts kosten). |
| V15 | Ruhmeshalle | Eigener Unterreiter. Inhalte hängen an den Stufen des Museums: **Pokale** ab Stufe 1 (je Titel einer, kostenlos) · **Trikots** ab Stufe 3 für Spieler, die aufgehört haben und mehr als 10 Saisons für den Verein gespielt haben, mit Bild und Statistik · **Bestenlisten** ab Stufe 4 (Top 3 Scorer aller Zeiten, Top 3 „Bad Guys“, meiste Spiele …). Später erweiterbar. |
| V16 | Statuen | Erst wenn die Ruhmeshalle steht (Museum Stufe 3) und der Spieler darin ist. Wer keine Legende hat, braucht keine Statuen. |
| V17 | Vorhandenes | **VIP und Komfort** auf Stufe 3 zählen mit je 2 Punkten mit, sonst unverändert (Preis, Wirkung, 6 % Unterhalt). Der **Presseraum zählt nicht**. |
| V18 | Oberfläche | Reiter Verein › „Ausbau“ wird **„Stadion & Gelände“** mit Unterreitern Halle · Vereinsgelände · Ruhmeshalle. Großer Bildschirm: Geländebild mit Bauflächen (Entwurf A); Handy: Bauflächen als Karten (Entwurf B). Oben Band „Ansehen des Vereins“: Balken, Marke für die Erwartung, ein Satz in Worten – ohne Engine-Zahlen. Es soll richtig gut aussehen („dass man echt Bock hat, da was zu machen“); viele Bilder sind in Ordnung. |
| V19 | KI | Einmal je Sommer (dazu aus dem Winter-Überschuss). **Kader vor rentablen Investitionen vor Prestige**, nie auf Kredit. Rückstand bis 10 Punkte: nur mit „Geld übrig“ (Konto über 15 % des Umsatzes); darüber: bis zur Reserve (12 %). Billigster Punkt zuerst, höchstens 3 Bauschritte je Sommer. Statuen automatisch für die nächste Legende. Ab Eskalationsstufe 1 nichts Neues, ab Stufe 2 Unterhalt der Prestigebauten einstellen; später renovieren, wenn wieder Geld übrig ist. Vereinstypen vorerst gleich. |
| V20 | Verfall | Unterhalt hält den Zustand. Ohne Unterhalt sinkt der Prestige-Beitrag je Saison um 10 / 20 / 30 / 40 %: Gepflegt (erstes Jahr „Neu“) 100 % → Vernachlässigt 90 % → Verfällt 70 % → Baufällig 40 % → Ruine 0 %. Die Stufen bleiben erhalten. |
| V21 | Renovierung | Kostet den ausgelassenen Unterhalt **plus 50 %**, dauert 2 Monate; nach 4 Jahren gedeckelt (72 % der Bausumme). Aussetzen lohnt nur, wenn man das Bauwerk wirklich aufgibt. |
| V22 | Geltung des Verfalls | Nur für die neuen Prestigebauten. Räume, VIP, Komfort und Tribünen der Halle bleiben wie heute (Unterhalt 6 %, Stilllegen E21); Lizenzauflagen unberührt. Umstellung der Halle vielleicht später. |
| V23 | Startwelt | **Alle starten ohne Prestigebauten und ohne Erwartung** (Erwartung 0) – es ist ja noch niemand Meister geworden. |
| V25 | Legenden | **Nur im Spiel erspielt** (Option A): keine erfundenen Altlegenden, keine angerechneten Vorjahre. Aufnahme in die Ruhmeshalle automatisch. Folge: In den ersten gut 10 Jahren sind Trikots und Statuen leer und höchstens 65 der 75 Punkte erreichbar. Vorjahre anrechnen wäre ein späterer Ausbau. |
| V26 | Meldungen | Zeile „Ansehen“ in der Saisonbilanz der Vereinsführung (in Worten, wie die Planungsnote). **Fenster** nur dreimal: Rückstand überschreitet erstmals die Toleranz (mit Zitat der Vereinsführung, einmal) · letzte Stufe einer Baufläche oder Statue fertig · Spieler in die Ruhmeshalle aufgenommen (Bild, Jahre, Statistik). Nur Liste: übrige Bauschritte fertig, Bauwerk baufällig. Zwei neue Meldungsarten: „Ansehen des Vereins“ (Gruppe Finanzen und Mäzen), „Ruhmeshalle“ (Gruppe Ereignisse und Termine); Bauschritte über die vorhandene Art „Ausbau fertig“. |
| V27 | Bilder | **Gleich anständig** (Option A): ein Bild je Bauschritt (40), je Baufläche ein eigenes Verfallsbild (8), dazu das Gelände als nahtloses Bild, in das die Bauten eingesetzt werden – 49 Bilder. Keine abgespeckte Fassung mit Kacheln. Prompt-Liste `docs/p23-bilder-prompt.md`. |
| V28 | Bilder: Rückfall | Das Geländebild mit eingesetzten Bauten wird **als Versuch** gebaut (Matthias 15.12.2026, 22:49: „so richtig überzeugt bin ich noch nicht“; Probe Paket 45 technisch in Ordnung). Die Oberfläche wird so gebaut, dass ohne Eingriff in die Spiellogik auf **Kacheln mit Bildern im bisherigen fotografischen Stil** umgeschwenkt werden kann. Entscheidung nach dem ersten Einbau der Pakete 45–49. |
| V24 | Reihenfolge | P-23 wird direkt nach P-25 gebaut, vor T-14. Ziel ist zuerst eine spielfähige Version; Verfeinerung später. |

## Katalog (V14)

Punkte je Stufe in Klammern; Preis je Punkt nach V9.

| Baufläche | Stufen | Punkte | Bausumme |
|---|---|---|---|
| Geschäftsstelle | Empfang (1) · Besprechungsräume (2) · Fassade mit Wappen (2) · Vorstandsetage (3) · Anbau mit Atrium (3) · Repräsentativer Neubau (4) | 15 | 5,50 Mio. € |
| Vereinsmuseum und Ruhmeshalle | Vitrine im Foyer (1) · Pokalraum (1) · Trikotgalerie (2) · Statistikwand (2) · Multimedia-Rundgang (3) · Erlebniswelt mit Kino (3) | 12 | 4,45 Mio. € |
| Präsidentenlounge | Ehrenplätze (1) · Ehrenloge (2) · Kaminzimmer (2) · Lounge mit Bar (3) · Dachterrasse (3) | 11 | 3,30 Mio. € |
| Statuenallee | 5 Sockel, je Statue (2) | 10 | 3,50 Mio. € |
| Vorplatz und Eingangsportal | Gepflasterter Vorplatz (1) · Fahnenallee (1) · Eingangsportal (2) · Brunnen und Beleuchtung (2) · Fanmeile mit LED-Wand (3) | 9 | 2,80 Mio. € |
| Players Lounge | Aufenthaltsraum (1) · Küche mit Koch (1) · Kino und Spielzimmer (2) · Wellnessbereich (2) · Familienbereich (2) | 8 | 2,35 Mio. € |
| Kunstsammlung (braucht Geschäftsstelle) | Vereinsfotos (1) · Gemälde aus der Region (1) · Skulptur im Foyer (1) · Wechselausstellung (2) · Sammlung mit Leihgaben (2) | 7 | 2,10 Mio. € |
| Busdepot | Bus im Vereinsdesign (1) · Luxusbus (1) · Fuhrpark im Vereinsdesign (1) | 3 | 0,50 Mio. € |
| **Summe** | 40 Bauschritte | **75** | **24,50 Mio. €** |

## Größenordnung (Überschlag am Schreibtisch, nicht gemessen)

| Verein | Erwartung | Punkte über Grundausstattung | Anlagen (günstigster Weg) | Unterhalt je Saison |
|---|---|---|---|---|
| Mittelfeld ohne Playoffs | 25 | 0 | – | – |
| Regelmäßiger Viertelfinalist | ≈ 45 | 20 | ≈ 3 Mio. € | ≈ 0,4 Mio. € |
| Dauermeister | ≈ 80 | 55 | ≈ 15 Mio. € | ≈ 1,8 Mio. € |

- Anlass war der Befund T-10: Spitzenvereine legen 1,3–2,6 Mio. € je Saison zurück. Der Dauermeister liegt mit ≈ 1,8 Mio. € Unterhalt in dieser Spanne.
- Start bei Erwartung 0 (V23): Ein Dauermeister liegt nach 3 Saisons bei ≈ 41 und damit erstmals über der Toleranz; ein Viertelfinalist erst nach etwa 7 Saisons.
- Der günstigste Weg führt in die Breite (überall Stufe 1 und 2, dann höher). Prachtbauten bleiben den Spitzenvereinen.

## Trade-offs (offengelegt)

- **Erfolg kostet.** Der Manager wird für Titel mit Erwartung „belohnt“. Das trägt nur, wenn die Bauten selbst Freude machen – Bilder und Ruhmeshalle sind deshalb wichtiger als die Zahlen.
- **Unterhalt drückt den Gehaltsrahmen** (steht in den geplanten übrigen Kosten). Das ist die gewollte Senke, bremst Seriensieger aber etwas; Größe in T-14 messen.
- **Mittelfeld bleibt unberührt.** Liegengebliebenes Geld mittelmäßiger Vereine löst K-19 nicht (V3, O-58).
- **O-35** („nur Gehälter“ bleibt vorn): bleibt sportlich richtig, weil Prestige nichts bringt – gewollt (V1, „Kader = besser als Prestige“). Der Preis dafür ist allein das Vertrauen.
- **Ohne Kredit** kann ein erfolgreicher, klammer Verein die Erwartung nicht erfüllen und zahlt mit Vertrauen; in T-14 den Zurücksetzer der Vereinsspitze beobachten.
- **Zwei Regeln im selben Reiter:** Stilllegen in der Halle, Verfall auf dem Gelände (V22).
- **KI ohne Charakter:** „Billigster Punkt zuerst“ macht die KI-Vereine ähnlich; Vorlieben je Verein wären ein späterer Ausbau.

## Offene Punkte (vor der Bauanleitung)

1. ~~Meldungen~~ entschieden (V26).
2. ~~Legenden~~ entschieden (V25).
3. ~~Bilder~~ entschieden (V27); Prompt-Liste steht aus.
4. ~~O-48~~ nach T-14 umgehängt (Matthias 15.12.2026).
5. ~~Nachprüfung am Code~~ erledigt (Abschnitt unten).

## Nachprüfung am Code (15.12.2026, nur gelesen, kein Lauf)

| Nr. | Thema | Befund | Folge für den Bau |
|---|---|---|---|
| N1 | Saisonwert | `board/board.ts achieved()` liefert die Playoff-Stufe je Verein (0 Klassenerhalt … 5 Meister); Siege stehen in der Tabelle (`w`, `otw`, `gp`). | Siegquote = (Siege + Siege nach Verlängerung) ÷ Spiele; Ligaschnitt damit genau 50 %. Kein neues Datenfeld nötig. |
| N2 | Ort der Erwartung | Anspruch und Planungsnote liegen in `lead/trust.ts leadReview`, Zustand an `club.lead`. | Erwartung und Jahre in Folge als weitere Felder an `club.lead`, Auswertung in `leadReview`; Zeile „Ansehen“ entsteht dort. |
| N3 | Ort der Bauten | `arena` liegt unter `lead`, `finance` und `club`. | Bauten, Preise, Unterhalt, Verfall als neuer Ordner in `arena`; `lead` liest die Prestige-Summe, `finance` den Unterhalt, die KI-Regel kommt nach `club`. Kein Import nach oben. |
| N4 | Bauaufträge | Bauzeit, Bezahlen und Fertigstellen gibt es für die Halle (`arena/venue/build.ts`, `venue.builds`). KI-Bauten sind heute sofort fertig. | Auftrag mit Bauzeit wiederverwenden; KI baut wie bisher ohne Bauzeit. |
| N5 | Karrieredaten | Jede Saisonzeile der Karriere trägt den Verein (`StatLine.clubId`) mit Spielen, Toren, Vorlagen, Strafminuten. Alle Karrieren beginnen leer (Weltgenerator). | „Mehr als 10 Saisons für den Verein“ und die Bestenlisten sind berechenbar – ab Spielbeginn, passend zu V25. |
| N6 | Karriereende | Wer aufhört, wird aus der Welt entfernt (`data/transition.ts`); seine Karriere ist dann weg. | **Neu nötig:** Die Ruhmeshalle wird am Verein gespeichert – Legenden beim Karriereende festhalten, Bestenlisten je Saison fortschreiben (nur die vorderen Plätze je Liste, damit der Spielstand klein bleibt). |
| N7 | Rückennummer | Vorhanden (I-32): `Player.number`, je Verein eindeutig 1–98, Vergabe über `ensureJerseyNumbers`. | Die Legende wird beim Karriereende mit ihrer Rückennummer gespeichert; Trikots in der Ruhmeshalle zeigen die Nummer wie im Entwurf. Nummer sperren wäre ein späterer Ausbau. |
| N8 | Datenformat | Neue Felder am Verein (Gelände, Ruhmeshalle, Erwartung). | `SCHEMA_VERSION` erhöhen (nach P-25), alte Spielstände verfallen wie üblich. |
| N9 | Eingaben | Hallenbau läuft über die Befehlsliste (`orderVenueBuild`, `mothballVenue`). | Neue Befehle: Bauschritt bestellen, Unterhalt je Baufläche schalten, renovieren, Statue setzen. |
| N10 | Prüfen | Neue KI-Ausgaben ändern das Spielverhalten. | Bau hinter Schalter `P23.ON`; Fingerabdruck ändert sich gewollt (`check:full --save`); Stellschrauben in neuer `config`-Datei und `docs/parameter.md`. |

Selbsttest C der Projektregeln: keine Ausnahme im Architekturtest, keine Balancing-Zahl in der Logik, keine Hilfsgröße, kein zweiter Ort für ein Thema, Zustand je Verein – App, Multiplayer und weitere Länder bleiben offen. Größe: **L**.
