# Events und Inhalte anpassen – Anleitung

Stand 30.11.2026 (Architektur-Stufe C). Gilt für alle Inhalte mit Text und Wirkung:

| Inhalt | Wann | Datei (`packages/core/src/content/events/`) |
|---|---|---|
| **Termine** | planbar unter der Woche, ersetzen eine Trainingseinheit | `termine.ts` |
| **Zufallsereignisse** | etwa alle 2–3 Wochen, mit Entscheidung | `zufall.ts` |
| **Spieltagsaktionen** | je Heimspiel planbar, wirken auf Zuschauer, Stimmung, Catering | `aktionen.ts` |
| **Trainingslager-Ereignisse** | zwei je Camp in der Sommerpause, Antwortkarten | `camp.ts` |
| **Exit-Gespräche** | Sommerpause, je Spieler ein Thema mit Antworten | `gespraeche.ts` |

## 1. So promptest du

Beschreibe das Event in Spielbegriffen – Claude übersetzt es in einen Eintrag, prüft und committet. Ein neues oder geändertes Event ist **Inhalt**: Prüfung mit `pnpm check:params events` (≈ 1 Min.), eine Zeile im Changelog, keine weitere Doku. Rechne mit **3–5 Minuten**.

### Wert oder Text ändern

> „Event **pyro**, Antwort *Strafe zahlen*: kostet 15.000 € statt 10.000 €.“
>
> „Event **choreo**: Text der Situation ändern in: ‚…‘“
>
> „**Teamabend** soll die Moral um 5 statt 4 heben.“

Die Event-ID (fett) hilft, ist aber nicht nötig – der Titel reicht auch („Pyrotechnik im Fanblock“).

### Neues Zufallsereignis

Kopiere diese Vorlage und fülle aus, was du weißt – Lücken füllt Claude mit Vorschlägen und fragt nur, wenn etwas wirklich unklar ist:

```
Neues Zufallsereignis
- Titel:            Busfahrer im Streik
- Bereich:          Kabine | Wirtschaft | Fans
- Situation (Text): Der Mannschaftsbus fällt aus – zum Auswärtsspiel morgen …
- Betroffen:        niemand | ein Spieler (welcher? z. B. zufällig, ein Hitzkopf, der Stärkste, ein Spieler über 30) | zwei Spieler
- Wann möglich:     immer | nur in Wochen mit Auswärtsspiel | nur nach 3 Niederlagen | nur Nov–März …
- Häufigkeit:       selten | normal | häufig            (→ Gewicht 1 / 2 / 3)
- Pause danach:     z. B. 10 Wochen
- Antworten (2–3):
  1. Privat-Pkw organisieren – Hinweis: „billig, aber die Spieler kommen müde an“
     Wirkung: Geld −2 T€, Fitness Team −3
  2. Reisebus mieten – Hinweis: „teuer, alles läuft“
     Wirkung: Geld −12 T€
     mit Zufall: in 20 % der Fälle zusätzlich Vorstand −1 („Rechnung höher als gedacht“)
- Standardantwort (Co-Trainer/KI): 2
- Bild: zufall-busstreik (liegt in images/events/) | noch keins (Platzhalter)
```

### Neuer Termin

```
Neuer Termin
- Name:             Kochkurs mit dem Sternekoch
- Bereich:          Kabine | Wirtschaft | Fans
- Vorteile / Nachteile (Anzeige): „Teamgeist und Ernährung“ / „kostet Geld, eine Einheit weniger“
- Kosten:           6.000 €
- Pause:            8 Wochen
- Nur möglich, wenn: z. B. höchstens ein Spiel in der Woche
- Varianten:        keine | z. B. „locker“ / „mit Ernährungsberater“
- Wirkung:          Moral Team +3, Chemie +1; wird bei Wiederholung schwächer: ja/nein
- Bild:             termin-kochkurs | noch keins
```

### Neue Spieltagsaktion

