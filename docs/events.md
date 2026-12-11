# Events: Termine und Zufallsereignisse (Meilenstein 10)

Stand: 27.11.2026

## Entscheidungen von Matthias

- **Aktive Events (Termine)** plant der Manager beim Wochenstart. Jeder Termin ersetzt eine Trainingseinheit.
- **Passive Events (Zufallsereignisse)** kommen etwa alle 2–3 Wochen, meist mit 2–3 Antwortmöglichkeiten.
- Es gibt drei Bereiche: Mannschaft & Moral, Wirtschaft, Fans. Jedes Event hat Vor- und Nachteile.
- Das System soll einfach zu erweitern sein.

## Vorbilder

| Spiel | Was wir übernehmen |
|---|---|
| Football Manager | Teambuilding und soziales Engagement als planbare Termine; Mannschaftsbesprechungen können nach hinten losgehen und sind nur mit Abstand möglich |
| Hattrick | „Spiel der Saison“ mit Delle danach; Fans und Sponsoren haben eine eigene Stimmung |
| Anstoss 3 | Privatleben der Spieler als Ereignisse |
| Echte Vereine | Business-Spieltag, Autogrammstunde, Kindertag, Fanclub-Sternfahrt |

## Aufbau (`packages/core/src/effects/events.ts`, `eventCatalog.ts`)

**Neues Event anlegen:** einen Eintrag in `TERMIN_LIST` oder `RANDOM_LIST` (`eventCatalog.ts`) ergänzen. Mehr ist nicht nötig.

- **Termin (`TerminDef`):**
  - Pflichtangaben: `id`, `category` (team/economy/fans), `label`, `pros`, `cons`
  - Optional:
    - `cost`
    - `cooldown` (Pause in Wochen)
    - `options` (Varianten, z. B. Ton der Besprechung)
    - `subject` (Spielerauswahl)
    - `blocked` (Grund, warum der Termin diese Woche nicht geht)
  - `resolve(ctx)` liefert Text, Ton und Wirkungen.
- **Zufallsereignis (`RandomDef`):**
  - `id`, `category`, `weight` (Häufigkeit), `cooldown`
  - `when` (wann es auftreten kann)
  - `subjects` (betroffene Spieler; `null` = passt gerade nicht)
  - `title` und `text`
  - `options` mit `label`, `hint` und `resolve`
  - `fallback` (Antwort des Co-Trainers ohne Entscheidung)
- **Wirkungen (`Effect`):**

  | Wirkung | Beschreibung |
  |---|---|
  | `morale`, `fitness`, `form` | Ziel: team, subject, subject2 oder others; bei Moral optional Trait-Faktoren, z. B. Diva ×−0,5 |
  | `chemistry`, `pairChemistry` | Reihenchemie bzw. Chemie zwischen den beiden Betroffenen |
  | `fans`, `sponsors`, `board` | Fanstimmung, Sponsorenzufriedenheit, Vorstandsvertrauen |
  | `money` | Einnahme oder Ausgabe in einer Kategorie des Monatsbuchs |
  | `attendance` | Zuschauerbonus für die nächsten Heimspiele |
  | `gameOfSeason` | nächstes Spiel wird zum „Spiel der Saison“ |
  | `familiarity` | Taktik-Eingespieltheit |
  | `promise` | Rollen-Versprechen im Vertrag des Betroffenen (Top-6-Sturm, Top-4-Abwehr, Nummer 1 im Tor; monatliche Prüfung wie Vertragsversprechen) |
  | `suspend` | Betroffener ist für die nächsten Spiele gesperrt (`Player.suspended`, zählt nach jedem Spiel des Vereins herunter) |

- **Kontext (`EventCtx`):** Welt, Verein, Kader, Betroffene, gewählte Variante, deterministischer Zufall (`roll`), Häufigkeit in den letzten Wochen (`recent`), Spiele und Heimspiele der Woche, Niederlagenserie.

## Ablauf

1. **Wochenstart (Tagesablauf `matchday.ts`, `runWeekEvents` in `eventWeek.ts`):**
   - Das Training läuft mit 3 Einheiten minus der Zahl der Termine.
   - Danach werden die Termine ausgewertet (`runWeekEvents`).
   - Mit etwas Glück kommt ein Zufallsereignis: frühestens 12 Tage nach dem letzten, sicher nach 24 Tagen, dazwischen mit 40 % je Woche.
