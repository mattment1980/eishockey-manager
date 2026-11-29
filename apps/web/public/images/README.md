# Stimmungsbilder

Erzeugt am 29.11.2026 mit ChatGPT nach `claude/bilder-liste.md` (Claude-Projekt). Liste mit Format, Typ und Bild-Prompt je Datei: `docs/bilder-manifest.csv`.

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

**Formate:** H 1600×900, B 1600×500, K 1200×675, S 800×450, P 1200×1600 (WebP); Q 1024×1024, L 800×400 (PNG).

**Typ E** = Graustufen, wird wie `arena.webp` mit der Vereinsfarbe eingefärbt (`background-color` + Multiplizieren). **Typ F** = farbig, unverändert anzeigen.

Noch ohne eigenes Bild (Spieltagsaktionen aus `core/stadium/actions.ts`): `fantag`, `studententag`, `retrospiel`, `benefiz`, `legende`, `lichtshow`, `freikarten`. Die Aktion `sponsorenabend` nutzt `aktion-business-spieltag`.