```
Neue Spieltagsaktion
- Name:             Halloween-Spiel
- Vorteile / Nachteile (Anzeige): „Verkleidete Fans, tolle Stimmung“ / „Deko kostet“
- Kosten:           4.000 €          Pause: z. B. 26 Heimspiele (= einmal pro Saison)
- Nur möglich:      immer | nur Hauptrunde | nur Saisonauftakt / Derby / Playoffs
- Vor dem Spiel:    Nachfrage Steh +8 %, Sitz +5 %; Preise Steh −10 %; Freikarten 5 % der Halle; Catering je Kopf +10 %; Stimmung +6
- Nach dem Spiel:   Text („… {stehSitz} Fans im Kostüm …“) und Wirkung: Fans +3 (schwächer bei Wiederholung)
- Besonderheiten:   zählt als Sponsor-Pflichttermin / Familienaktion / wirkt am Wochenende nur halb
- Bild:             aktion-halloween | noch keins
```

Zahlen aus dem Heimspiel im Text: `{stehSitz}` und `{business}` (Zuschauer), `{stimmung}`, `{freikarten}`, `{spende}` (Anteil der Ticketeinnahmen, z. B. Benefiz).

### Neues Trainingslager-Ereignis

```
Neues Trainingslager-Ereignis
- Titel:            Handy-Verbot beim Essen?
- Situation:        „Beim Abendessen schaut die halbe Mannschaft aufs Handy.“
- Betroffen:        niemand | der Jüngste | die zwei größten Führungsspieler | einer der drei unprofessionellsten
- Antworten (2–3) mit Hinweis und Wirkung (Moral, Chemie, Fitness, Form, Geld, Taktik-Eingespieltheit), ggf. mit Zufall
- Standardantwort:  …
```

### Neues Baustellen-Ereignis (Z-5)

```
Neues Baustellen-Ereignis
- Titel:            Kran umgekippt?
- Situation:        „Bei Sturm ist an der Baustelle von „{bau}“ ein Kran umgekippt.“ ({bau} = Bezeichnung des Baus)
- Antworten (2–3) mit Wirkung: Verzug in Wochen (z. B. 1–3; negativ = früher fertig), Mehrkosten als Anteil der Bausumme (z. B. 5–15 %),
  dazu wie bei Zufallsereignissen Fans, Vorstand, Sponsoren, Geld; ggf. mit Zufall
- Standardantwort des Geschäftsführers: …
- nur bei Bauten ab … Wochen (optional)
```

Datei `baustelle.ts`, **neue immer ans Ende**. Antworten ohne Wirkungshinweis (wie bei den Exit-Gesprächen). Im Mittel ein Ereignis je 10 Bauwochen (`SITE.EVENT_EVERY_DAYS`).

### Exit-Gespräch ändern oder neues Thema

> „Exit-Gespräch **Ich will mehr verdienen**, Antwort *Gehaltserhöhung*: 10 % statt 15 %.“
>
> „Beim Thema **Eine schwache Saison**: die Antwort *Klare Ansage* soll bei Kämpfern immer klappen.“

Ein Thema hat: was der Spieler sagt (mit `{name}`, `{age}`, `{gp}`, `{points}`, `{toi}`, `{svp}`, `{league}`, `{promise}`), 2–4 Antworten und eine Standardantwort. Jede Antwort wirkt über **Moral zum Saisonstart**, einen **Faktor auf die Sommerentwicklung** (1,0 = normal, 1,1 = +10 %) und ggf. Gehalt, Prämie, Rollen-Versprechen, Vertragsauflösung oder Kosten. Chancen dürfen vom Charakter abhängen („0,3 + 0,6 × Professionalität“, „bei Diven doppelt so stark“). **Wann** ein Spieler welches Thema bekommt (Vertrag läuft aus, Alter, Eiszeit, Leistung …), ist Spielregel in `exitTalks.ts` (`talkTopic`) – ein neues Thema braucht dort eine Zeile (kleiner Umbau).

### Prüfen und Überblick

> „Zeig mir die **Event-Bilanz**.“ → Claude zeigt je Event Wirkungen und Wahrscheinlichkeiten (`npx tsx scripts/event-check.ts`).
>
> „Wie oft kommt **Streit in der Kabine** in einer Saison?“ → mit `--sim` (echte Häufigkeit aus einer Saison, ≈ 10 s).

