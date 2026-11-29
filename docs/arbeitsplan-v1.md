# Arbeitsplan bis V1.0

Stand: 29.11.2026 · Reihenfolge festgelegt von Matthias. Alles, was hier nicht steht, gehört in V1.1 (siehe unten).

## Überblick

| # | Paket | Was am Ende steht | Von Matthias gebraucht | Umfang (Sitzungen) |
|---|---|---|---|---|
| 1 | Kommentar-Katalog ✅ (29.11.2026) | Live-Spiel klingt wie ein echter Kommentator | kurzer Hörtest, Lieblingssprüche gerne | 1–2 |
| 2 | Soundkulisse ✅ Basis (29.11.2026) | Klick, Hallengeräusche, Torhorn, Musik | Sounds erzeugen nach Liste | 0,5 (Liste) + 1 (Einbau) |
| 3 | Hauptmenü ✅ (29.11.2026) | Neues Spiel, Speichern/Laden, Editor, Einstellungen an einer Stelle | Entscheidung Logo/Knopf | 1 |
| 4 | Paket „Kleinkram“ ✅ (29.11.2026) | 9 kleine Verbesserungen | Screenshot zum Scrollbalken | 1–2 |
| 5 | Mehrere Ligen | 1. Liga + DEL2-Liga + zweigleisige 3. Liga mit Auf- und Abstieg | Konzept-Runde (Fragen unten) | 0,5 (Konzept) + 1 (Speicher) + 2–3 (Ligen) |
| | **Abschluss V1.0** | Gesamttest, Kalibrierung, Übergabe | eine Saison durchspielen | 1 |

Grob 9–12 Sitzungen. Jede Sitzung endet mit `pnpm typecheck && pnpm test`, Merge in `main` und aktualisierter Übergabe.

---

## 1 · Kommentar-Katalog (AP 1) – erledigt 29.11.2026

Umgesetzt in `packages/core/src/commentary/` (rund 400 Sätze), Details in der Übergabe. Hörprobe: `npx tsx scripts/commentary-check.ts 10`.

**Ziel:** Die Szenen im Live-Spiel werden mit abwechslungsreichen Textbausteinen kommentiert, die zur Lage passen.

- Katalog in eigener Datei (Daten statt Code), je Ereignis viele Varianten: Chance, Parade, Pfosten, Tor, Strafe, Überzahl, Unterzahltor, leeres Tor, Verlängerung, Penalty, Drittelende, Schlusssirene
- Kontext-Bausteine: Spielstand (Führung, Ausgleich, Aufholjagd), Spielzeit (frühes Tor, letzte Minute), Serien (dritter Treffer = Hattrick, Torhüter mit Serie), Spielertyp (Rookie, Kapitän, Ex-Verein), Derby, Playoffs
- Wiederholungssperre: derselbe Satz nicht zweimal kurz hintereinander
- Fester Pseudo-Zufall je Spiel (gleiches Spiel = gleicher Kommentar), Engine bleibt unberührt
- **Prüfen:** `pnpm fingerprint` gleich; 3 Spiele komplett ansehen; Liste „zu oft gelesen“ abhaken

## 2 · Soundkulisse (AP 1) – Basis erledigt 29.11.2026

Eingebaut: Klick, Torhorn, Torjubel, Hallenrauschen, Pfiff, Drittelsirene, Hintergrundmusik (`apps/web/src/sound.ts`). Einstellungen vorerst unter Verein › Ton, ziehen ins Hauptmenü. Paket 2 (weitere Geräusche) folgt.

**Ziel:** Hallengefühl im Live-Spiel, dezente Töne im Menü.

1. **Soundliste mit Prompts** (wie `bilder-liste.md`; Basis-Set mit 6 Sounds steht in `sound-liste.md`, Matthias erzeugt sie mit Suno „Sounds“ bzw. ElevenLabs): Klick, Pfiff, Torhorn, Torjubel, Raunen bei Gegentor, Pfiffe/Buhrufe, Fangesänge (mehrere), Hallenrauschen (leise/mittel/laut für die Druckkurve), Schuss, Pfosten, Drittelsirene, Orgel-Einwürfe, Hintergrundmusik Menü (1–2 Stücke, Schleife)
2. Matthias erzeugt die Sounds (z. B. ElevenLabs Sound Effects; Musik nur mit Nutzungsrechten oder CC0; keine echten Torhymnen)
3. **Einbau:** Dateien im Paket (OGG/MP3, klein, offline), zentrale Zuordnung analog `images.ts`, Lautstärke je Kanal (Klick, Spiel, Musik) + Stumm, Ton erst nach erstem Klick, Musik im Live-Spiel aus, Hallenrauschen folgt der Druckkurve
- **Prüfen:** Chrome/Edge/Handy; Gesamtgröße der Sounds < ca. 5 MB