2. **Offenes Zufallsereignis:** Ein eigenes Fenster mit Bild und Antworten öffnet sich (E-05, „Später entscheiden“ möglich); die Karte bleibt oben im Reiter Woche. Die Spielknöpfe erscheinen erst nach der Entscheidung. Bei „Schnell weiter“ entscheidet der Co-Trainer (`fallback`).
3. **Termin-Plätze:** 2 pro Woche, bei 3 Spielen nur 1.
4. **Abnutzung:** Jede Wiederholung desselben Termins in den letzten 4 Wochen senkt die Wirkung auf 60 %. Manche Termine haben zusätzlich eine Pause.
5. **Ergebnisse:** Sie stehen unter „Vereinsleben“ im Reiter Verein und im Wochenrückblick, dazu als Nachricht und im Info-Fenster.
6. **Info-Fenster (E-03, 01.12.2026):** Nach jedem Zeitschritt sammelt das Fenster „Neues aus dem Verein“ alle neuen Meldungen, deren Art im Katalog `NEWS_TOPIC` (`core/config/news.ts`) `popup: true` hat – gebündelt nach Gruppen mit Bild und Sprung in den passenden Reiter. Während eines Live-Spiels wartet es (das Ergebnis steht beim Anpfiff fest). Gruppen lassen sich im Fenster oder unter Hauptmenü › Einstellungen abschalten. Sommerpause-Meldungen erscheinen nicht (eigene Seiten).

## Stimmung im Umfeld (`Club.mood`)

Beide Werte laufen von 0 bis 100, normal ist 50.

- **Fanstimmung:**
  - Siege heben sie, Niederlagen senken sie. Deutliche Ergebnisse zählen mehr, Auswärtssiege etwas mehr.
  - Nach jedem Spiel pendelt sie um 2 % zur Mitte zurück.
  - Wirkung: Zuschauer bis ±10 % der Hallenkapazität.
- **Sponsorenzufriedenheit:**
  - Folgt langsam der Fanstimmung. Sponsorentermine heben sie.
  - Wirkung: Sponsoreneinnahmen ±8 %.
- **Über den Sommer** pendeln beide um 40 % zurück zur Mitte.
- **Vorbereitung:** Sponsoring (M11) und Stadionbetrieb (M12) bauen auf diesen Werten auf.

## Katalog zum Start

**12 Termine**

| Bereich | Termine |
|---|---|
| Mannschaft | Teamabend, Mannschaftsbesprechung (aufbauend/fordernd), Wellness-Kurztrip, Einzelgespräch, „Spiel der Saison“ |
| Wirtschaft | Werbedreh, Sondertrikot (Sponsorenabend, Kindertag und Ticketaktion sind seit M12a Spieltagsaktionen, siehe `docs/stadion.md`) |
| Fans | Autogrammstunde, Fanclub-Besuch, Kindertag, Ticketaktion, Öffentliches Training |

**15 Zufallsereignisse**

| Bereich | Ereignisse |
|---|---|
| Kabine | Nachts erwischt, Streit, Wunsch nach mehr Eiszeit, Grippewelle, Nachwuchs, Trauerfall, Lob vom Bundestrainer |
| Wirtschaft | Technik defekt, Doku, Sonderzahlung eines Partners, Energiekosten |
| Fans | Protest, Pyro, Choreo, Fanclub-Jubiläum |

## KI-Vereine (29.11.2026)

- **Termine:** Zu Wochenbeginn plant jeder KI-Verein höchstens einen Termin (`planAiTermine`, vor dem Training – er ersetzt wie beim Manager eine Einheit): Besprechung nach drei Niederlagen, Teamabend bei schlechter Moral, Autogrammstunde bei gereizten Fans, Werbedreh bei offenen Sponsoren-Pflichtterminen (Chance `EVT.AI_PROMO_CHANCE`, höchstens alle 6 Wochen), sonst selten (`EVT.AI_TERMIN_CHANCE`) etwas für Fans oder Mannschaft.
- **Zufallsereignisse:** gleicher Rhythmus wie beim Manager; die KI entscheidet sofort – zur Hälfte die Standardantwort (`EVT.AI_FALLBACK`), sonst eine andere.
- **Spieltagsaktionen:** Lichtshow zum Saisonauftakt, Fan-Tag im Derby, Business-Spieltag bei offenen Pflichtterminen jedes 8. Heimspiel (`aiAction`, `ST.AI_PROMO_EVERY`).
- Ergebnisse stehen im Vereinsleben der KI-Vereine, erscheinen aber nicht in den Nachrichten des Managers.
- **Ausgleich:** Die Fanstimmung pendelt stärker zur Mitte zurück (`EVT.FANS_REVERT` 0,05 statt 0,02 je Spiel). Wirtschaftsprüfung (früheres Skript `econ-check` (heute `pnpm simlab`)): Auslastung 79,8–80,9 % (vorher 78,4–79,3 %), Heimvorteil Ø 0,041 (vorher 0,040), Saisonergebnis Ø 490–560 T€ statt 285–350 T€ – vor allem, weil KI-Vereine jetzt Sponsoren-Pflichttermine erfüllen (Sponsoreneinnahmen +10 bis +15 %). Langzeit-Balance (`pnpm sim seasons 10`) unverändert.

## Offen / Ideen für später

- ~~Eiszeit-Versprechen nachverfolgen~~ ✅ 29.11.2026 (Wirkung `promise`)
- ~~Sperre automatisch~~ ✅ 29.11.2026 (Wirkung `suspend`, Zeichen „S“ am Spielernamen)
- ~~KI-Vereine ohne Events~~ ✅ 29.11.2026 (siehe oben)