### Richtwerte (aus den bestehenden Events)

| Wirkung | klein | mittel | groß |
|---|---|---|---|
| Moral Team | ±1 | ±2–4 | ±5–7 |
| Moral eines Spielers | ±2–4 | ±8–10 | ±12–14 |
| Fitness Team | −1 | −2–4 | −7 / +8 |
| Fanstimmung | ±2–3 | ±4–6 | ±8–10 |
| Sponsorenzufriedenheit | ±1 | ±3 | ±4 |
| Vorstandsvertrauen | ±1 | ±2 | – |
| Geld | 2–6 T€ | 10–20 T€ | 30 T€ |
| Zuschauer nächstes Heimspiel | ±3 % | ±5 % | ±8 % |

Moral kann je Charakterzug unterschiedlich wirken („Diven ärgert es doppelt, Teamplayer freuen sich mehr“) – einfach so dazuschreiben.

### Was ohne Programmierung nicht geht

Alles aus dem Vokabular unten geht als reiner Eintrag. Braucht ein Event eine **neue Art von Bedingung oder Wirkung** (z. B. „nur wenn ein Torhüter verletzt ist“, „Spieler wechselt die Position“), sagt Claude das vorher: Dann wird das Vokabular einmal erweitert (Umbau mit voller Prüfung, ≈ 10–15 Min.) – danach steht es allen Events zur Verfügung.

## 2. Wo die Events stehen

| Datei (`packages/core/src/content/events/`) | Inhalt |
|---|---|
| `termine.ts` | alle Termine |
| `zufall.ts` | alle Zufallsereignisse – **neue immer ans Ende** (die Reihenfolge bestimmt die Auslosung) |
| `aktionen.ts` | Spieltagsaktionen (Reihenfolge = Anzeige) |
| `camp.ts` | Trainingslager-Ereignisse |
| `gespraeche.ts` | Themen und Antworten der Exit-Gespräche |
| `baustelle.ts` | Baustellen-Ereignisse (Z-5): Wahl mit Verzug/Mehrkosten – **neue ans Ende** |
| `core/src/effects/eventFormat.ts` | das Vokabular mit Erklärung (Kurzanleitung oben in der Datei) |
| `core/src/effects/eventHooks.ts` | Sonderfälle mit eigener Formel: Mannschaftsbesprechung, Sondertrikot; Spieltagsaktionen (Retro-Spiel) in `arena/stadium/actions.ts` |
| `core/src/effects/eventCompile.ts` | übersetzt die Einträge (hier steht die Logik, nicht in den Einträgen); eigene Übersetzer bei Spieltagsaktionen, Baustelle, Trainingslager, Exit-Gesprächen |

Bilder: Datei nach `apps/web/public/images/events/<name>.webp` (Spieltagsaktionen: `images/stadium/`), Name zusätzlich in die Liste `FILES` in `apps/web/src/images.ts`, im Eintrag `image: '<name>'`. Fehlt das Bild, erscheint ein Platzhalter.

## 3. Vokabular (Überblick)

**Bedingungen** (`if`, `when`, `blocked`): Zufall mit Wahrscheinlichkeit (`roll` + `below`, auch abhängig vom Kapitän), Niederlagenserie, Fanstimmung, Durchschnittsmoral, „jemand ist unzufrieden“, Spiele/Heimspiele der Woche, Monate, gewählte Variante, Abnutzung bei Wiederholung, Charakterzug oder Position des Betroffenen, Kapitän vorhanden; kombinierbar mit „und“ (mehrere Felder), „oder“ (`any`), „nicht“ (`not`).

**Betroffene Spieler** (`subjects`, `subject`): zufällig, der Stärkste oder der mit der niedrigsten Moral – aus dem ganzen Kader oder gefiltert nach Charakterzug, Professionalität, Moral, Stärke, Nationalität, Feldspieler, „nicht in der Aufstellung / 4. Reihe“, Alter; zweiter Spieler ohne den ersten.