## 3 · Hauptmenü – erledigt 29.11.2026

Umgesetzt wie unten beschrieben, mit Hintergrundbild von Matthias; Details in der Übergabe.


**Ziel:** Alles rund um den Spielstand an einer Stelle, nicht mehr unter Verein.

- Einstieg: Knopf „Menü“ in der Reiterleiste **und** Klick aufs Logo
- Inhalt: Weiterspielen, Neues Spiel, Spielstand speichern (Datei), Spielstand laden, Datenwerkstatt, Einstellungen (Ton: Karte `SoundCard` aus Verein übernehmen, Hintergrundmusik abschaltbar – Wunsch Matthias), Über das Spiel
- Platzhalter für später: Einzelspieler/Multiplayer
- Verein › Spielstand entfällt bzw. verweist ins Menü
- **Prüfen:** Bildschirmfotos Desktop/Handy; Neues Spiel und Laden durchspielen

## 4 · Paket „Kleinkram“ – erledigt 29.11.2026

Alle 9 Punkte umgesetzt (Reiter heißt „Woche“, Vorplanen eine Woche, Tagesschwankung ±5 %); Details in der Übergabe.


Reihenfolge so, dass Punkte mit Wirkung auf Ergebnisse am Ende stehen.

1. Scrollbalken im Menü (Desktop) weg – Matthias zeigt, welches Menü
2. Reiter „Spieltag“ umbenennen („Woche“ oder „Wochenplanung“)
3. Kopfzeile: letztes Spiel mit Ergebnis + Trend der letzten 5 (nur Desktop)
4. Hinweis auf offene Sponsoren-Pflichttermine in der Kopfleiste
5. Sponsor wählen bei Werbedreh / Sponsorenabend
6. Termine (und Training) für die nächste Woche vorplanen
7. Zuschauerstatistik in Liga › Teams (Heim/Auswärts, gesamt/Schnitt, Auslastung)
8. Speichern aufräumen: Vorlage über `store/persistence.ts` (Vorarbeit für Paket 5)
9. **Zuschauer erst am Spieltag** (Vorverkauf + Erwartung vorab, Tagesschwankung, Stimmung erst nach dem Spiel) – verändert Ergebnisse → danach `pnpm sim calibrate 10` und `npx tsx scripts/econ-check.ts 4 2026`

## 5 · Mehrere Ligen

### 5a · Vorbilder (Recherche 29.11.2026)

**DEL (Vorbild 1. Liga)**
- 14 Clubs, 52 Hauptrundenspiele (je 4 Spiele gegen jeden)
- Platz 1–6 direkt ins Viertelfinale, Platz 7–10 Pre-Playoffs im Best-of-Three (besser Platzierter hat Heimrecht in Spiel 1 und 3); danach Best-of-Seven
- Abstieg: Der Hauptrundenletzte steigt nur ab, wenn der DEL2-Meister die Lizenz für die DEL erhält; 2024 blieb Augsburg drin, weil Meister Regensburg keine Lizenz beantragt hatte; Arena-Mindestgröße (früher 4.500 Plätze) wurde abgeschafft
- Ausländer: bis zu 11 Ausländer je Saison unter Vertrag, höchstens 9 je Spiel

**DEL2 (heutige Liga im Spiel)** – bleibt wie gebaut (14 Clubs, 52 Spiele, Pre-Playoffs, Playoffs, Playdowns). Abstieg über Playdowns: Die Verlierer der ersten Runde spielen eine zweite Runde, der Verlierer steigt in die Oberliga ab.

**Oberliga (Vorbild 3. Liga, zweigleisig)**
- Süd: 14 Clubs, 52 Spiele (je zwei Heim- und Auswärtsspiele); Nord: 12 Clubs, 44 Spiele
- In beiden Staffeln Platz 7–10 Pre-Playoffs im Best-of-Three
- Playoffs ab dem Achtelfinale über Kreuz Nord/Süd (Achtelfinale Best-of-Five, Viertelfinale bis Finale Best-of-Seven); Sieger der Pre-Playoffs Nord treffen auf die beiden Besten aus dem Süden und umgekehrt
- Der Oberliga-Meister steigt in die DEL2 auf (z. B. Regensburg 2022 als Meister und Aufsteiger)
- Abstieg in die Regionalliga (im Spiel gibt es keine 4. Liga → siehe Fragen)

### 5b · Entscheidungen (Matthias, 29.11.2026)

