# Stimmungsbilder

Erzeugt am 29.11.2026 mit ChatGPT nach `claude/bilder-liste.md` und `claude/bilder-paket-2.md` (Claude-Projekt). Liste mit Format, Typ und Bild-Prompt je Datei: `docs/bilder-manifest.csv`.

| Ordner | Inhalt |
|---|---|
| `ui/` | Startbildschirm, Kopfbilder der Reiter, leere Zustände |
| `events/` | Termine (`termin-…`) und Zufallsereignisse (`zufall-…`) |
| `match/` | Vorbericht, Spielszenen, Ergebnisse, Playoffs |
| `media/` | Pressekonferenz, Zeitung, Magazin „Eiszeit“ |
| `stadium/` | Hallen, Platzbereiche, Catering, Fanshop, Spieltagsaktionen (`aktion-…`) |
| `summer/` | Sommerpause: Phasen, Trainingslager (`camp-…`), Details |
| `crests/` | Wappen-Platzhalter (PNG, transparent, Graustufen) |
| `sponsors/` | fiktive Sponsorenlogos (PNG, transparent) |
| `jerseys/` | Trikot-Vorlagen (PNG, transparent, Graustufen) |
| `city/` | Stadtbilder für den Reiter „Standort“ (B, farbig): 28 Städte aus Liga 1 und 2 plus `typ-grossstadt`/`-mittelstadt`/`-kleinstadt` als Ersatz (Paket 19a/b, 30.11.2026) |

**Formate:** H 1600×900, B 1600×500, K 1200×675, S 800×450, P 1200×1600 (WebP); Q 1024×1024, L 800×400 (PNG).

**Typ E** = Graustufen, wird wie `arena.webp` mit der Vereinsfarbe eingefärbt (`background-color` + Multiplizieren). **Typ F** = farbig, unverändert anzeigen.

Noch ohne eigenes Bild (Spieltagsaktionen aus `core/stadium/actions.ts`): `fantag`, `studententag`, `retrospiel`, `benefiz`, `legende`, `lichtshow`, `freikarten`. Die Aktion `sponsorenabend` nutzt `aktion-business-spieltag`.

## Verwendung im Spiel (Stand 29.11.2026)

Zuordnung in `apps/web/src/images.ts`, Anzeige über `components/Scene.tsx`.

- **Kopfbilder:** Kader (je Unterreiter: Kader, Markt, Scouting, Planer, Nachwuchs), Reihen, Taktik, Training, Staff, Liga, Spieltag (Derby-Woche und Nachsaison mit eigenem Bild), Verein › Finanzen/Stadion (Halle nach Größe)/Sponsoren, Datenwerkstatt; Startbildschirm mit Keyvisual
- **Events:** Bild oben im offenen Zufallsereignis, Vorschaubilder in der Terminauswahl und im Vereinsleben
- **Stadion:** Platzbereiche bei den Preisen, Catering/Fanshop, Spieltagsaktion bzw. Derby beim nächsten Heimspiel, Vorschaubild je Aktion
- **Live-Spiel:** wechselndes Stimmungsbild (Vorbericht bzw. Playoffs, Tor in der Farbe des Torschützen-Vereins, Verlängerung, Penaltyschießen, Sieg/Niederlage)
- **Sommerpause:** Bild je Phase (Trainingslager nach gebuchtem Camp), Meister/Abstieg, Ehrungen, Jahrbuch, Abschiede, Versteigerung, Ultimatum, Urlaub, Exit-Gespräche, Sommerpläne, Talenteabend, Combine, Pressekonferenz, Trikot, Dauerkarten, Camp-Auswahl, Testspiele, Magazin-Cover; Entlassung
- **Leere Zustände:** Lazarett, Markt ohne Treffer, Nachrichten
- **Spieltagsaktionen:** alle 10 mit eigenem Bild (Paket 13, 29.11.2026)

- **Sponsoren** (Pakete 14–17, `sponsorLogo` in `images.ts`, Anzeige `components/SponsorLogo.tsx`): Konzerne als fertiges Logo (`konzern-*.png`), alle anderen als Bildmarke (`mark-*.png`) mit dem Namen in Sportschrift daneben – Zuordnung über Typ und Namensbaustein (Gewerk, Brauerei-Namensform, Bank-Namensform, Start-up-Anfang; Autohaus fest über den Namen). Zu sehen in Verein › Sponsoren (Partnerliste, Angebote, „Eure Partner im Blick“ mit Trikot, Bande, Eis) und bei der Trikotvorstellung.
- **Werbeflächen** (Paket 18): `jerseys/trikot-brust-leer` (in Vereinsfarbe eingefärbt), `stadium/bande-leer`, `stadium/eis-mittelkreis`.

Noch nicht verwendet: `ui/tab-stadion`, `match/three-stars`, `media/zeitung-hintergrund`, `media/interview-zone`, `stadium/baustelle` (12b), `events/termin-sponsorenabend`, `events/termin-kindertag`, `events/termin-ticketaktion` (keine solchen Termine mehr), `crests/`, `jerseys/trikot-heim|auswaerts|sonder`, Reserve-Logos `sponsors/sponsor-01…10` (eigene Fantasienamen, z. B. als zusätzliche Sponsoren).