**Wirkungen** (`effects`): Moral (Team, Betroffener, die anderen; je Charakterzug gewichtet), Fitness, Form, Reihenchemie, Chemie zwischen den beiden Betroffenen, Fanstimmung, Fanbasis, Sponsorenzufriedenheit, Vorstandsvertrauen, Geld (mit Buchungsart), Zuschauer der nächsten Heimspiele, „Spiel der Saison“, Taktik-Eingespieltheit, Rollen-Versprechen, Sperre. `wear: true` = schwächer bei Wiederholung.

**Platzhalter** in Texten: `{subject}`, `{subject2}`, `{captain}`, `{losingStreak}`.

## 4. Beispiel-Eintrag

```ts
{
  id: 'pyro', category: 'fans', weight: 2, cooldown: 12, image: 'zufall-pyro',
  title: 'Pyrotechnik im Fanblock',
  text: 'Beim letzten Heimspiel wurde gezündet. Die Liga verhängt eine Geldstrafe.',
  options: [
    { id: 'zahlen', label: 'Strafe zahlen', hint: 'kostet Geld, die Fans bleiben dir gewogen', outcomes: [
      { text: 'Strafe bezahlt, Appell an die Kurve.', tone: 'mixed', effects: [{ kind: 'money', amount: -10000, cat: 'admin' }] },
    ] },
    { id: 'sperren', label: 'Block für ein Spiel sperren', hint: 'deutliches Zeichen, Stimmung und Zuschauer sinken', outcomes: [
      { text: 'Der Block bleibt leer. …', tone: 'bad', effects: [
        { kind: 'money', amount: -4000, cat: 'admin' }, { kind: 'fans', amount: -8 },
        { kind: 'attendance', pct: -0.08, games: 1 }, { kind: 'board', amount: 1 },
      ] },
    ] },
  ],
  fallback: 'zahlen',
}
```

Mit Zufall: mehrere Ergebnisse untereinander, das erste passende gilt – z. B. `{ if: { roll: 'kurve', below: 0.65 }, … }` (65 %), danach eines ohne `if` (sonst).

## 5. Prüfen (macht Claude)

1. `pnpm check:params events` (Spieltagsaktionen: `stadium`, Trainingslager/Gespräche: `season`) – Typecheck, Katalog-Prüfung (`tests/effects/eventKatalog.test.ts`: Bild vorhanden, Platzhalter bekannt, Standardantwort gültig, letztes Ergebnis ohne Bedingung, Wirkungen auf Betroffene nur mit Betroffenen), Tests des Bereichs, Kennzahlen (Fanstimmung, Geld, Zuschauer).
2. Bei neuen Events zusätzlich `npx tsx scripts/event-check.ts <id> --sim` – Wirkung und Häufigkeit.
3. Neue Meldungen an den Manager bekommen eine Art (`topic`) aus dem Katalog `NEWS_TOPIC` (`core/config/news.ts`) – sie entscheidet, ob die Meldung im Info-Fenster „Neues aus dem Verein“ erscheint. Neue Art: Matthias fragen (Fenster ja/nein). Ausgänge von Terminen und Ereignissen laufen automatisch als Art `event` (Fenster ja).
4. Eine Zeile im `CHANGELOG.md`.

## Nachwuchs-Events (S-01b, 03.12.2026)

Zufallsereignisse können einen eigenen **Jugendspieler** betreffen: in der Spieler-Auswahl `youth: true` (U17/U20, nicht hochgezogen), Filter `ageAtLeast`, `starsAtLeast`. Bedingungen: `youthAtLeast` (eigener Kader – nur Manager-Vereine; Standard 10), `housing` (Wohnraum der Akademie), `rinksAtMost`. Wirkungen: `academyRep` (Ruf der Akademie, Punkte 1–20), `potential` (Potenzial des Betroffenen, intern), `leaveYouth` (er hört auf), `helpers` (Übungsleiter). Kategorie wie bei den anderen (`team`, `economy`, `fans`); Häufigkeit klein halten (Gewicht 0,5, Pause ≥ 26 Wochen). Meilensteine ohne Entscheidung (Nachwuchs-Meister, hochgezogen, Zu-/Abgang) schreibt `noteYouth` ins Vereinsleben; Feed-Posts greifen sie über `event: ['jugendMeister', …]` auf.