| Frage | Entscheidung |
|---|---|
| Vereine je Liga | Wie im echten System: 1. Liga 14 · 2. Liga 14 · 3. Liga Nord 12 + Süd 14 |
| Lizenz für den Aufstieg | **Nein** in V1.0 – Auf- und Abstieg rein sportlich (Meister der 2. Liga steigt auf, Letzter der 1. Liga ab; Meister der 3. Liga steigt auf, Verlierer der Playdowns der 2. Liga ab). Lizenzverfahren → Parking Lot |
| Abstieg aus der 3. Liga | Es gibt keine 4. Liga. Steigt der **eigene Verein** aus der 3. Liga ab → **Game Over / Entlassung** (vorhandenen Ablauf `World.fired` nutzen). Offen beim Bau: Wer gilt als Absteiger (Letzter je Staffel oder Playdowns)? Vorschlag: KI-Absteiger werden durch neu erzeugte Fantasievereine („Aufsteiger aus der Regionalliga“) ersetzt, damit die Staffeln voll bleiben |
| Etats und Stärke | 1. Liga deutlich über heutigem Niveau, 3. Liga darunter – Feinwerte über Kalibrierung |
| Ausländerregeln | 1. Liga 11 Lizenzen / 9 je Spiel · 2. Liga wie heute (4/4) · 3. Liga Wert vor dem Bau nachschlagen |
| Transfers zwischen Ligen | **Ja, unbedingt** – ein Markt über alle Ligen; Spieler bewerten das Liga-Niveau bei Angeboten |
| Manager-Wechsel | **Kein Vereinswechsel in V1.0** – nur Auf-/Abstieg mit dem eigenen Verein |
| Andere Ligen simulieren | Voll (gleiche Engine); Rechenzeit prüfen |
| Startauswahl | Bei Neues Spiel Verein aus allen Ligen wählbar |

### 5c · Umsetzung

1. **Speicher umstellen** auf IndexedDB (größerer Browser-Speicher), Migration vorhandener Spielstände aus `localStorage`, alles über `store/persistence.ts` (App-Leitplanken). Grund: 54 statt 14 Vereine → Spielstand ca. 8–10 MB, `localStorage` fasst nur ca. 5 MB.
2. **Datenmodell:** mehrere Ligen je Land mit Stufe, Staffeln (Nord/Süd), Modus je Liga (Spielzahl, Pre-Playoffs, Playoff-Serienlängen, Überkreuz-Playoffs), Auf-/Abstiegsregeln (ohne Lizenz); `SCHEMA_VERSION` erhöhen, Migration: bestehende Welt bekommt 1. und 3. Liga dazugeneriert
3. **Weltgenerator:** Fantasievereine und Spieler je Liga mit passendem Niveau und Etat
4. **Wettbewerb:** Spielplan je Liga/Staffel, gemeinsamer Kalender, Überkreuz-Playoffs der 3. Liga, Auf-/Abstieg im Saisonwechsel (sportlich), Abstieg des eigenen Vereins aus der 3. Liga = Entlassung, KI-Absteiger durch neue Vereine ersetzen
5. **Oberfläche:** Liga-Reiter mit Ligenwahl (1./2./3. Liga, Staffel), Kopfzeile zeigt eigene Liga, Ergebnisleiste der eigenen Liga, Saisonarchiv je Liga
6. **Wirtschaft/Markt:** Etats, Zuschauer, Sponsoren nach Liga; Markt über alle Ligen
- **Prüfen:** `pnpm sim seasons 10` je Liga (Stärke und Alter stabil, Auf-/Abstieg plausibel), `pnpm sim calibrate 10`, Wirtschaftsprüfung, Rechenzeit je Spieltag, Spielstandgröße

## Abschluss V1.0

- Eine komplette Saison mit eigenem Verein durchspielen (inkl. Sommerpause und Auf-/Abstieg)
- Kalibrierung und Wirtschaft ein letztes Mal prüfen, Ergebnisse in `docs/kalibrierung.md`
- Übergabe aktualisieren, Version „1.0“ im Spiel anzeigen

## V1.1 (nach V1.0, Reihenfolge später festlegen)

Vorbericht und Three Stars · Sponsoren auf Bande/Eis im Live-Spiel · Stadionausbau (12b) · Jugendarbeit mit Investition · Magazin „Eiszeit“ monatlich · Verletzung mitten im Spiel · Zuschauer/Stimmung im Live-Ticker · Rivalitäten in der Datenwerkstatt · Sponsoren mit Bedingungen · Lizenzverfahren für den Aufstieg · Testspiele gegen Gäste/Turniere · Transfermarkt in der Sommerpause · Grafik (Wappen, Trikots, Ärmel/Helm, Texturen) · danach: mehrere Spielstände, Manager-Karriere, Charakterentwicklung, Multiplayer, App-Version (PWA, Tauri)
