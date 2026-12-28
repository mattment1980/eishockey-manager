# Social-Media-Feed (L-07)

Rein darstellend: der Feed ändert keine Werte. Konzept und Bilderliste mit Prompts: Claude-Projekt `social-feed.md`.

## Ablauf

- Nach jedem Spieltag (`matchday.ts` → `runFeeds`) für jeden Manager-Verein: Posts für den Zeitraum seit dem letzten Lauf (`club.feed.last`, höchstens 14 Tage).
- Anlässe: Alltag/Tabelle über die Woche verteilt · je eigenes Spiel Vorbericht (Vortag) und Ergebnis (Spieltag) · Zu-/Abgänge (Vergleich mit `club.feed.roster`) · Verletzungen ab 7 Tagen · Termine, Spieltagsaktionen, Zufallsereignisse aus dem Vereinsleben.
- Menge: Grundmenge je Woche nach Fanbasis (`SOCIAL.WEEK_MIN`–`WEEK_MAX`), Anteile je Anlass, Zuschläge für Derby, Playoffs, Serien.
- Absender je Anlass nach `SOCIAL.MIX`; ohne passenden Post fällt die Wahl auf einen Fan-Post.
- Ton: Stimmungswert aus Ergebnis (Derby/Playoffs verstärkt), Serien, Fanstimmung und Tabellenplatz, ± Streuung; Gegner sehen das Spiel spiegelverkehrt. Posts im gewünschten Ton werden bevorzugt, Nachbartöne möglich.
- Ein Post wird nur gewählt, wenn alle Bedingungen zutreffen und alle Platzhalter belegt sind. Kürzlich genutzte Posts (`NO_REPEAT`) pausieren.
- **Eigener Verein (S-02b, Medienteam):** Absender `club` (offizieller Account, meist positiv) postet zu Spielen (`result`, Chance `MEDIA_TEAM.POST` je Stufe: keins 0 / klein 25 % / professionell 55 %) und unter der Woche (`daily`); Posts in Gruppen `club-res`, `club-day`; nicht in `SOCIAL.MIX` (Gewicht 0), Bilder folgen (Paket 34, Projekt `bilder-betrieb.md`).
- **Halle (S-02a):** nach Heimspielen Anlass `stadium` mit Thema aus `venue/signals.ts` (Bedingung `if.stadium`), Absender je Thema `SOCIAL.STADIUM_FROM`, schlechte Signale häufiger; Platzhalter `{halle}`. Bilder folgen (Paket 31, Projekt `bilder-stadion.md`).
- **Sommerpause (Z-6):** `summerEcho` (`core/summerEcho.ts`) ruft `runFeed` an Termin-Tagen und montags im Sommer-Modus auf: kein Alltag/Tabelle, je Termin `SOCIAL.SUMMER_POSTS` Posts mit Kennung `termin.<id>` (nur Posts, die genau diesen Termin nennen), dazu ggf. ein Post des Medienteams; Bilder `feed/sommer-*` (Paket 36).
- **Baustelle (Z-5):** Spatenstich und Eröffnung stehen im Vereinsleben (`bau.spatenstich`, `bau.eroeffnung`) und bekommen Posts von Fans, Sponsoren und Medienteam (Bilder `feed/bau-*`, Paket 37).
- **Vereinsführung (P-09 Baustein 7):** Ereignisse `lead.<art>` im Vereinsleben (`core/lead/log.ts`, nur Manager-Verein): Krise, Notlage, Entwarnung, Vertragsauflösung, Auftrag, Auftrag erfüllt/verfehlt, Final-/Meisterprämie, Stilllegung; Posts in den Gruppen `fan-lead`, `ultra-lead`, `club-lead`, `sponsor-lead`.
- Zufall nur über `Rng` mit Startwert aus Verein + Datum → gleicher Stand, gleicher Feed.

## Inhalte

`core/src/content/feed/`: `format.ts` (Vokabular, Platzhalter), `posts.ts` (Posts in Gruppen je Absender und Anlass; neue ans Ende einer Gruppe oder als neue Gruppe), `handles.ts` (Vornamen, Eishockey-Wörter, freie Elemente, Muster). Bilder `images/feed/` (Pakete 19/20), Zuordnung `FILES` in `web/src/images.ts`; fehlt eine Datei, bleibt das Bild weg.

Prüfen: `npx vitest run tests/media/feed.test.ts`.
